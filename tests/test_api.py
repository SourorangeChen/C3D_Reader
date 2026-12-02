import csv
import io

import c3d
import numpy as np
import pytest
from fastapi.testclient import TestClient

from backend.acquisition import Acquisition
from backend.app import app
from backend.demo import create_demo


@pytest.fixture
def client():
    return TestClient(app)


def test_metadata_binary_and_frame_agree(client):
    meta = client.get("/api/files/demo").json()
    response = client.get("/api/files/demo/frames?start=20&count=2")
    assert response.status_code == 200
    assert response.headers["x-frame-count"] == "2"
    data = np.frombuffer(response.content, dtype="<f4").reshape(2, len(meta["points"]), 3)
    frame = client.get("/api/files/demo/frame/20").json()
    np.testing.assert_allclose(data[0], frame["points"], rtol=1e-6)


@pytest.mark.parametrize(
    "path",
    [
        "/api/files/demo/frames?start=-1",
        "/api/files/demo/frames?start=800",
        "/api/files/demo/series?ids=-1",
        "/api/files/demo/series?ids=99999",
        "/api/files/demo/series?start=4&stop=4",
        "/api/files/demo/export?ids=wat",
    ],
)
def test_invalid_ranges_and_indices(client, path):
    assert client.get(path).status_code == 400


def test_series_preserves_missing_and_extrema(client):
    data = client.get("/api/files/demo/series?ids=10&limit=60").json()
    assert len(data["series"]) == 3
    assert any(v is None for v in data["series"][0]["values"])
    for i, s in enumerate(data["series"]):
        assert s["times"] == sorted(s["times"])
        assert len(s["values"]) <= 62
        full = client.get("/api/files/demo/series?ids=10&limit=1000").json()["series"][i]
        assert max(v for v in s["values"] if v is not None) == max(
            v for v in full["values"] if v is not None
        )
        assert min(v for v in s["values"] if v is not None) == min(
            v for v in full["values"] if v is not None
        )


def test_analog_time_and_export(client):
    data = client.get("/api/files/demo/series?kind=analog&ids=3&start=10&stop=11").json()
    assert data["sampleRate"] == 1000
    np.testing.assert_allclose(data["series"][0]["times"], np.arange(100, 110) / 1000)
    response = client.get("/api/files/demo/export?kind=analog&ids=3&start=10&stop=11")
    assert "attachment" in response.headers["content-disposition"]
    rows = list(csv.reader(io.StringIO(response.text)))
    assert len(rows) == 11
    assert float(rows[-1][2]) == 0.109


def test_local_origin_and_host_protection(client):
    assert client.get("/api/library", headers={"Origin": "https://evil.example"}).status_code == 403
    assert (
        client.post("/api/library", headers={"Origin": "null"}, json={"path": "/tmp"}).status_code
        == 403
    )
    assert client.get("/api/library", headers={"Host": "evil.example"}).status_code == 400
    assert client.get("/api/library", headers={"Origin": "http://testserver"}).status_code == 200


def test_folder_registration_and_missing_file(client, tmp_path):
    response = client.post("/api/library", json={"path": str(tmp_path)})
    assert response.status_code == 200
    assert response.json()["files"] == []
    assert client.post("/api/library", json={"path": str(tmp_path / "missing")}).status_code == 400
    assert client.get("/api/files/not-a-file").status_code == 404
    assert client.get("/api/files/demo/parameters").status_code == 200


def test_disk_disappearance_and_source_change_are_recoverable(client, tmp_path):
    path = create_demo(tmp_path / "source.c3d")
    library = client.post("/api/library", json={"path": str(tmp_path)}).json()
    key = library["files"][0]["id"]
    assert client.get(f"/api/files/{key}").status_code == 200
    with path.open("ab") as stream:
        stream.write(b"\0")
    assert client.get(f"/api/files/{key}/frames").status_code == 409
    assert client.get(f"/api/files/{key}").status_code == 200
    path.unlink()
    assert client.get(f"/api/files/{key}/frames").status_code == 404


def test_invalid_c3d_is_an_actionable_error(client, tmp_path):
    (tmp_path / "invalid.c3d").write_bytes(b"not a C3D recording")
    listing = client.post("/api/library", json={"path": str(tmp_path)}).json()
    response = client.get(f"/api/files/{listing['files'][0]['id']}")
    assert response.status_code == 422
    body = response.json()
    assert "Truncated C3D header" in body["detail"]
    assert body["code"] == "c3d_truncated_header"


def test_errors_carry_stable_codes_and_parameters(client):
    missing = client.get("/api/files/not-a-file").json()
    assert missing["code"] == "file_not_registered"
    assert missing["params"] == {}
    channels = client.get("/api/files/demo/series", params={"kind": "point", "ids": ""}).json()
    assert channels["code"] in {"channel_ids_invalid", "channel_count_invalid"}
    too_many = client.get(
        "/api/files/demo/series",
        params={"kind": "point", "ids": ",".join(map(str, range(10)))},
    ).json()
    assert too_many["code"] == "channel_count_invalid"
    assert too_many["params"] == {"maximum": 8}
    expired = client.get("/api/auto-alignment/unknown").json()
    assert expired["code"] == "auto_job_missing"


def test_desktop_open_requires_private_token(client, tmp_path, monkeypatch):
    path = create_demo(tmp_path / "带 空格 walking.C3D")
    assert client.post("/api/desktop/open", json={"path": str(path)}).status_code == 403
    monkeypatch.setenv("C3D_READER_DESKTOP_TOKEN", "desktop-test-token")
    assert (
        client.post(
            "/api/desktop/open", json={"path": str(path)}, headers={"X-Desktop-Token": "wrong"}
        ).status_code
        == 403
    )
    response = client.post(
        "/api/desktop/open",
        json={"path": str(path)},
        headers={"X-Desktop-Token": "desktop-test-token"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["acquisition"]["name"] == path.name
    assert data["acquisition"]["frameCount"] == 800
    assert data["library"]["folder"] == str(tmp_path)
    from backend.app import files

    assert files[data["acquisition"]["id"]] == path
    assert client.get(f"/api/files/{data['acquisition']['id']}/frame/799").status_code == 200


def test_bad_desktop_drop_preserves_library(client, tmp_path, monkeypatch):
    monkeypatch.setenv("C3D_READER_DESKTOP_TOKEN", "desktop-test-token")
    headers = {"X-Desktop-Token": "desktop-test-token"}
    before = client.get("/api/library").json()["folder"]
    (tmp_path / "broken.c3d").write_bytes(b"broken")
    assert (
        client.post(
            "/api/desktop/open", json={"path": str(tmp_path / "broken.c3d")}, headers=headers
        ).status_code
        == 422
    )
    assert client.get("/api/library").json()["folder"] == before
    for path in [tmp_path, tmp_path / "missing.c3d", tmp_path / "notes.txt"]:
        assert (
            client.post("/api/desktop/open", json={"path": str(path)}, headers=headers).status_code
            == 400
        )


def test_complete_span_trims_only_the_ends(client):
    # Marker 10 drops out in frames 290-309; the span still runs through them.
    assert client.get("/api/files/demo/complete?ids=0,10").json() == {"range": [0, 799]}
    assert client.get("/api/files/demo/complete?ids=10").json() == {"range": [0, 799]}
    assert client.get("/api/files/demo/complete?ids=x").status_code == 400


def test_complete_span_ignores_partial_ends(tmp_path):
    writer = c3d.Writer(point_rate=100)
    writer.set_point_labels(["A", "B"])
    frames = []
    for f in range(100):
        points = np.array([[1, 2, 3, 0, 0]] * 2, dtype=float)
        if f < 10 or f >= 90 or 40 <= f < 45:
            points[1, 3] = -1
        frames.append((points, np.zeros((0, 0))))
    writer.add_frames(frames)
    path = tmp_path / "ends.c3d"
    with path.open("wb") as f:
        writer.write(f)
    acq = Acquisition(path)
    assert acq.complete_span([0, 1]) == [10, 89]
    assert acq.complete_span([1], coverage=1) == [10, 89]


@pytest.fixture
def marked(client, tmp_path):
    """A registered recording in its own folder, so sidecars stay isolated."""
    from backend.state import cache, cache_lock, files

    path = create_demo(tmp_path / "walk.c3d")
    with cache_lock:
        files["marked"] = path
    yield path
    with cache_lock:
        files.pop("marked", None)
        cache.pop("marked", None)


def test_marked_events_round_trip_in_a_sidecar(client, marked):
    original = marked.read_bytes()
    assert client.get("/api/files/marked/annotations").json() == {
        "events": [],
        "file": "walk.events.json",
    }
    meta = client.get("/api/files/marked").json()
    first, rate = meta["firstFrame"], meta["pointRate"]
    body = {
        "events": [
            {"context": "Right", "label": "Foot Off", "frame": first + 120},
            {"context": "Left", "label": "Foot Strike", "frame": first + 57},
            {"context": "Left", "label": "Foot Strike", "frame": first + 57},
        ]
    }
    saved = client.put("/api/files/marked/annotations", json=body)
    assert saved.status_code == 200
    events = saved.json()["events"]
    assert [(e["frame"], e["context"], e["label"]) for e in events] == [
        (first + 57, "Left", "Foot Strike"),
        (first + 120, "Right", "Foot Off"),
    ]
    assert events[0]["time"] == pytest.approx(57 / rate)
    assert all(e["source"] == "manual" for e in events)
    sidecar = marked.with_suffix(".events.json")
    assert sidecar.is_file()
    assert client.get("/api/files/marked/annotations").json()["events"] == events
    # The recording is untouched and still opens without a "changed" error.
    assert marked.read_bytes() == original
    assert client.get("/api/files/marked/frame/0").status_code == 200

    rows = list(
        csv.DictReader(io.StringIO(client.get("/api/files/marked/annotations/export").text))
    )
    assert len(rows) == len(meta["events"]) + 2
    assert [int(r["frame"]) for r in rows] == sorted(int(r["frame"]) for r in rows)
    manual = [r for r in rows if r["source"] == "manual"]
    assert [(r["context"], r["label"]) for r in manual] == [
        ("Left", "Foot Strike"),
        ("Right", "Foot Off"),
    ]

    assert client.put("/api/files/marked/annotations", json={"events": []}).json()["events"] == []
    assert not sidecar.exists()
    assert list(marked.parent.iterdir()) == [marked]


@pytest.mark.parametrize(
    "event",
    [
        {"context": "Both", "label": "Foot Strike", "frame": 10},
        {"context": "Left", "label": "Heel", "frame": 10},
        {"context": "Left", "label": "Foot Strike", "frame": 0},
        {"context": "Left", "label": "Foot Strike", "frame": 99999},
    ],
)
def test_invalid_marked_events_are_rejected(client, marked, event):
    response = client.put("/api/files/marked/annotations", json={"events": [event]})
    assert response.status_code == 400
    assert response.json()["code"] == "annotations_invalid"
    assert not marked.with_suffix(".events.json").exists()


def test_unreadable_sidecar_is_reported_not_replaced(client, marked):
    sidecar = marked.with_suffix(".events.json")
    sidecar.write_text("{not json")
    response = client.get("/api/files/marked/annotations")
    assert response.status_code == 422
    assert response.json()["code"] == "annotations_unreadable"
    assert sidecar.read_text() == "{not json"
