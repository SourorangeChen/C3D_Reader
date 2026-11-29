import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, responseError } from "./types";
import type { Acquisition } from "./types";

const BLOCK = 500;
/** Blocks fetched ahead of the current one, so playback never waits. */
const AHEAD = 2;
type FrameFailure = {
  acquisition: Acquisition;
  block: number;
  message: string;
  action: "retry" | "reopen";
};

/**
 * Point coordinates for the current frame, read from the server in blocks.
 * Requests belong to the acquisition rather than to the block that started
 * them, so crossing a block boundary keeps the prefetch already in flight.
 */
export function useFrames(meta: Acquisition | null, frame: number) {
  const cache = useRef(new Map<number, Float32Array>());
  const pending = useRef(new Map<number, Promise<void>>());
  const controller = useRef(new AbortController());
  const [revision, setRevision] = useState(0);
  const [failure, setFailure] = useState<FrameFailure | null>(null);
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((v) => v + 1), []);
  const identity = useRef<Acquisition | null>(null);
  const invalidated = useRef<Acquisition | null>(null);
  const block = Math.floor(frame / BLOCK) * BLOCK;
  const current = useRef(block);
  current.current = block;
  if (identity.current !== meta) {
    controller.current.abort();
    controller.current = new AbortController();
    cache.current = new Map();
    pending.current = new Map();
    identity.current = meta;
    invalidated.current = null;
  }
  // Abort what is in flight on unmount (and StrictMode's simulated one).
  useEffect(() => {
    const active = controller.current;
    return () => {
      active.abort();
      if (controller.current === active) {
        controller.current = new AbortController();
        pending.current = new Map();
      }
    };
  }, [meta]);

  useEffect(() => {
    if (!meta || invalidated.current === meta) return;
    let stale = false;
    setFailure(null);
    const load = (start: number): Promise<void> => {
      if (start >= meta.frameCount || cache.current.has(start))
        return Promise.resolve();
      const existing = pending.current.get(start);
      if (existing) return existing;
      const requests = pending.current;
      const { signal } = controller.current;
      const request = (async () => {
        const response = await fetch(
          `/api/files/${meta.id}/frames?start=${start}&count=${BLOCK}`,
          { signal },
        );
        if (!response.ok)
          throw await responseError(response, "暂时无法读取帧数据，请重试。");
        const bytes = await response.arrayBuffer();
        if (signal.aborted || identity.current !== meta) return;
        if (invalidated.current === meta) return;
        cache.current.set(start, new Float32Array(bytes));
        for (const key of cache.current.keys()) {
          const distance = key - current.current;
          if (distance < -BLOCK * 2 || distance > BLOCK * AHEAD)
            cache.current.delete(key);
        }
        setRevision((v) => v + 1);
      })().finally(() => {
        if (requests.get(start) === request) requests.delete(start);
      });
      requests.set(start, request);
      return request;
    };
    const report = (e: unknown) => {
      if (controller.current.signal.aborted || identity.current !== meta)
        return;
      if (e instanceof DOMException && e.name === "AbortError") return;
      const changed = e instanceof ApiError && e.status === 409;
      if (changed) {
        // The next request could read a new file revision. Require fresh
        // metadata before fetching again, even when seeking to another block.
        invalidated.current = meta;
        cache.current.clear();
        controller.current.abort();
      } else if (stale) return;
      setFailure({
        acquisition: meta,
        block,
        message:
          e instanceof ApiError ? e.message : "暂时无法读取帧数据，请重试。",
        action: changed ? "reopen" : "retry",
      });
    };
    void load(block)
      .then(() => {
        // A failed prefetch is retried once playback reaches it; only a
        // changed source needs reporting now.
        for (let i = 1; i <= AHEAD; i++)
          load(block + i * BLOCK).catch((e) => {
            if (e instanceof ApiError && e.status === 409) report(e);
          });
      })
      .catch(report);
    return () => {
      stale = true;
    };
  }, [meta, block, attempt]);
  void revision;
  const buffer = cache.current.get(block);
  const offset = (frame - block) * (meta?.points.length || 0) * 3;
  return {
    points: buffer?.subarray(offset, offset + (meta?.points.length || 0) * 3),
    error:
      failure?.acquisition === meta &&
      (failure.action === "reopen" || failure.block === block)
        ? failure
        : null,
    retry,
  };
}
