"""Per-acquisition data: metadata, frames, plotted series, alignment and CSV export."""

from typing import Optional

import numpy as np
from fastapi import APIRouter, Query
from fastapi.responses import Response, StreamingResponse
from pydantic import BaseModel, Field

from .. import annotations
from ..acquisition import clean_json
from ..alignment import estimate_lag
from ..errors import AppError
from ..state import frame_range, get_acq, indices_for, point_values

router = APIRouter(prefix="/api/files/{key}")


@router.get("")
def metadata(key: str):
    return clean_json(dict(id=key, **get_acq(key).metadata()))


@router.get("/frames")
def frames(key: str, start: int = 0, count: int = Query(500, ge=1, le=1200)):
    acq = get_acq(key)
    start, stop = frame_range(acq, start, min(acq.count, start + count))
    xyz, _ = acq.points(start, stop)
    return Response(
        xyz.astype("<f4", copy=False).tobytes(),
        media_type="application/octet-stream",
        headers={
            "X-Frame-Start": str(start),
            "X-Frame-Count": str(stop - start),
            "X-Point-Count": str(acq.npoints),
        },
    )


@router.get("/complete")
def complete(key: str, ids: str = ""):
    """First and last frame where most of the given points are present."""
    acq = get_acq(key)
    indices = indices_for(acq, "point", ids, acq.npoints) if ids else []
    return dict(range=acq.complete_span(indices))


@router.get("/frame/{index}")
def frame(key: str, index: int):
    acq = get_acq(key)
    frame_range(acq, index, index + 1)
    xyz, residual = acq.points(index, index + 1)
    return clean_json(dict(frame=index + acq.first, points=xyz[0], residuals=residual[0]))


def envelope(v, limit):
    """Indices to plot: extrema per time bin preserve narrow EMG/force spikes,
    and one missing sample per bin keeps gaps from being joined by a line."""
    if len(v) <= limit:
        return np.arange(len(v))
    step = max(1, int(np.ceil(len(v) / max(1, limit // 3))))
    picks = {0, len(v) - 1}
    for lo in range(0, len(v), step):
        chunk = v[lo : lo + step]
        finite = np.isfinite(chunk)
        if finite.any():
            candidates = np.flatnonzero(finite)
            picks.add(lo + int(candidates[np.argmin(chunk[finite])]))
            picks.add(lo + int(candidates[np.argmax(chunk[finite])]))
        if not finite.all():
            picks.add(lo + int(np.flatnonzero(~finite)[0]))
    return np.array(sorted(picks))


@router.get("/series")
def series(
    key: str,
    kind: str = Query("point", pattern="^(point|analog)$"),
    ids: str = "0",
    start: int = 0,
    stop: int = None,
    limit: int = Query(1000, ge=50, le=10000),
):
    acq = get_acq(key)
    start, stop = frame_range(acq, start, stop)
    indices = indices_for(acq, kind, ids, 8)
    result = []
    for i in indices:
        if kind == "point":
            values = point_values(acq, i, start, stop)
            names, unit, rate, offset = ["X", "Y", "Z"], acq.units[i], acq.rate, start
        else:
            values = acq.analog(i, start, stop)[:, None]
            names, unit, rate, offset = (
                [acq.analog_labels[i]],
                acq.analog_units[i],
                acq.analog_rate,
                start * acq.samples,
            )
        for axis, name in enumerate(names):
            v = values[:, axis]
            selected = envelope(v, limit)
            result.append(
                dict(
                    name=name,
                    label=acq.point_labels[i] if kind == "point" else name,
                    unit=unit,
                    times=(selected + offset) / rate,
                    values=v[selected],
                )
            )
    last_time = (
        (stop * acq.samples - 1) / acq.analog_rate if kind == "analog" else (stop - 1) / acq.rate
    )
    return clean_json(
        dict(
            series=result,
            start=start / acq.rate,
            stop=last_time,
            method="min-max envelope",
            sampleRate=acq.rate if kind == "point" else acq.analog_rate,
        )
    )


@router.get("/parameters")
def parameters(key: str):
    return get_acq(key).parameters()


class AlignmentRequest(BaseModel):
    times: list[float] = Field(min_length=8, max_length=200000)
    values: list[Optional[float]] = Field(min_length=8, max_length=200000)
    kind: str = Field(default="point", pattern="^(point|analog)$")
    channel: int = Field(ge=0)
    axis: int = Field(default=2, ge=0, le=2)
    direction: int = Field(default=1, ge=-1, le=1)
    start: int = 0
    stop: Optional[int] = None
    baseline: float = 0
    low: float = -2
    high: float = 2
    step: float = 0.01
    maxGap: float = 0.08


@router.post("/alignment")
def align_signals(key: str, body: AlignmentRequest):
    acq = get_acq(key)
    start, stop = frame_range(acq, body.start, body.stop)
    indices_for(acq, body.kind, str(body.channel))
    if body.direction not in (-1, 1):
        raise AppError("signal_direction_invalid", "Signal direction must be +1 or -1.")
    if (stop - start) * (acq.samples if body.kind == "analog" else 1) > 200000:
        raise AppError(
            "alignment_interval_too_large",
            "The alignment interval is too large. Select a shorter frame range.",
        )
    if body.kind == "point":
        values = point_values(acq, body.channel, start, stop)[:, body.axis]
        times = np.arange(start, stop) / acq.rate
    else:
        values = acq.analog(body.channel, start, stop)
        times = np.arange(start * acq.samples, stop * acq.samples) / acq.analog_rate
    try:
        result = estimate_lag(
            times,
            values * body.direction,
            body.times,
            body.values,
            baseline=body.baseline,
            low=body.low,
            high=body.high,
            step=body.step,
            max_gap=body.maxGap,
        )
    except AppError:
        raise
    except ValueError as exc:
        raise AppError(
            "alignment_failed", f"Signal alignment failed: {exc}", detail=str(exc)
        ) from exc
    return dict(
        **result,
        reference=dict(
            kind=body.kind,
            channel=body.channel,
            axis=body.axis,
            direction=body.direction,
            start=start,
            stop=stop,
        ),
        convention="video_pts_s = baseline + lag + c3d_relative_time_s",
    )


class MarkedEvent(BaseModel):
    context: str
    label: str
    frame: int


class MarkedEvents(BaseModel):
    events: list[MarkedEvent]


@router.get("/annotations")
def read_annotations(key: str):
    """Manually marked gait events from the sidecar beside the recording."""
    acq = get_acq(key)
    return dict(events=annotations.load(acq), file=annotations.sidecar_path(acq.path).name)


@router.put("/annotations")
def write_annotations(key: str, body: MarkedEvents):
    """Replace the recording's marked events; an empty list removes the sidecar."""
    acq = get_acq(key)
    events = annotations.save(acq, [e.model_dump() for e in body.events])
    return dict(events=events, file=annotations.sidecar_path(acq.path).name)


@router.get("/annotations/export")
def export_annotations(key: str):
    acq = get_acq(key)
    return StreamingResponse(
        annotations.csv_rows(acq, annotations.load(acq)),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="c3d-events.csv"'},
    )


@router.get("/export")
def export(
    key: str,
    kind: str = Query("point", pattern="^(point|analog)$"),
    ids: str = "0",
    start: int = 0,
    stop: int = None,
    scope: str = Query("selected", pattern="^(selected|all|com)$"),
):
    acq = get_acq(key)
    start, stop = frame_range(acq, start, stop)
    if scope == "all":
        indices = list(range(acq.npoints if kind == "point" else acq.nanalog))
        filename = "c3d-all-points.csv" if kind == "point" else "c3d-all-analog.csv"
    elif scope == "com":
        if kind != "point":
            raise AppError("com_requires_points", "COM export requires point data.")
        indices = [i for i, role in enumerate(acq.point_roles) if role]
        filename = "c3d-com.csv"
    else:
        indices = indices_for(acq, kind, ids)
        filename = f"c3d-{kind}-export.csv"
    if not indices:
        raise AppError(
            "export_no_channels", "No matching source channels are available for this export."
        )
    return StreamingResponse(
        acq.csv_rows(kind, indices, start, stop),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )
