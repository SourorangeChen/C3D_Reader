// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { Acquisition } from "../../frontend/src/types";
import { useFrames } from "../../frontend/src/useFrames";

const POINTS = 2;
const meta = (frameCount = 2000) =>
  ({
    id: "demo",
    frameCount,
    points: Array.from({ length: POINTS }, (_, id) => ({ id })),
  }) as unknown as Acquisition;

/** A block whose first coordinate is its start frame. */
const block = (start: number) => {
  const values = new Float32Array(500 * POINTS * 3);
  for (let i = 0; i < 500; i++) values[i * POINTS * 3] = start + i;
  return new Response(values.buffer);
};
const startOf = (url: string) =>
  Number(new URL(url, "http://local").searchParams.get("start"));

let fetchMock: ReturnType<typeof vi.fn>;
let requests: number[];
let respond: (start: number) => Response | Promise<Response>;
beforeEach(() => {
  requests = [];
  respond = block;
  fetchMock = vi.fn(async (url: string) => {
    const start = startOf(url);
    requests.push(start);
    return respond(start);
  });
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe("useFrames", () => {
  test("reads the current block and prefetches two ahead", async () => {
    const acquisition = meta();
    const { result } = renderHook(() => useFrames(acquisition, 7));
    await waitFor(() => expect(result.current.points?.[0]).toBe(7));
    await waitFor(() => expect(requests).toEqual([0, 500, 1000]));
    expect(result.current.points).toHaveLength(POINTS * 3);
  });

  test("does not read past the last frame", async () => {
    const acquisition = meta(600);
    const { result } = renderHook(() => useFrames(acquisition, 0));
    await waitFor(() => expect(result.current.points?.[0]).toBe(0));
    await waitFor(() => expect(requests).toEqual([0, 500]));
  });

  test("crossing a block boundary reuses the prefetch in flight", async () => {
    let release!: () => void;
    const held = new Promise<void>((resolve) => (release = resolve));
    respond = async (start) => {
      if (start === 500) await held;
      return block(start);
    };
    const acquisition = meta();
    const { result, rerender } = renderHook(
      ({ frame }) => useFrames(acquisition, frame),
      { initialProps: { frame: 0 } },
    );
    await waitFor(() => expect(requests).toContain(500));
    rerender({ frame: 600 });
    expect(result.current.points).toBeUndefined();
    await act(async () => release());
    await waitFor(() => expect(result.current.points?.[0]).toBe(600));
    expect(requests.filter((start) => start === 500)).toHaveLength(1);
    await waitFor(() => expect(requests).toContain(1500));
  });

  test("a failed prefetch is not reported and is retried when reached", async () => {
    let failures = 0;
    respond = (start) => {
      if (start === 500 && failures++ === 0)
        return new Response(null, { status: 503 });
      return block(start);
    };
    const acquisition = meta();
    const { result, rerender } = renderHook(
      ({ frame }) => useFrames(acquisition, frame),
      { initialProps: { frame: 0 } },
    );
    await waitFor(() => expect(requests).toEqual([0, 500, 1000]));
    await waitFor(() => expect(result.current.points?.[0]).toBe(0));
    expect(result.current.error).toBeNull();
    rerender({ frame: 500 });
    await waitFor(() => expect(result.current.points?.[0]).toBe(500));
    expect(result.current.error).toBeNull();
  });

  test("a failed current block offers retry, which reads it again", async () => {
    let failures = 0;
    respond = (start) =>
      start === 0 && failures++ === 0
        ? new Response(null, { status: 503 })
        : block(start);
    const acquisition = meta();
    const { result } = renderHook(() => useFrames(acquisition, 3));
    await waitFor(() => expect(result.current.error?.action).toBe("retry"));
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.points?.[0]).toBe(3));
    expect(result.current.error).toBeNull();
  });

  test("a changed source in a prefetch asks to reopen and stops reading", async () => {
    respond = (start) =>
      start === 500
        ? Response.json(
            { detail: "changed", code: "source_changed" },
            {
              status: 409,
            },
          )
        : block(start);
    const acquisition = meta();
    const { result, rerender } = renderHook(
      ({ frame }) => useFrames(acquisition, frame),
      { initialProps: { frame: 0 } },
    );
    await waitFor(() => expect(result.current.error?.action).toBe("reopen"));
    expect(result.current.points).toBeUndefined();
    const before = requests.length;
    rerender({ frame: 1200 });
    expect(result.current.error?.action).toBe("reopen");
    expect(requests).toHaveLength(before);
  });

  test("a new acquisition drops the old cache", async () => {
    const first = meta();
    const { result, rerender } = renderHook(
      ({ acquisition }) => useFrames(acquisition, 0),
      { initialProps: { acquisition: first } },
    );
    await waitFor(() => expect(result.current.points?.[0]).toBe(0));
    rerender({ acquisition: meta() });
    expect(result.current.points).toBeUndefined();
    await waitFor(() => expect(result.current.points?.[0]).toBe(0));
    expect(requests.filter((start) => start === 0)).toHaveLength(2);
  });
});
