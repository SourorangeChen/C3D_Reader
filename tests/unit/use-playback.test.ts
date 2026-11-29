// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import type { Acquisition } from "../../frontend/src/types";
import {
  EMPTY_CLOCK,
  type MediaClock,
} from "../../frontend/src/synchronization";
import { usePlayback, usePlaybackClock } from "../../frontend/src/usePlayback";

const meta = {
  id: "trial",
  frameCount: 100,
  pointRate: 100,
  points: [{ id: 0, label: "LASI", kind: "marker", unit: "mm" }],
} as unknown as Acquisition;

describe("usePlayback", () => {
  test("seeking and the observation range keep the frame inside it", () => {
    const { result } = renderHook(() => usePlayback(meta, EMPTY_CLOCK));
    act(() => result.current.reset(100));
    expect(result.current.roi).toEqual([0, 99]);
    act(() => result.current.updateRoi(40.4, 20));
    expect(result.current.roi).toEqual([40, 40]);
    act(() => result.current.updateRoi(20, 60));
    expect(result.current.roi).toEqual([20, 60]);
    expect(result.current.frame).toBe(40);
    act(() => result.current.seek(500));
    expect(result.current.frame).toBe(60);
    act(() => result.current.updateRoi(Number.NaN, 10));
    expect(result.current.roi).toEqual([20, 60]);
  });

  test("playing from the end of the range rewinds to its start", () => {
    const { result } = renderHook(() => usePlayback(meta, EMPTY_CLOCK));
    act(() => result.current.reset(100));
    act(() => result.current.updateRoi(10, 30));
    act(() => result.current.seek(30));
    act(() => result.current.toggle());
    expect(result.current.frame).toBe(10);
    expect(result.current.playing).toBe(true);
    act(() => result.current.seek(20));
    expect(result.current.playing).toBe(false);
  });

  test("synchronized media replaces the range playback uses", () => {
    const clock: MediaClock = { mode: "images", range: [5, 15] };
    const { result } = renderHook(() => usePlayback(meta, clock));
    act(() => result.current.reset(100));
    expect(result.current.playbackRange).toEqual([5, 15]);
    act(() => result.current.advanceMediaFrame(250));
    expect(result.current.frame).toBe(99);
  });
});

describe("usePlaybackClock", () => {
  let now = 0;
  let queue: FrameRequestCallback[] = [];
  const advance = (ms: number) =>
    act(() => {
      now += ms;
      const due = queue;
      queue = [];
      due.forEach((callback) => callback(now));
    });
  beforeEach(() => {
    now = 0;
    queue = [];
    vi.spyOn(performance, "now").mockImplementation(() => now);
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) =>
      queue.push(callback),
    );
    vi.stubGlobal("cancelAnimationFrame", () => (queue = []));
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });
  const render = (framesReady = true, mode: MediaClock["mode"] = null) =>
    renderHook(() => {
      const playback = usePlayback(meta, EMPTY_CLOCK);
      usePlaybackClock(playback, meta, framesReady, mode);
      return playback;
    });

  test("advances in recording time and stops at the end without looping", () => {
    const { result } = render();
    act(() => {
      result.current.reset(100);
      result.current.setLoop(false);
      result.current.setSpeed(2);
    });
    act(() => result.current.toggle());
    advance(100);
    expect(result.current.frame).toBe(20);
    advance(1000);
    expect(result.current.frame).toBe(99);
    expect(result.current.playing).toBe(false);
  });

  test("waits for frames and leaves video to the media clock", () => {
    for (const [ready, mode] of [
      [false, null],
      [true, "video"],
    ] as const) {
      const { result, unmount } = render(ready, mode);
      act(() => result.current.reset(100));
      act(() => result.current.toggle());
      advance(500);
      expect(result.current.frame).toBe(0);
      unmount();
    }
  });
  test("complete span trims only the ends and plays every frame inside", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ range: [20, 80] })),
    );
    const { result } = render();
    act(() => {
      result.current.reset(100);
      result.current.setLoop(false);
    });
    act(() => result.current.setCompleteOnly(true));
    await act(async () => {});
    expect(result.current.playbackRange).toEqual([20, 80]);
    expect(result.current.frame).toBe(20);
    act(() => result.current.toggle());
    advance(300);
    expect(result.current.frame).toBe(50);
    advance(1000);
    expect(result.current.frame).toBe(80);
    expect(result.current.playing).toBe(false);
    act(() => result.current.setCompleteOnly(false));
    expect(result.current.playbackRange).toEqual([0, 99]);
  });
});
