"""FastAPI application: local-only security middleware, the API routers and
the built frontend."""

from contextlib import asynccontextmanager
from urllib.parse import urlparse

from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from starlette.middleware.trustedhost import TrustedHostMiddleware

from .errors import AppError
from .routes import desktop, library
from .routes import files as file_routes
from .routes.library import download_folder_export, list_library
from .state import ROOT, automatic_alignments, batch_exports, files, get_acq

__all__ = [
    "app",
    "automatic_alignments",
    "batch_exports",
    "download_folder_export",
    "files",
    "get_acq",
    "list_library",
]


@asynccontextmanager
async def lifespan(_app):
    yield
    automatic_alignments.shutdown()


app = FastAPI(title="C3D Reader", version="0.4.6", docs_url=None, redoc_url=None, lifespan=lifespan)
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=["localhost", "127.0.0.1", "[::1]", "testserver"],
)


@app.exception_handler(AppError)
async def app_error(_request: Request, error: AppError):
    return JSONResponse(error.body(), status_code=error.status)


@app.middleware("http")
async def local_origin(request: Request, call_next):
    origin = request.headers.get("origin")
    # Protect the local file API from arbitrary websites and DNS rebinding.
    if request.url.path.startswith("/api/") and origin:
        parsed = urlparse(origin)
        if parsed.netloc != request.headers.get("host") or parsed.scheme not in (
            "http",
            "https",
        ):
            return JSONResponse(
                {"detail": "Cross-origin requests are not allowed."}, status_code=403
            )
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Referrer-Policy"] = "no-referrer"
    response.headers["Cross-Origin-Resource-Policy"] = "same-origin"
    return response


app.include_router(desktop.router)
app.include_router(library.router)
app.include_router(file_routes.router)


@app.get("/api/health")
def health():
    return {"status": "ok", "version": app.version}


dist = ROOT / "frontend" / "dist"
if dist.is_dir():
    app.mount("/assets", StaticFiles(directory=dist / "assets"), name="assets")


@app.get("/")
def index():
    if (dist / "index.html").exists():
        return FileResponse(dist / "index.html")
    return JSONResponse(
        {"detail": "Build the frontend with npm run build, or run python run.py."},
        status_code=503,
    )
