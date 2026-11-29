"""Make a de-identified working copy of one C3D for README media.

    python scripts/deidentified_copy.py SOURCE.c3d DEST.c3d

The copy is written under a neutral file name with the subject names in its
parameter section overwritten. Marker motion and signals are unchanged, so the
copy is still a recording of a real person: it stays in the ignored `.local/`
directory and is never published. Only screenshots of it are.

Prints JSON for the recorder: the strings that must not appear in any capture,
a frame with the markers present, and the liveliest force and EMG channels.
"""

import json
import shutil
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from backend.acquisition import Acquisition  # noqa: E402

# Folder names that say nothing about who was recorded.
GENERIC = {"vicon", "data", "c3d", "volumes", "users", "documents", "desktop", "downloads"}


def subject_names(acquisition):
    return [name for name in acquisition.strings("SUBJECTS:NAMES") if name]


def liveliest(acquisition, labels, wanted, spread):
    """The channel whose label contains `wanted` and varies the most."""
    best, score = None, 0
    for channel, label in enumerate(labels):
        if wanted in label.upper():
            value = spread(acquisition.analog(channel, 0, acquisition.count))
            if np.isfinite(value) and value > score:
                best, score = label, value
    return best


def main(source, dest):
    source, dest = Path(source).expanduser().resolve(), Path(dest).resolve()
    original = Acquisition(source)
    names = subject_names(original)
    data_start = (original.reader.header.data_block - 1) * 512
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(source, dest)
    with open(dest, "r+b") as file:
        head = file.read(data_start)
        for name in names:
            raw = name.encode("latin-1")
            head = head.replace(raw, b"Subject"[: len(raw)].ljust(len(raw)))
        file.seek(0)
        file.write(head)

    copy = Acquisition(dest)
    banned = [source.stem, *names]
    banned += [
        part
        for part in [*source.parts[-3:-1], Path.home().name]
        if part.lower() not in GENERIC and len(part) > 2
    ]
    banned = sorted(set(banned), key=str.lower)
    exposed = json.dumps(copy.parameters(), default=str).lower()
    left = [name for name in names if name.lower() in exposed]
    if left:
        raise SystemExit(f"Subject name still present after de-identification: {left}")
    if copy.count != original.count or copy.point_labels != original.point_labels:
        raise SystemExit("The de-identified copy no longer matches the recording.")

    markers = [
        i
        for i, kind in enumerate(copy.kinds)
        if kind == "marker" and not copy.point_labels[i].split(":")[-1].startswith("*")
    ]
    xyz, _ = copy.points(0, copy.count)
    present = np.isfinite(xyz[:, markers, 0]).sum(axis=1)
    low, high = copy.count // 4, copy.count * 3 // 4
    frame = low + int(np.argmax(present[low:high]))
    metadata = copy.metadata()
    labels = [channel["label"] for channel in metadata["analogs"]]
    print(
        json.dumps(
            dict(
                name=dest.name,
                banned=banned,
                frame=copy.first + frame,
                force=liveliest(copy, labels, "FZ", np.ptp),
                emg=liveliest(copy, labels, "EMG", np.std),
            )
        )
    )


if __name__ == "__main__":
    main(*sys.argv[1:3])
