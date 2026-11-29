"""Deterministic, synthetic walking trial. Contains no participant data."""

import struct
from pathlib import Path

import c3d
import numpy as np

# Change the generated filename when the fixture changes, so existing installs
# receive the new demo without touching any user recordings.
DEMO_REVISION = 6
STRIDE_HZ = 0.9
STANCE = 0.62


# Nobody walks like a metronome. The right step lands a little late, cadence
# wanders by about a percent, and each stride differs slightly from the last.
RIGHT_STEP = 0.512
FIRST_STRIKE = 0.5 / STRIDE_HZ


def cadence_drift(time):
    t = np.asarray(time, dtype=float) - FIRST_STRIKE
    return 0.011 * np.sin(2 * np.pi * 0.137 * t) + 0.007 * np.sin(2 * np.pi * 0.31 * t)


def gait_cycles(time, side):
    """Strides completed by one leg; a whole number at each of its heel strikes."""
    t = np.asarray(time, dtype=float) - FIRST_STRIKE
    return t * STRIDE_HZ + cadence_drift(time) + (RIGHT_STEP if side == "R" else 0)


def gait_phase(time, side):
    # The first left/right strikes occur at about 0.56/1.10 s, as in EVENT.
    return gait_cycles(time, side) % 1


def cycle_time(cycles, side):
    """Time at which one leg has completed `cycles` strides."""
    start = FIRST_STRIKE + (cycles - (RIGHT_STEP if side == "R" else 0)) / STRIDE_HZ
    time = start
    for _ in range(6):
        time = start - cadence_drift(time) / STRIDE_HZ
    return time


def vary(side, stride, salt):
    """Repeatable value in [-1, 1] for one stride of one leg."""
    x = np.sin(np.asarray(stride) * 12.9898 + salt * 78.233 + (37.7 if side == "R" else 0))
    x = x * 43758.5453
    return 2 * (x - np.floor(x)) - 1


def wander(time, salt):
    """Slow repeatable drift in [-1, 1], unrelated to the gait cycle."""
    t = np.asarray(time, dtype=float)
    return (
        np.sin(2 * np.pi * 0.113 * t + salt)
        + 0.6 * np.sin(2 * np.pi * 0.271 * t + 2.3 * salt)
        + 0.4 * np.sin(2 * np.pi * 0.53 * t + 4.1 * salt)
    ) / 2


# The trial: stand, start walking, cross the floor, slow down and stand again.
WALK_START, WALK_FULL, WALK_SLOWING, WALK_END = 0.6, 1.7, 5.3, 6.5


def walking_amount(time):
    """0 while standing, 1 at full walking, easing through start and stop."""
    t = np.asarray(time, dtype=float)
    up = np.clip((t - WALK_START) / (WALK_FULL - WALK_START), 0, 1)
    down = np.clip((WALK_END - t) / (WALK_END - WALK_SLOWING), 0, 1)
    ease = np.minimum(up, down)
    return ease * ease * (3 - 2 * ease)


# Body dimensions in mm for an adult of about 1.72 m.
HIP_HALF_WIDTH = 85
THIGH, SHANK = 420, 410
ANKLE_HEIGHT = 80
UPPER_ARM, FOREARM, HAND = 290, 255, 80
STEP_HALF_WIDTH = 85
STRIDE = 1300  # mm travelled per full stride, about 1.17 m/s
# Distance walked so far. Strides are shorter while starting and stopping.
_GRID = np.arange(0, 9.0005, 0.001)
_SPEED = STRIDE * walking_amount(_GRID) * np.gradient(gait_cycles(_GRID, "L"), _GRID)
_TRAVEL = np.concatenate([[0], np.cumsum((_SPEED[1:] + _SPEED[:-1]) / 2 * 0.001)])
START_LINE = -_TRAVEL[-1] / 2


def travel(time):
    return float(np.interp(time, _GRID, _TRAVEL))


def walking_speed(time):
    return float(np.interp(time, _GRID, _SPEED))


# When the heel leaves the belt.
HEEL_OFF = 0.36
# The two sides of a body are never quite alike: where the heel lands ahead of
# the pelvis, toe-out, push-off pitch, arm swing and resting elbow bend.
SIDES = {
    "L": dict(ahead=264, toe_out=5, push=-57, arm=16, arm_rest=-2, elbow=20),
    "R": dict(ahead=244, toe_out=11, push=-51, arm=25, arm_rest=-7, elbow=29),
}
# Points of the sole in the foot frame (origin at the ankle joint, Y to the toes).
HEEL_SOLE = np.array([0, -60, -ANKLE_HEIGHT])
BALL_SOLE = np.array([0, 125, -ANKLE_HEIGHT])
TOE_SOLE = np.array([0, 180, -ANKLE_HEIGHT])
# Foot pitch through the gait cycle, toes up positive: heel strike, foot flat,
# heel rise to toe-off, then dorsiflexion through swing.
FOOT_PITCH = [(0, 16), (0.09, 0), (HEEL_OFF, 0), (0.5, -20), (STANCE, -55), (0.74, -28), (0.9, 6)]


def rotation(axis, degrees):
    c, s = np.cos(np.deg2rad(degrees)), np.sin(np.deg2rad(degrees))
    i, j = [(1, 2), (2, 0), (0, 1)]["xyz".index(axis)]
    matrix = np.eye(3)
    matrix[i, i], matrix[i, j], matrix[j, i], matrix[j, j] = c, -s, s, c
    return matrix


def periodic(keys, phase):
    """Smooth periodic curve through (phase, value) keys, flat at each key."""
    keys = [*keys, (keys[0][0] + 1, keys[0][1])]
    for (p0, v0), (p1, v1) in zip(keys, keys[1:]):
        if p0 <= phase <= p1:
            t = (phase - p0) / (p1 - p0)
            return v0 + (v1 - v0) * (3 * t**2 - 2 * t**3)
    return keys[0][1]


def path_drift(time):
    """How far the walker strays from a straight, even walk: (sideways, forward) mm."""
    t = np.clip(time, WALK_START, WALK_END)
    return 30 * wander(t, 5), 60 * wander(t, 6)


def foot_strike(side, stride):
    """Where one heel strike lands relative to the walker: (sideways, forward) mm.

    Each step is placed relative to where the body is at that moment, a
    little longer or shorter and wider or narrower than the one before.
    While standing, the feet stay side by side under the hips.
    """
    moment = cycle_time(stride, side)
    amount = float(walking_amount(moment))
    sideways, forward = path_drift(moment)
    width = STEP_HALF_WIDTH + 10 * amount * vary(side, stride, 2)
    reach = amount * (SIDES[side]["ahead"] + 26 * vary(side, stride, 1)) - 70 * (1 - amount)
    return sideways + (1 if side == "R" else -1) * width, forward + reach


def foot_placement(time, side):
    """Ankle position (sideways, forward, up) relative to the walker, and foot pitch.

    In stance the foot stays where it landed while the body travels over it:
    on the heel until it is flat, then on the ball as the heel rises. In swing
    the ankle is brought forward to the next heel strike, which lands in a
    slightly different place every stride.
    """
    cycles = float(gait_cycles(time, side))
    stride, phase = int(np.floor(cycles)), cycles % 1
    push = SIDES[side]["push"] + 3 * vary(side, stride, 3)

    def pitch_at(moment, at):
        keys = [(key, value * float(walking_amount(moment))) for key, value in FOOT_PITCH]
        keys[4] = (STANCE, push * float(walking_amount(moment)))
        return periodic(keys, at)

    pitch = pitch_at(time, phase)
    turn = rotation("x", pitch)
    out, ahead = foot_strike(side, stride)
    landed = cycle_time(stride, side)

    def stance_ankle(moment, at, pitch_then):
        pivot = HEEL_SOLE if at < HEEL_OFF else BALL_SOLE
        behind = ahead - (travel(moment) - travel(landed)) + (pivot[1] - HEEL_SOLE[1])
        return np.array([0, behind, 0]) - rotation("x", pitch_then) @ pivot

    if phase < STANCE:
        ankle = stance_ankle(time, phase, pitch)
    else:
        lift_off, landing = cycle_time(stride + STANCE, side), cycle_time(stride + 1, side)
        swing = (time - lift_off) / (landing - lift_off)
        start = stance_ankle(lift_off, STANCE, pitch_at(lift_off, STANCE))
        next_out, next_ahead = foot_strike(side, stride + 1)
        end = np.array([0, next_ahead, 0]) - rotation("x", pitch_at(landing, 0)) @ HEEL_SOLE
        # Relative to the walker the foot leaves and lands at walking speed,
        # so it does not slip on the floor at either end.
        span = landing - lift_off
        h00, h10 = 2 * swing**3 - 3 * swing**2 + 1, swing**3 - 2 * swing**2 + swing
        h01, h11 = -2 * swing**3 + 3 * swing**2, swing**3 - swing**2
        forward = (
            h00 * start[1]
            - h10 * walking_speed(lift_off) * span
            + h01 * end[1]
            - h11 * walking_speed(landing) * span
        )
        ease = 3 * swing**2 - 2 * swing**3
        height = start[2] + (end[2] - start[2]) * ease
        amount = float(walking_amount(time))
        clearance = 55 * amount * (1 + 0.35 * vary(side, stride, 4))
        # Even a small shuffle to settle the feet lifts the foot off the floor.
        clearance = max(clearance, min(25, 0.3 * abs(end[1] - start[1])))
        ankle = np.array([0, forward, height + clearance * np.sin(np.pi * swing) ** 2])
        out += (next_out - out) * ease
        # Keep the whole sole clear of the floor.
        lowest = min((ankle + turn @ point)[2] for point in (HEEL_SOLE, BALL_SOLE, TOE_SOLE))
        ankle[2] += max(0, 12 * amount * np.sin(np.pi * swing) - lowest)
    return out, ankle[1], ankle[2], pitch


def walking_joints(time):
    """Joint centres and segment orientations of the walking figure, in mm.

    X is to the figure's right, Y forward, Z up. The figure stands, walks
    forward across the floor and stands again; each planted foot stays where
    it landed. Pelvis and trunk move as in ordinary gait: the pelvis rises over each
    stance leg, sways toward it, lists down on the swing side and rotates with
    the stepping leg, while the shoulders turn the other way. Knees follow
    from the hip and ankle positions with fixed thigh and shank lengths.
    """
    turn = 2 * np.pi * float(gait_cycles(time, "L"))
    amount = float(walking_amount(time))
    pelvis_frame = (
        rotation(
            "z",
            amount * -5 * (1 + 0.2 * wander(time, 1)) * np.cos(turn) + 1.5 * wander(time, 2),
        )
        @ rotation("y", amount * 3.5 * np.sin(turn - 0.2) + 0.8)
        @ rotation("x", -5 + wander(time, 3))
    )
    # Position relative to an even, straight walk; the distance walked is added last.
    sideways, ahead = path_drift(time)
    pelvis = np.array(
        [
            amount * -22 * (1 + 0.25 * wander(time, 4)) * np.sin(turn - 0.3)
            + sideways
            + 6 * wander(time, 20),
            amount * 12 * np.sin(2 * turn) + ahead + 5 * wander(time, 21),
            905 - 25 * amount - amount * 19 * (1 + 0.15 * wander(time, 7)) * np.cos(2 * turn - 0.6),
        ]
    )
    forward = pelvis_frame[:, 1]
    limit = 0.996 * (THIGH + SHANK)
    legs = {}
    for side, sign in (("L", -1), ("R", 1)):
        out, ahead, height, pitch = foot_placement(time, side)
        ankle = np.array([out, ahead, height])
        offset = pelvis_frame @ [sign * HIP_HALF_WIDTH, 0, 0]
        # A planted foot cannot be pulled off the floor: when the leg would
        # have to stretch past straight, the pelvis comes down instead.
        across = np.linalg.norm((ankle - pelvis - offset)[:2])
        highest = ankle[2] + np.sqrt(limit**2 - across**2) - offset[2]
        pelvis[2] = min(pelvis[2], highest)
        legs[side] = (sign, ankle, offset, pitch)
    joints = {"pelvis": pelvis}
    frames = {"pelvis": pelvis_frame}
    for side, (sign, ankle, offset, pitch) in legs.items():
        hip = pelvis + offset
        reach = ankle - hip
        distance = np.linalg.norm(reach)
        along = (distance**2 + THIGH**2 - SHANK**2) / (2 * distance)
        bend = forward - reach * (forward @ reach) / distance**2
        knee = (
            hip
            + reach * along / distance
            + bend / np.linalg.norm(bend) * np.sqrt(max(THIGH**2 - along**2, 0))
        )
        foot = rotation("z", -sign * SIDES[side]["toe_out"]) @ rotation("x", pitch)
        joints.update({side + "hip": hip, side + "knee": knee, side + "ankle": ankle})
        frames[side + "foot"] = foot

    # The trunk leans forward a little and settles slightly to one side.
    thorax_frame = (
        rotation("z", amount * 4 * (1 + 0.25 * wander(time, 8)) * np.cos(turn) + wander(time, 9))
        @ rotation("y", amount * -1.5 * np.sin(turn - 0.2) + 1.6 + 0.8 * wander(time, 10))
        @ rotation(
            "x", -3 - 3.5 * amount + 1.2 * wander(time, 11) - amount * 1.2 * np.cos(2 * turn)
        )
    )
    thorax = pelvis + pelvis_frame @ [0, -10, 210]
    joints["thorax"] = thorax
    frames["thorax"] = thorax_frame
    # The head stays nearly level while looking slightly down and to one side.
    frames["head"] = (
        rotation("z", amount * 1.2 * np.cos(turn) + 3 + 2.5 * wander(time, 12))
        @ rotation("y", 2.2 + 0.8 * wander(time, 13))
        @ rotation("x", -7 + 1.5 * wander(time, 14))
    )
    joints["head"] = thorax + thorax_frame @ [0, 22, 392]
    for side, sign in (("L", -1), ("R", 1)):
        body, phase = SIDES[side], float(gait_phase(time, side))
        shoulder = thorax + thorax_frame @ [sign * 185, 0, 289 if side == "L" else 279]
        # Each arm swings opposite to the leg on its own side, the right one
        # further, and neither by quite the same amount twice.
        reach = amount * body["arm"] * (1 + 0.22 * wander(time, 15 + sign))
        swing = body["arm_rest"] - reach * np.cos(2 * np.pi * phase - 0.25)
        flex = body["elbow"] * (0.55 + 0.45 * amount) - 0.55 * reach * np.cos(
            2 * np.pi * phase - 0.5
        )
        upper = thorax_frame @ rotation("y", sign * -7) @ rotation("x", swing)
        lower = upper @ rotation("x", flex)
        elbow = shoulder + upper @ [0, 0, -UPPER_ARM]
        wrist = elbow + lower @ [0, 0, -FOREARM]
        joints.update({side + "shoulder": shoulder, side + "elbow": elbow, side + "wrist": wrist})
        frames[side + "upperarm"], frames[side + "forearm"] = upper, lower
    walked = np.array([0, START_LINE + travel(time), 0])
    return {name: point + walked for name, point in joints.items()}, frames


def walking_pose(time):
    """Plug-in Gait style skin markers of the walking figure, in mm.

    A deterministic animation of an adult standing, walking across the floor
    and stopping, built from typical body proportions and gait timing. It is not a measurement of any person and
    carries no clinical meaning.
    """
    joints, frames = walking_joints(time)
    pose = {}

    def place(origin, frame, markers):
        for name, offset in markers.items():
            pose[name] = joints[origin] + frames[frame] @ np.asarray(offset, dtype=float)

    place(
        "pelvis",
        "pelvis",
        {
            "LASI": [-125, 75, 90],
            "RASI": [125, 75, 90],
            "LPSI": [-45, -115, 105],
            "RPSI": [45, -115, 105],
        },
    )
    place(
        "thorax",
        "thorax",
        {
            "C7": [0, -70, 330],
            "T10": [0, -105, 90],
            "CLAV": [0, 75, 275],
            "STRN": [0, 110, 100],
            "RBAK": [95, -95, 200],
            "LSHO": [-170, 0, 320],
            "RSHO": [170, 0, 320],
        },
    )
    place(
        "head",
        "head",
        {
            "LFHD": [-70, 80, 130],
            "RFHD": [70, 80, 130],
            "LBHD": [-72, -85, 120],
            "RBHD": [72, -85, 120],
        },
    )
    for side, sign in (("L", -1), ("R", 1)):
        hip, knee, ankle = (joints[side + name] for name in ("hip", "knee", "ankle"))
        out = frames["pelvis"][:, 0] * sign
        # Thigh and shank wands sit at different heights on the two legs.
        pose[side + "THI"] = hip + (knee - hip) * (0.45 if side == "L" else 0.55) + out * 85
        pose[side + "KNE"] = knee + out * 55
        pose[side + "TIB"] = knee + (ankle - knee) * (0.5 if side == "L" else 0.6) + out * 60
        foot = frames[side + "foot"]
        pose[side + "ANK"] = ankle + foot @ [sign * 40, 0, 0]
        pose[side + "HEE"] = ankle + foot @ [0, -68, -45]
        pose[side + "TOE"] = ankle + foot @ [0, 130, -50]
        upper, lower = frames[side + "upperarm"], frames[side + "forearm"]
        elbow, wrist = joints[side + "elbow"], joints[side + "wrist"]
        pose[side + "UPA"] = joints[side + "shoulder"] + upper @ [sign * 45, 0, -150]
        pose[side + "ELB"] = elbow + upper @ [sign * 40, 0, 0]
        pose[side + "FRM"] = elbow + lower @ [sign * 32, 0, -140]
        pose[side + "WRA"] = wrist + lower @ [0, 32, 0]
        pose[side + "WRB"] = wrist + lower @ [0, -32, 0]
        pose[side + "FIN"] = wrist + lower @ [sign * 12, 0, -HAND]
    return pose


def walking_signals(times):
    """Foot loading and EMG: half the body weight on each foot while standing,
    double-peak loading at each step, and bursts that differ every stride."""
    times = np.asarray(times, dtype=float)
    sample = np.round(times * 1000)
    forces, emg = [], []
    for side in ("L", "R"):
        cycles = gait_cycles(times, side)
        stride, phase = np.floor(cycles), cycles % 1
        contact = phase < STANCE
        stance = np.clip(phase / STANCE, 0, 1)
        # Smooth loading/unloading with a mid-stance trough. The two peaks are
        # unequal, differ between the legs and change from stride to stride.
        trough = 0.32 * (1 + 0.2 * vary(side, stride, 5))
        lean = (0.03 if side == "L" else -0.025) + 0.03 * vary(side, stride, 6)
        load = np.sin(np.pi * stance) ** 0.55 * (1 + trough * np.cos(2 * np.pi * stance))
        load *= 1 + lean * np.cos(np.pi * stance)
        weight = (940 if side == "L" else 905) * (1 + 0.045 * vary(side, stride, 7))
        # Standing still, each foot carries about half the body weight.
        amount = walking_amount(times)
        standing = 380 * (1 + (0.06 if side == "L" else -0.06) * wander(times, 30))
        stepping = np.where(contact, np.maximum(weight * load, 0), 0)
        forces.append(amount * stepping + (1 - amount) * standing)
        # Tibialis activity around heel strike and swing, not a copy of Fz.
        strike_distance = np.minimum(phase, 1 - phase)
        envelope = 0.35 * (1 + 0.3 * vary(side, stride, 8)) * np.exp(
            -((strike_distance / 0.065) ** 2)
        ) + 0.22 * (1 + 0.35 * vary(side, stride, 9)) * np.exp(-(((phase - 0.80) / 0.12) ** 2))
        seed = 19.19 if side == "L" else 61.7
        noise = np.sin(sample * 127.1 + seed) * 43758.5453
        noise = 2 * (noise - np.floor(noise)) - 1
        carrier = (
            0.7 * np.sin(2 * np.pi * 73 * times)
            + 0.4 * np.sin(2 * np.pi * 127 * times + 0.7)
            + 0.2 * np.sin(2 * np.pi * 191 * times + 1.2)
            + 0.9 * noise
        )
        active = envelope * (0.9 if side == "L" else 1.1) * (0.1 + 0.9 * amount)
        emg.append((active + 0.012) * carrier)
    return np.array([*forces, *emg])


def create_demo(path, include_com=False):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    labels = [
        *["LFHD", "RFHD", "LBHD", "RBHD", "C7", "T10", "CLAV", "STRN"],
        *["LSHO", "LUPA", "LELB", "LFRM", "LWRA", "LWRB", "LFIN"],
        *["RSHO", "RUPA", "RELB", "RFRM", "RWRA", "RWRB", "RFIN", "RBAK"],
        *["LASI", "RASI", "LPSI", "RPSI"],
        *["LTHI", "LKNE", "LTIB", "LANK", "LHEE", "LTOE"],
        *["RTHI", "RKNE", "RTIB", "RANK", "RHEE", "RTOE"],
    ]
    marker_count = len(labels)
    if include_com:
        # Optional regression fixture only, not a biomechanical COM estimate.
        labels.extend(["Demo:CentreOfMass", "Demo:CentreOfMassFloor"])
    writer = c3d.Writer(point_rate=100, analog_rate=1000, point_scale=-0.01)
    writer.set_point_labels(labels)
    writer.set_analog_labels(
        ["Left force Fz", "Right force Fz", "Left tibialis EMG", "Right tibialis EMG"]
    )
    writer.analog_group.add_str("UNITS", "", "N  N  mV mV ", 3, 4)
    frames = []
    for frame in range(800):
        time = frame / 100
        pose = walking_pose(time)
        points = np.zeros((len(labels), 5), dtype=np.float32)
        points[:marker_count, :3] = [pose[name] for name in labels[:marker_count]]
        points[:, 3], points[:, 4] = 0.3, 7
        if include_com:
            phase = time * 2 * np.pi * STRIDE_HZ
            points[-2, :3] = [20, 30 + 40 * np.sin(phase), 1000 + 10 * np.cos(phase * 2)]
            points[-1, :3] = [*points[-2, :2], 0]
        times = time + np.arange(10) / 1000
        analog = walking_signals(times)
        if 290 <= frame < 310:
            # A short marker dropout, as when an arm passes behind the body.
            points[labels.index("LELB"), 3] = -1
        frames.append((points, analog))
    writer.add_frames(frames)
    group = writer.add_group(10, "EVENT", "Synthetic gait events")
    strikes = sorted(
        (round(float(cycle_time(stride, side)), 2), side)
        for side in ("L", "R")
        for stride in range(9)
        if walking_amount(cycle_time(stride, side)) > 0.5
    )
    event_times = np.array([[0, time] for time, _ in strikes])
    n = len(event_times)
    group.add_param("USED", bytes_per_element=2, bytes=struct.pack("<H", n))
    group.add_param(
        "TIMES",
        bytes_per_element=4,
        dimensions=[2, n],
        bytes=event_times.astype("<f4").tobytes(),
    )
    group.add_param("LABELS", bytes_per_element=-1, dimensions=[11, n], bytes=b"Foot Strike" * n)
    group.add_param(
        "CONTEXTS",
        bytes_per_element=-1,
        dimensions=[5, n],
        bytes=b"".join(b"Left " if side == "L" else b"Right" for _, side in strikes),
    )
    with path.open("wb") as stream:
        writer.write(stream)
    return path
