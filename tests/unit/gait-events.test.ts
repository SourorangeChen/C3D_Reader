import { describe, expect, test } from "vitest";
import {
  eventAt,
  eventKinds,
  mergeEvents,
  toggleEvent,
} from "../../frontend/src/gaitEvents";
import type { Acquisition, GaitEvent } from "../../frontend/src/types";

const meta = { firstFrame: 101, pointRate: 100 } as Acquisition;
const [leftStrike, rightStrike, leftOff] = eventKinds;

describe("gait event marks", () => {
  test("a mark keeps the original C3D frame number and relative time", () => {
    expect(eventAt(meta, leftStrike, 56)).toEqual({
      label: "Foot Strike",
      context: "Left",
      frame: 157,
      time: 0.56,
      source: "manual",
    });
  });

  test("marking twice on a frame removes the mark; other kinds stay", () => {
    const strike = eventAt(meta, leftStrike, 56);
    const off = eventAt(meta, leftOff, 56);
    const marked = toggleEvent(toggleEvent([], strike), off);
    expect(marked).toHaveLength(2);
    expect(toggleEvent(marked, eventAt(meta, leftStrike, 56))).toEqual([off]);
  });

  test("marks stay ordered by frame and merge with file events", () => {
    const later = eventAt(meta, rightStrike, 120);
    const earlier = eventAt(meta, leftOff, 30);
    expect(toggleEvent([later], earlier)).toEqual([earlier, later]);
    const file: GaitEvent = {
      label: "Foot Strike",
      context: "Left",
      frame: 166,
      time: 0.65,
    };
    expect(mergeEvents([file], [later, earlier]).map((e) => e.frame)).toEqual([
      131, 166, 221,
    ]);
  });

  test("shortcut keys 1–4 cover both sides of strike and off", () => {
    expect(eventKinds.map((k) => `${k.key}:${k.context} ${k.label}`)).toEqual([
      "1:Left Foot Strike",
      "2:Right Foot Strike",
      "3:Left Foot Off",
      "4:Right Foot Off",
    ]);
  });
});
