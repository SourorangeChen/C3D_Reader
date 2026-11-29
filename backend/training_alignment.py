"""Apply one reference trial's lag to other trials without motion matching them."""

import math
import re
from datetime import datetime
from pathlib import Path

CAPTURE_START = re.compile(
    rb'<Capture\b[^>]*\bSTART_TIME="(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d(?:\.\d+)?)'
)
EPOCH = datetime(2000, 1, 1)


def capture_start(path):
    """When Nexus started this trial's capture, in seconds on the Vicon PC clock.

    Read from the .xcp next to the C3D. Trials captured separately each restart
    their frame numbers, so only this time says how far apart two trials are.
    None when there is no .xcp or it has no capture time.
    """
    try:
        match = CAPTURE_START.search(Path(path).with_suffix(".xcp").read_bytes())
        text = match.group(1).decode()
        form = "%Y-%m-%d %H:%M:%S.%f" if "." in text else "%Y-%m-%d %H:%M:%S"
        return (datetime.strptime(text, form) - EPOCH).total_seconds()
    except (OSError, TypeError, ValueError, AttributeError):
        return None


def share_reference_result(result, reference, identities, unavailable=()):
    baseline = (reference["firstFrame"] - 1) / reference["pointRate"]
    accepted = (
        result.get("status") == "accepted"
        and isinstance(result.get("offset"), (int, float))
        and math.isfinite(result["offset"])
    )
    lag = float(result["offset"] - baseline) if accepted else None
    reference_start = reference.get("captureStart")
    trials = []
    for acquisition in identities:
        is_reference = acquisition["id"] == reference["id"]
        trial_baseline = (acquisition["firstFrame"] - 1) / acquisition["pointRate"]
        # Separately captured trials are apart by the difference of their
        # capture starts. Without capture times the trials are taken as cut
        # from one capture, where original frame numbers already say that.
        start = acquisition.get("captureStart")
        capture_offset = 0.0
        if not is_reference and (start is None) != (reference_start is None):
            if accepted:
                trials.append(
                    dict(
                        acquisition=acquisition,
                        status="rejected",
                        reason="capture_time_unavailable",
                        referenceTrialId=reference["id"],
                    )
                )
                continue
        elif not is_reference and start is not None:
            capture_offset = round(start - reference_start, 6)
            trial_baseline += capture_offset
        trials.append(
            dict(
                acquisition=acquisition,
                status=("accepted" if is_reference else "shared") if accepted else "rejected",
                reason=("reference_match_found" if is_reference else "shared_from_reference")
                if accepted
                else "reference_not_matched",
                baseline=trial_baseline,
                captureOffset=capture_offset,
                lag=lag,
                offset=trial_baseline + lag if accepted else None,
                correlation=result.get("correlation") if is_reference else None,
                motionChecked=is_reference,
                referenceTrialId=reference["id"],
            )
        )
    return dict(
        status="accepted" if accepted else "rejected",
        reason="reference_lag_found" if accepted else "reference_not_matched",
        lag=lag,
        referenceTrial=reference,
        referenceResult=result,
        trials=trials + list(unavailable),
        candidates=[],
        model=result.get("model"),
        visualReview="pending",
        convention=(
            "video_pts_s = (vicon_original_frame - 1) / point_rate"
            " + capture_offset_s + shared_lag_s"
        ),
    )
