"""Cancellable local media-to-C3D matching jobs for the macOS desktop viewer."""

import json
import math
import secrets
import subprocess
import sys
import threading
import time
from pathlib import Path

import numpy as np

from .acquisition import file_fingerprint
from .errors import AppError
from .motion_alignment import (
    candidates,
    evaluate_offset,
    finish,
    observations,
    read_reference,
    search,
)


def worker_path():
    if getattr(sys, "frozen", False):
        return Path(sys._MEIPASS) / "native" / "c3d-pose-worker"
    return Path(__file__).resolve().parents[1] / "build/pose-worker/c3d-pose-worker"


def merge_windows(windows):
    merged = []
    for start, end in sorted(windows):
        if merged and start <= merged[-1][1]:
            merged[-1][1] = max(end, merged[-1][1])
        else:
            merged.append([start, end])
    return merged


class AutomaticAlignment:
    def __init__(
        self,
        acquisition,
        paths,
        start,
        stop,
        image_times=None,
        origin=0,
        subject_x=0.5,
    ):
        if not worker_path().is_file() or sys.platform != "darwin":
            raise AppError(
                "auto_unavailable",
                "Automatic alignment is unavailable. Use the macOS desktop app with motion recognition.",
            )
        self.reference = read_reference(acquisition, start, stop)
        self.paths = [Path(path).expanduser().resolve() for path in paths]
        video = len(paths) == 1 and self.paths[0].suffix.lower() in {
            ".mp4",
            ".m4v",
            ".mov",
            ".webm",
            ".ogv",
        }
        if (
            not self.paths
            or len(self.paths) > 50000
            or any(not p.is_file() or p.name.startswith("._") for p in self.paths)
        ):
            raise AppError(
                "auto_media_unreadable",
                "Cannot read the alignment media. Import the local files again.",
            )
        if not math.isfinite(origin) or not math.isfinite(subject_x) or not 0 <= subject_x <= 1:
            raise AppError("auto_params_invalid", "Invalid automatic alignment settings.")
        if video:
            self.input = {"kind": "video", "path": str(self.paths[0])}
        else:
            times = np.asarray(image_times, dtype=float)
            if (
                any(
                    p.suffix.lower() not in {".jpg", ".jpeg", ".png", ".webp", ".bmp"}
                    for p in self.paths
                )
                or times.shape != (len(paths),)
                or len(times) < 8
                or not np.isfinite(times).all()
                or np.any(np.diff(times) <= 0)
            ):
                raise AppError(
                    "auto_images_insufficient",
                    "Automatic alignment needs at least 8 consecutive images with a valid FPS or PTS.",
                )
            self.input = {
                "kind": "images",
                "paths": [str(p) for p in self.paths],
                "times": times.tolist(),
            }
        self.input["subjectX"] = subject_x
        self.origin = origin if video else 0
        # Adapt to sparse image sequences without bridging larger timestamp gaps.
        self.fine_gap = max(0.12, float(np.median(np.diff(times))) * 1.5) if not video else 0.12
        self.fine_gap = min(self.fine_gap, 0.5)
        self.acquisition_path = acquisition.path
        self.sources = [(p, file_fingerprint(p)) for p in [acquisition.path, *self.paths]]
        self.id = secrets.token_hex(16)
        self.lock = threading.RLock()
        self.cancelled = threading.Event()
        self.process = None
        self.started = time.monotonic()
        self.data = {
            "id": self.id,
            "status": "running",
            "phase": "extracting",
            "progress": 0,
            "frames": 0,
            "result": None,
            "error": None,
        }

    def snapshot(self):
        with self.lock:
            return {**self.data, "elapsed": round(time.monotonic() - self.started, 1)}

    def update(self, **values):
        with self.lock:
            self.data.update(values)

    def cancel(self):
        self.cancelled.set()
        with self.lock:
            if self.process and self.process.poll() is None:
                self.process.terminate()

    def extract(self, settings, begin, span):
        if self.cancelled.is_set():
            raise InterruptedError()
        process = subprocess.Popen(
            [str(worker_path())],
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            text=True,
        )
        with self.lock:
            self.process = process
        rows, metadata = [], {}
        try:
            process.stdin.write(json.dumps({**self.input, **settings}))
            process.stdin.close()
            for line in process.stdout:
                if self.cancelled.is_set():
                    raise InterruptedError()
                item = json.loads(line)
                if item["type"] == "meta":
                    metadata = item
                    if not math.isfinite(item["duration"]) or item["duration"] > 3600:
                        raise AppError(
                            "auto_media_too_long",
                            "Automatic alignment supports media up to one hour. Trim it to the relevant part.",
                        )
                elif item["type"] == "error":
                    raise AppError(
                        "auto_pose_failed",
                        "Cannot recognize motion in this media. Check the format, subject visibility or camera view.",
                    )
                elif item["type"] == "frame":
                    item["time"] += self.origin
                    rows.append(item)
                    lo = settings.get("start", self.input.get("times", [0])[0])
                    hi = settings.get(
                        "end", self.input.get("times", [metadata.get("duration", 1)])[-1]
                    )
                    fraction = min(1, max(0, (item["time"] - self.origin - lo) / max(hi - lo, 1)))
                    self.update(frames=len(rows), progress=round(begin + span * fraction, 1))
                    if len(rows) > 30000:
                        raise AppError(
                            "auto_samples_too_many",
                            "Too many motion samples. Shorten the media range.",
                        )
            process.wait(timeout=10)
            if self.cancelled.is_set():
                raise InterruptedError()
            if process.returncode != 0:
                raise AppError(
                    "auto_worker_failed",
                    "Motion recognition did not finish. Check the media and retry.",
                )
        finally:
            if process.poll() is None:
                process.terminate()
                try:
                    process.wait(timeout=3)
                except subprocess.TimeoutExpired:
                    process.kill()
                    process.wait()
            with self.lock:
                self.process = None
        return rows, metadata

    def run(self):
        try:
            rows, meta = self.extract({"rate": 6}, 0, 55)
            aspect = meta.get("width", 1) / meta.get("height", 1)
            self.aspect, self.duration = aspect, meta.get("duration", math.inf)
            times, points = observations(rows, aspect)
            ref = self.reference
            low = times[0] - ref["times"][0]
            high = times[-1] - ref["times"][-1]
            if high < low:
                raise AppError(
                    "auto_media_too_short",
                    "The media is shorter than the selected Vicon range. Narrow the observation range.",
                )
            self.update(phase="matching", progress=55)
            curve = search(
                ref,
                times,
                points,
                low,
                high,
                cancelled=self.cancelled.is_set,
                progress=lambda fraction: self.update(progress=round(55 + 10 * fraction, 1)),
            )
            peaks = candidates(curve)
            if not peaks:
                self.update(
                    status="complete",
                    phase="complete",
                    progress=100,
                    result={
                        "status": "rejected",
                        "reason": "no_motion_coverage",
                        "candidates": [],
                        "curve": curve,
                    },
                )
                return
            dense, fine_curve = [], []
            windows = merge_windows(
                [
                    [
                        max(times[0], peak["offset"] + ref["times"][0] - 0.35),
                        min(times[-1], peak["offset"] + ref["times"][-1] + 0.35),
                    ]
                    for peak in peaks
                ]
            )
            self.update(phase="refining", progress=65)
            for i, (start, end) in enumerate(windows):
                sampled, _ = self.extract(
                    {"rate": 30, "start": start - self.origin, "end": end - self.origin},
                    65 + 25 * i / len(windows),
                    25 / len(windows),
                )
                dense.extend(sampled)
            dense = sorted(
                {round(row["time"], 8): row for row in dense}.values(), key=lambda row: row["time"]
            )
            times, points = observations(dense, aspect)
            self.update(phase="matching", progress=92)
            for peak in peaks:
                fine_curve.extend(
                    search(
                        ref,
                        times,
                        points,
                        max(low, peak["offset"] - 0.25),
                        min(high, peak["offset"] + 0.25),
                        step=0.01,
                        max_gap=self.fine_gap,
                        cancelled=self.cancelled.is_set,
                    )
                )
            fine_curve.sort(key=lambda row: row["offset"])
            self.dense = (times, points)
            result = finish(ref, times, points, fine_curve, low, high, max_gap=self.fine_gap)
            if self.cancelled.is_set():
                raise InterruptedError()
            if any(file_fingerprint(path) != before for path, before in self.sources):
                raise AppError(
                    "auto_source_changed",
                    "A source file changed during alignment. Open the media again.",
                )
            result.update(
                sourceName=self.paths[0].name
                if len(self.paths) == 1
                else f"{len(self.paths)} images",
                subjectX=self.input["subjectX"],
                samples=len(rows) + len(dense),
                coarseCurve=curve,
            )
            self.update(status="complete", phase="complete", progress=100, result=result)
        except InterruptedError:
            self.update(status="cancelled", phase="cancelled")
        except (ValueError, OSError, KeyError, TypeError, subprocess.SubprocessError) as error:
            if not isinstance(error, AppError):
                error = AppError(
                    "auto_alignment_failed",
                    "Automatic alignment failed. Check the source files or import again.",
                )
            self.update(
                status="failed",
                phase="failed",
                error=error.message,
                errorCode=error.code,
                errorParams=error.params,
            )


class AutomaticAlignments:
    def __init__(self):
        self.lock = threading.RLock()
        self.jobs = {}

    def start(self, acquisition, paths, start, stop, image_times=None, origin=0, subject_x=0.5):
        job = AutomaticAlignment(acquisition, paths, start, stop, image_times, origin, subject_x)
        return self.launch(job)

    def start_training(
        self,
        acquisition,
        targets,
        load,
        paths,
        image_times=None,
        origin=0,
        subject_x=0.5,
        reference_id=None,
        start=0,
        stop=None,
    ):
        job = TrainingAlignment(
            acquisition,
            targets,
            load,
            paths,
            image_times,
            origin,
            subject_x,
            reference_id,
            start,
            stop,
        )
        return self.launch(job)

    def launch(self, job):
        with self.lock:
            for previous in self.jobs.values():
                if previous.snapshot()["status"] == "running":
                    previous.cancel()
            self.jobs[job.id] = job
            if len(self.jobs) > 8:
                self.jobs.pop(next(iter(self.jobs)))
        threading.Thread(target=job.run, daemon=True, name="media-alignment").start()
        return job.snapshot()

    def get(self, key):
        with self.lock:
            if key not in self.jobs:
                raise KeyError(key)
            return self.jobs[key]

    def shutdown(self):
        with self.lock:
            for job in self.jobs.values():
                job.cancel()


class TrainingAlignment(AutomaticAlignment):
    """Match one selected trial; distribute its lag using other trials' headers only."""

    def __init__(
        self,
        acquisition,
        targets,
        load,
        paths,
        image_times=None,
        origin=0,
        subject_x=0.5,
        reference_id=None,
        start=0,
        stop=None,
    ):
        super().__init__(
            acquisition,
            paths,
            start,
            stop if stop is not None else acquisition.count,
            image_times,
            origin,
            subject_x,
        )
        self.targets, self.load = targets, load
        self.reference_id = reference_id or next(
            key for key, path in targets if path == acquisition.path
        )
        self.reference_identity = self.identity(self.reference_id, acquisition)
        self.update(total=len(targets), checked=0)

    @staticmethod
    def identity(key, acquisition):
        from .training_alignment import capture_start

        return dict(
            id=key,
            **acquisition.timing_metadata(),
            captureStart=capture_start(getattr(acquisition, "path", None)),
        )

    def confirm_with_other_trials(self, result):
        """Settle an ambiguous reference match using trials captured at known times.

        A long video of repeated trials matches the reference about equally at
        several places. Only at the right one do the other trials also appear
        where their capture starts say they should. Up to two other trials are
        matched at the place each candidate predicts; a candidate is taken only
        when every checked trial agrees on it clearly.
        """
        from .training_alignment import capture_start

        reference_start = self.reference_identity.get("captureStart")
        options = result.get("candidates") or []
        if (
            result.get("reason") != "motion_match_ambiguous"
            or reference_start is None
            or len(options) < 2
            or not hasattr(self, "dense")
        ):
            return result
        others = []
        for key, path in self.targets:
            start = None if key == self.reference_id else capture_start(path)
            if start is not None:
                others.append((abs(start - reference_start), key, start))
        # The farthest trials tell the candidates apart best.
        others.sort(key=lambda item: -item[0])
        reference_base = (self.reference_identity["firstFrame"] - 1) / self.reference_identity[
            "pointRate"
        ]
        votes, confirmed = [], []
        self.update(phase="refining", progress=93)
        for step, (_, key, start) in enumerate(others[:2]):
            try:
                acquisition = self.load(key)
                motion = read_reference(acquisition, 0, acquisition.count)
            except (ValueError, OSError, KeyError):
                return result
            base = (acquisition.first - 1) / acquisition.rate
            scores = []
            for candidate in options:
                if self.cancelled.is_set():
                    raise InterruptedError()
                predicted = candidate["offset"] - reference_base + start - reference_start + base
                low = predicted + motion["times"][0] - 1 - self.origin
                high = predicted + motion["times"][-1] + 1 - self.origin
                score = None
                if low >= 0 and high <= self.duration:
                    try:
                        rows, _ = self.extract({"rate": 30, "start": low, "end": high}, 93, 0)
                        times, points = observations(rows, self.aspect)
                        curve = [
                            row
                            for row in search(
                                motion,
                                times,
                                points,
                                predicted - 0.5,
                                predicted + 0.5,
                                step=0.01,
                                max_gap=self.fine_gap,
                                cancelled=self.cancelled.is_set,
                            )
                            if row["error"] is not None
                        ]
                        best = min(curve, key=lambda row: row["error"], default=None)
                        if best and abs(best["offset"] - predicted) <= 0.3:
                            score = best["error"]
                    except (ValueError, KeyError, IndexError):
                        score = None
                scores.append(score)
            ranked = sorted((score, i) for i, score in enumerate(scores) if score is not None)
            if (
                not ranked
                or ranked[0][0] > 0.1
                or (len(ranked) > 1 and ranked[0][0] > 0.7 * ranked[1][0])
            ):
                return result
            votes.append(ranked[0][1])
            confirmed.append(dict(name=acquisition.path.name, error=ranked[0][0]))
            self.update(progress=93 + 3 * (step + 1))
        if not votes or len(set(votes)) != 1:
            return result
        best = evaluate_offset(
            self.reference, *self.dense, options[votes[0]]["offset"], self.fine_gap, True
        )
        if (
            best["error"] is None
            or best["error"] > 0.2
            or best["correlation"] is None
            or best["correlation"] < 0.5
            or best["motion"] < 0.03
        ):
            return result
        return {
            **result,
            **best,
            "status": "accepted",
            "reason": "motion_match_found",
            "confirmedBy": confirmed,
        }

    def update(self, **values):
        if values.get("status") == "complete" and values.get("result") is not None:
            from .training_alignment import share_reference_result

            if self.cancelled.is_set():
                raise InterruptedError()
            if any(file_fingerprint(path) != before for path, before in self.sources):
                raise AppError(
                    "auto_source_changed",
                    "A source file changed during alignment. Open the media again.",
                )
            reference_result = self.confirm_with_other_trials(values["result"])
            identities, unavailable = [], []
            for key, path in self.targets:
                if self.cancelled.is_set():
                    raise InterruptedError()
                if key == self.reference_id:
                    identities.append(self.reference_identity)
                elif reference_result.get("status") == "accepted":
                    try:
                        # No joint read, motion search or fit is performed for shared trials.
                        acq = self.load(key)
                        identities.append(self.identity(key, acq))
                        if file_fingerprint(path) != acq.fingerprint:
                            raise AppError(
                                "source_changed",
                                "The source file changed. Open it again to refresh the acquisition.",
                            )
                    except (ValueError, OSError) as error:
                        if identities and identities[-1]["id"] == key:
                            identities.pop()
                        unavailable.append(
                            dict(
                                acquisition=dict(id=key, name=path.name),
                                status="rejected",
                                reason="metadata_unavailable",
                                detail=str(error),
                                detailCode=getattr(error, "code", None),
                                detailParams=getattr(error, "params", {}),
                            )
                        )
                else:
                    # Without a reference lag, other trials are not even decoded.
                    unavailable.append(
                        dict(
                            acquisition=dict(id=key, name=path.name),
                            status="rejected",
                            reason="reference_not_matched",
                        )
                    )
            values["result"] = share_reference_result(
                reference_result, self.reference_identity, identities, unavailable
            )
            values["checked"] = 1
        super().update(**values)
