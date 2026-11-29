"""The active folder's file listing and its CSV batch export."""

from pathlib import Path

from fastapi import APIRouter
from fastapi.responses import FileResponse

from ..errors import AppError
from ..state import (
    Folder,
    batch_exports,
    cache_lock,
    demo_path,
    files,
    library,
    register,
    set_library_root,
)

router = APIRouter(prefix="/api/library")


@router.get("")
def list_library():
    root = Path(library["root"]).expanduser() if library["root"] else None
    listing = []
    if root and root.is_dir():
        try:
            paths = sorted(
                (
                    p
                    for p in root.iterdir()
                    if p.suffix.lower() == ".c3d" and not p.name.startswith(".") and p.is_file()
                ),
                key=lambda p: p.name.lower(),
            )
            with cache_lock:
                for path in paths:
                    key = register(path)
                    listing.append(dict(id=key, name=path.name, size=path.stat().st_size))
        except OSError as exc:
            raise AppError(
                "folder_list_failed", f"Cannot list folder: {exc}", detail=str(exc)
            ) from exc
    return dict(
        folder=str(root) if root else "",
        available=bool(root and root.is_dir()),
        files=listing,
        demo=dict(id="demo", name="Synthetic walking", size=demo_path.stat().st_size),
    )


@router.post("")
def set_library(folder: Folder):
    root = Path(folder.path).expanduser().resolve()
    if not root.is_dir():
        raise AppError("folder_missing", "This folder does not exist or is not mounted.")
    # Validate access before persisting the selected folder.
    try:
        next(root.iterdir(), None)
    except OSError as exc:
        raise AppError(
            "folder_access_failed", f"Cannot access folder: {exc}", detail=str(exc)
        ) from exc
    set_library_root(root)
    return list_library()


@router.get("/exports")
def current_folder_export():
    return batch_exports.current()


@router.post("/exports")
def start_folder_export():
    # Snapshot the current directory; changing the library cannot redirect a job.
    listing = list_library()
    with cache_lock:
        sources = [files[item["id"]] for item in listing["files"]]
    return batch_exports.start(sources)


@router.get("/exports/{key}")
def folder_export_status(key: str):
    return batch_exports.snapshot(key)


@router.delete("/exports/{key}")
def cancel_folder_export(key: str):
    return batch_exports.cancel(key)


@router.get("/exports/{key}/download")
def download_folder_export(key: str):
    return BatchDownloadResponse(
        batch_exports.download(key),
        media_type="application/zip",
        filename="c3d-folder-csv.zip",
    )


class BatchDownloadResponse(FileResponse):
    async def __call__(self, scope, receive, send):
        # FileResponse skips background callbacks on invalid Range requests and
        # interrupted sends. A lease must be released on every response path.
        try:
            await super().__call__(scope, receive, send)
        finally:
            batch_exports.release()
