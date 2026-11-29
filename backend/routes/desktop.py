"""Desktop-only operations (token-gated) and automatic video alignment jobs."""

from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Header
from pydantic import BaseModel, Field

from ..acquisition import clean_json
from ..errors import AppError
from ..state import (
    Folder,
    automatic_alignments,
    cache_lock,
    files,
    frame_range,
    get_acq,
    register,
    require_desktop,
    set_library_root,
)
from .library import list_library

router = APIRouter(prefix="/api")


@router.post("/desktop/open")
def desktop_open(file: Folder, x_desktop_token: str = Header(default="")):
    require_desktop(x_desktop_token)
    path = Path(file.path).expanduser().resolve()
    if path.suffix.lower() != ".c3d" or not path.is_file() or path.name.startswith("._"):
        raise AppError("c3d_file_required", "Select a valid .c3d file.")
    with cache_lock:
        key = register(path)
    # Decode before changing the active folder: an invalid drop must preserve
    # the previous acquisition and library. Large recordings stay on disk.
    acquisition = get_acq(key)
    result = clean_json(dict(id=key, **acquisition.metadata()))
    set_library_root(path.parent)
    return dict(acquisition=result, library=list_library())


class AutomaticAlignmentRequest(BaseModel):
    acquisitionId: str
    acquisitionIds: Optional[list[str]] = Field(default=None, min_length=1, max_length=200)
    paths: list[str] = Field(min_length=1, max_length=50000)
    start: int = 0
    stop: Optional[int] = None
    times: Optional[list[float]] = Field(default=None, max_length=50000)
    origin: float = 0
    subjectX: float = Field(default=0.5, ge=0, le=1)


@router.post("/desktop/auto-alignment")
def start_automatic_alignment(
    body: AutomaticAlignmentRequest, x_desktop_token: str = Header(default="")
):
    require_desktop(x_desktop_token)
    acquisition = get_acq(body.acquisitionId)
    start, stop = frame_range(acquisition, body.start, body.stop)
    try:
        if body.acquisitionIds is not None:
            ids = list(dict.fromkeys(body.acquisitionIds))
            if body.acquisitionId not in ids:
                raise AppError(
                    "trial_not_in_group",
                    "The current trial is not in the matching list. Refresh the folder.",
                )
            with cache_lock:
                if any(key not in files for key in ids):
                    raise AppError(
                        "trial_list_changed",
                        "The trial list changed. Refresh the folder and import again.",
                    )
                targets = [(key, files[key]) for key in ids]

            return automatic_alignments.start_training(
                acquisition,
                targets,
                get_acq,
                body.paths,
                body.times,
                body.origin,
                body.subjectX,
                reference_id=body.acquisitionId,
                start=start,
                stop=stop,
            )
        return automatic_alignments.start(
            acquisition, body.paths, start, stop, body.times, body.origin, body.subjectX
        )
    except AppError:
        raise
    except OSError as error:
        raise AppError(
            "auto_media_unreadable",
            "Cannot read the alignment media. Import the local files again.",
        ) from error
    except ValueError as error:
        raise AppError(
            "auto_alignment_failed",
            "Automatic alignment failed. Check the source files or import again.",
        ) from error


@router.get("/auto-alignment/{key}")
def automatic_alignment_status(key: str):
    try:
        return automatic_alignments.get(key).snapshot()
    except KeyError as error:
        raise alignment_job_missing() from error


@router.delete("/auto-alignment/{key}")
def cancel_automatic_alignment(key: str):
    try:
        job = automatic_alignments.get(key)
        job.cancel()
        return job.snapshot()
    except KeyError as error:
        raise alignment_job_missing() from error


def alignment_job_missing():
    return AppError(
        "auto_job_missing", "The automatic alignment job expired. Try again.", status=404
    )
