"""Process-wide state shared by the API routes: settings, the file registry,
the acquisition cache and background jobs, plus request validation helpers."""

import json
import os
import secrets
import struct
import threading
from collections import OrderedDict
from pathlib import Path

import numpy as np
from pydantic import BaseModel

from .acquisition import Acquisition, file_fingerprint
from .automatic_sync import AutomaticAlignments
from .batch_export import BatchExports
from .demo import DEMO_REVISION, create_demo
from .errors import AppError

ROOT = Path(__file__).resolve().parents[1]
CONFIG_DIR = Path(os.environ.get("C3D_READER_CONFIG_DIR", Path.home() / ".config" / "c3d-reader"))
CONFIG_DIR.mkdir(parents=True, exist_ok=True)
automatic_alignments = AutomaticAlignments()
batch_exports = BatchExports()
cache = OrderedDict()
cache_lock = threading.RLock()
library = {"root": os.environ.get("C3D_READER_DATA", "")}
if not library["root"]:
    try:
        library["root"] = json.loads((CONFIG_DIR / "settings.json").read_text())["folder"]
    except (OSError, KeyError, ValueError):
        pass
demo_path = CONFIG_DIR / f"synthetic-walking-v{DEMO_REVISION}.c3d"
if not demo_path.exists():
    create_demo(demo_path)
files = {"demo": demo_path}


class Folder(BaseModel):
    path: str


def set_library_root(root):
    library["root"] = str(root)
    (CONFIG_DIR / "settings.json").write_text(json.dumps({"folder": str(root)}))


def register(path):
    """Opaque key for a path, stable within this process; paths never enter a URL.
    Call with cache_lock held."""
    key = next((k for k, value in files.items() if value == path), None) or secrets.token_hex(8)
    files[key] = path
    return key


def get_acq(key):
    with cache_lock:
        if key in cache:
            acquisition = cache[key]
            try:
                fingerprint = file_fingerprint(acquisition.path)
            except OSError as exc:
                cache.pop(key, None)
                raise AppError(
                    "source_unavailable",
                    "Source file is unavailable. Check the disk connection.",
                    status=404,
                ) from exc
            if fingerprint != acquisition.fingerprint:
                cache.pop(key, None)
                raise AppError(
                    "source_changed",
                    "The source file changed. Open it again to refresh the acquisition.",
                    status=409,
                )
            cache.move_to_end(key)
            return cache[key]
        if key not in files:
            raise AppError(
                "file_not_registered",
                "File is no longer registered. Refresh the library.",
                status=404,
            )
        try:
            acquisition = Acquisition(files[key])
        except AppError as exc:
            raise AppError(
                exc.code, f"Cannot read C3D: {exc.message}", status=422, **exc.params
            ) from exc
        except (
            OSError,
            ValueError,
            TypeError,
            AssertionError,
            EOFError,
            IndexError,
            struct.error,
        ) as exc:
            raise AppError(
                "c3d_unreadable", f"Cannot read C3D: {exc}", status=422, detail=str(exc)
            ) from exc
        cache[key] = acquisition
        while len(cache) > 3:
            cache.popitem(last=False)
        return acquisition


def frame_range(acq, start, stop):
    if stop is None:
        stop = acq.count
    if start < 0 or stop > acq.count or stop <= start:
        raise AppError(
            "frame_range_invalid",
            "Frame range must satisfy 0 ≤ start < stop ≤ frameCount (stop is exclusive).",
        )
    return start, stop


def indices_for(acq, kind, ids, maximum=32):
    try:
        indices = list(dict.fromkeys(int(v) for v in ids.split(",")))
    except ValueError as exc:
        raise AppError(
            "channel_ids_invalid", "Channel IDs must be comma-separated integers."
        ) from exc
    total = acq.npoints if kind == "point" else acq.nanalog
    if not indices or len(indices) > maximum or any(i < 0 or i >= total for i in indices):
        raise AppError(
            "channel_count_invalid",
            f"Select between 1 and {maximum} valid channels.",
            maximum=maximum,
        )
    return indices


def point_values(acq, channel, start, stop):
    """Scaled XYZ of one point over a frame range, NaN where the sample is missing.
    Only this point's series is copied, even for a multi-minute trial."""
    raw = acq.data["points"][start:stop, channel]
    values = raw[:, :3].astype(float)
    if acq.scale >= 0:
        values *= acq.scale
    values[(raw[:, 3] < 0) | ~np.isfinite(raw).all(axis=-1)] = np.nan
    return values


def require_desktop(token):
    expected = os.environ.get("C3D_READER_DESKTOP_TOKEN", "")
    if not expected or not secrets.compare_digest(token or "", expected):
        raise AppError(
            "desktop_only",
            "This operation is available only to the desktop application.",
            status=403,
        )
