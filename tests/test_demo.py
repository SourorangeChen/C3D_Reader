"""The published synthetic trial must remain a coherent animation, not just valid C3D."""

import numpy as np
import pytest

from backend.acquisition import Acquisition
from backend.demo import (
    FOREARM,
    SHANK,
    STANCE,
    THIGH,
    UPPER_ARM,
    create_demo,
    gait_cycles,
    gait_phase,
    walking_amount,
    walking_joints,
)


@pytest.fixture(scope="module")
def demo(tmp_path_factory):
    return Acquisition(create_demo(tmp_path_factory.mktemp("demo") / "walking.c3d"))


TIMES = np.arange(800) / 100
WALKING = walking_amount(TIMES) == 1


@pytest.mark.parametrize("side", ["L", "R"])
def test_limbs_keep_their_length_and_knees_bend_like_ordinary_gait(side):
    joints = [walking_joints(time)[0] for time in TIMES]

    def joint(name):
        return np.array([pose[side + name] for pose in joints])

    for a, b, length in [
        ("hip", "knee", THIGH),
        ("knee", "ankle", SHANK),
        ("shoulder", "elbow", UPPER_ARM),
        ("elbow", "wrist", FOREARM),
    ]:
        np.testing.assert_allclose(np.linalg.norm(joint(a) - joint(b), axis=1), length, atol=0.001)
    thigh, shank = joint("knee") - joint("hip"), joint("ankle") - joint("knee")
    knee = np.degrees(np.arccos(np.sum(thigh * shank, axis=1) / (THIGH * SHANK)))
    phase = gait_phase(TIMES, side)
    # Nearly straight in mid-stance, about 60 degrees in swing, never locked back.
    assert knee.min() > 3
    assert knee[WALKING & (phase > 0.28) & (phase < 0.38)].max() < 20
    assert 50 < knee[WALKING & (phase > STANCE)].max() < 70
    assert knee[WALKING & (phase < 0.4)].max() < 40
    hip = np.degrees(np.arctan2(thigh[:, 1], -thigh[:, 2]))
    assert 20 < hip[WALKING].max() < 45 and -30 < hip[WALKING].min() < -8
    # Standing at both ends: legs almost straight and under the body.
    for still in (TIMES < 0.5, TIMES > 7.4):
        assert knee[still].max() < 20
        assert np.abs(hip[still]).max() < 12
    pelvis = np.array([pose["pelvis"] for pose in joints])
    assert 30 < np.ptp(pelvis[WALKING, 2]) < 60


def test_the_walker_stands_crosses_the_floor_and_stands_again(demo):
    xyz, _ = demo.points(0, demo.count)
    forward = xyz[:, demo.point_labels.index("CLAV"), 1]
    assert 5000 < forward[-1] - forward[0] < 6000
    assert abs(forward[0] + forward[-1]) < 300  # centred on the origin
    assert np.ptp(forward[:50]) < 20 and np.ptp(forward[-60:]) < 20
    speed = np.diff(forward) * demo.rate
    assert speed.min() > -60
    assert 1000 < speed[WALKING[:-1]].mean() < 1300
    # The forward position never repeats, unlike on a treadmill.
    assert np.all(np.diff(forward[WALKING]) > 0)


@pytest.mark.parametrize("side", ["L", "R"])
def test_planted_feet_stay_put_and_swinging_feet_clear_the_floor(demo, side):
    xyz, _ = demo.points(0, demo.count)

    def point(name):
        return xyz[:, demo.point_labels.index(side + name)]

    # A rigid foot rotates with its ankle, including during swing.
    np.testing.assert_allclose(
        np.linalg.norm(point("TOE") - point("HEE"), axis=1), np.hypot(198, 5), atol=0.01
    )
    assert np.min(point("HEE")[:, 2]) > 20
    assert np.min(point("TOE")[:, 2]) > 10
    phase = gait_phase(TIMES, side)
    flat = (phase > 0.12) & (phase < 0.33)
    np.testing.assert_allclose(point("HEE")[flat, 2], 35, atol=0.01)
    # The planted foot does not slide while the body passes over it.
    steps = np.diff(point("HEE"), axis=0)[flat[:-1] & flat[1:]]
    np.testing.assert_allclose(steps, 0, atol=0.01)
    assert np.max(point("ANK")[WALKING & (phase >= STANCE), 2]) > 150
    # Whenever a foot moves along the floor it is lifted, never dragged.
    moving = np.linalg.norm(np.diff(point("TOE")[:, :2], axis=0), axis=1) > 1.5
    lifted = (point("HEE")[1:, 2] > 36) | (point("TOE")[1:, 2] > 31)
    assert np.all(lifted[moving])
    # No jump where stance hands over to swing and back.
    assert np.nanmax(np.abs(np.diff(xyz, axis=0))) < 80


def test_no_two_strides_are_alike_and_the_sides_differ(demo):
    xyz, _ = demo.points(0, demo.count)

    def point(name):
        return xyz[:, demo.point_labels.index(name)]

    steady = [e for e in demo.events if WALKING[e["frame"] - 1]]
    strikes = {side: [e["frame"] - 1 for e in steady if e["context"][0] == side] for side in "LR"}
    body = (point("LASI") + point("RASI"))[:, 1] / 2
    # Each heel strike lands somewhere else, and the left step is the longer one.
    landing = {side: (point(side + "HEE")[:, 1] - body)[frames] for side, frames in strikes.items()}
    assert np.ptp(landing["L"]) > 4 and np.ptp(landing["R"]) > 4
    assert landing["L"].mean() > landing["R"].mean() + 8
    stride_lengths = np.diff(point("LHEE")[strikes["L"], 1])
    assert np.all(stride_lengths > 1100) and np.ptp(stride_lengths) > 15
    # The right arm swings further than the left.
    swing = {side: np.ptp((point(side + "FIN")[:, 1] - body)[WALKING]) for side in "LR"}
    assert swing["R"] > 1.2 * swing["L"]
    # Peak loading changes from stride to stride and between the legs.
    peaks = []
    for channel, side in enumerate("LR"):
        force = demo.analog(channel, 0, demo.count)
        stride = np.floor(gait_cycles(np.arange(len(force)) / demo.analog_rate, side))
        peaks.append([force[stride == k].max() for k in range(2, 5)])
    assert np.ptp(peaks[0]) > 10 and np.ptp(peaks[1]) > 10
    assert abs(np.mean(peaks[0]) - np.mean(peaks[1])) > 10


@pytest.mark.parametrize("side,channel", [("L", 0), ("R", 1)])
def test_force_matches_contact_and_has_two_loading_peaks(demo, side, channel):
    force = demo.analog(channel, 0, demo.count)
    times = np.arange(len(force)) / demo.analog_rate
    phase = gait_phase(times, side)
    walking = walking_amount(times) == 1
    assert np.min(force) >= 0
    assert np.max(force[walking & (phase >= STANCE)]) == 0
    # Standing still, each foot carries about half the body weight.
    assert 330 < force[times < 0.5].mean() < 430
    assert 330 < force[times > 7].mean() < 430

    # Strides differ, so compare the weakest peak with the shallowest trough.
    def peak(lo, hi):
        return np.max(force[walking & (phase > lo * STANCE) & (phase < hi * STANCE)])

    assert peak(0.1, 0.4) > 1.08 * peak(0.48, 0.52)
    assert peak(0.6, 0.9) > 1.08 * peak(0.48, 0.52)


def test_foot_strikes_align_with_landing_and_force_onset(demo):
    xyz, _ = demo.points(0, demo.count)
    assert 8 <= len(demo.events) <= 12
    for event in demo.events:
        side = event["context"][0]
        frame = round(event["time"] * demo.rate)
        if not WALKING[frame]:
            continue
        heel, toe, ankle = (
            xyz[frame, demo.point_labels.index(side + name)] for name in ("HEE", "TOE", "ANK")
        )
        body = xyz[frame, demo.point_labels.index("LASI"), 1]
        # The heel lands ahead of the body with the toes still raised.
        assert ankle[1] - body > 120
        assert heel[2] < 40
        assert toe[2] > heel[2] + 30
        force = demo.analog(0 if side == "L" else 1, 0, demo.count)
        sample = round(event["time"] * demo.analog_rate)
        assert force[sample - 10] == 0
        assert force[sample + 10] > 0


def test_front_torso_and_hands_are_connected(demo):
    edges = {frozenset((demo.point_labels[a], demo.point_labels[b])) for a, b in demo.segments}
    for a, b in [
        ("CLAV", "LSHO"),
        ("STRN", "LASI"),
        ("STRN", "RASI"),
        ("LWRA", "LFIN"),
        ("RWRB", "RFIN"),
    ]:
        assert frozenset((a, b)) in edges
