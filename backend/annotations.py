"""Manually marked gait events, kept in a JSON sidecar beside the recording.

The C3D itself is never written: `trial.c3d` gets `trial.events.json`, and
clearing every mark removes the sidecar again. Events use the same shape and
Vicon labels as those read from the file, so the two lists can be merged.
"""

import json
import os
import tempfile
import threading

from .errors import AppError

CONTEXTS = ("Left", "Right")
LABELS = ("Foot Strike", "Foot Off")
MAX_EVENTS = 5000
write_lock = threading.Lock()


def sidecar_path(path):
    return path.with_suffix(".events.json")


def normalize(acq, entries):
    """Valid, unique events inside the recording, ordered by frame."""
    last = acq.first + acq.count - 1
    seen = {}
    for entry in entries:
        try:
            context, label, frame = entry["context"], entry["label"], entry["frame"]
        except (KeyError, TypeError):
            continue
        if (
            context not in CONTEXTS
            or label not in LABELS
            or isinstance(frame, bool)
            or not isinstance(frame, int)
            or not acq.first <= frame <= last
        ):
            continue
        seen[(frame, context, label)] = dict(
            label=label,
            context=context,
            frame=frame,
            time=(frame - acq.first) / acq.rate,
            source="manual",
        )
    return [seen[key] for key in sorted(seen)]


def load(acq):
    path = sidecar_path(acq.path)
    try:
        text = path.read_text(encoding="utf-8")
    except FileNotFoundError:
        return []
    except OSError as exc:
        raise AppError(
            "annotations_unreadable",
            f"Cannot read the event file {path.name}: {exc}",
            status=422,
            name=path.name,
        ) from exc
    try:
        entries = json.loads(text)["events"]
        if not isinstance(entries, list):
            raise TypeError("events must be a list")
    except (ValueError, KeyError, TypeError) as exc:
        # Refuse to continue: saving would replace a file this app cannot read.
        raise AppError(
            "annotations_unreadable",
            f"Cannot read the event file {path.name}: {exc}",
            status=422,
            name=path.name,
        ) from exc
    return normalize(acq, entries)


def save(acq, entries):
    if len(entries) > MAX_EVENTS:
        raise AppError(
            "annotations_too_many",
            f"A recording can hold at most {MAX_EVENTS} marked events.",
            maximum=MAX_EVENTS,
        )
    events = normalize(acq, entries)
    if len(events) != len({(e["frame"], e["context"], e["label"]) for e in entries}):
        raise AppError(
            "annotations_invalid",
            "Events need a Left/Right context, a Foot Strike/Foot Off label "
            "and a frame inside the recording.",
        )
    path = sidecar_path(acq.path)
    with write_lock:
        try:
            if not events:
                path.unlink(missing_ok=True)
                return events
            document = dict(
                version=1,
                file=acq.path.name,
                pointRate=acq.rate,
                firstFrame=acq.first,
                events=[{k: e[k] for k in ("context", "label", "frame", "time")} for e in events],
            )
            # Write beside the target, then swap, so an interrupted save cannot
            # leave a half-written sidecar.
            handle, temporary = tempfile.mkstemp(
                dir=path.parent, prefix=f".{path.name}.", suffix=".tmp"
            )
            try:
                with os.fdopen(handle, "w", encoding="utf-8") as stream:
                    json.dump(document, stream, ensure_ascii=False, indent=2)
                    stream.write("\n")
                os.replace(temporary, path)
            except BaseException:
                try:
                    os.unlink(temporary)
                except OSError:
                    pass
                raise
        except OSError as exc:
            raise AppError(
                "annotations_not_writable",
                f"Cannot save events beside the recording: {exc}",
                status=409,
                name=path.name,
            ) from exc
    return events


def csv_rows(acq, manual):
    """File and manual events together, one row each, ordered by frame."""
    rows = [dict(e, source="file") for e in acq.events] + manual
    yield "source,context,label,frame,time_s\r\n"
    for e in sorted(rows, key=lambda e: (e["frame"], e["context"], e["label"])):
        cells = (e["source"], e["context"], e["label"], str(e["frame"]), f"{e['time']:.6f}")
        yield ",".join(
            '"' + c.replace('"', '""') + '"' if "," in c or '"' in c else c for c in cells
        )
        yield "\r\n"
