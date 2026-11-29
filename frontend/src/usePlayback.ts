import { useCallback, useEffect, useMemo, useState } from "react";
import type { MediaClock } from "./synchronization";
import { api, type Acquisition } from "./types";
import {
  clampFrame,
  completeMarkerIds,
  intersectRange,
  observationRange,
  playbackFrame,
  type FrameRange,
} from "./workbench";

type Span = { meta: Acquisition; range: FrameRange | null };

// First and last frame where most markers are present, fetched once per
// acquisition the first time complete-only playback is turned on.
function useCompleteSpan(meta: Acquisition | null, enabled: boolean) {
  const [loaded, setLoaded] = useState<Span | null>(null);
  const [failed, setFailed] = useState<Acquisition | null>(null);
  const ready = !!meta && loaded?.meta === meta;
  useEffect(() => {
    if (!meta || !enabled || ready) return;
    let stale = false;
    const ids = completeMarkerIds(meta.points).join(",");
    api<{ range: FrameRange | null }>(
      `/api/files/${meta.id}/complete?ids=${ids}`,
    )
      .then(({ range }) => !stale && setLoaded({ meta, range }))
      .catch(() => !stale && setFailed(meta));
    return () => {
      stale = true;
    };
  }, [meta, enabled, ready]);
  return {
    span: ready ? loaded.range : null,
    ready,
    failed: !!meta && failed === meta,
  };
}

// Current frame, observation range and playback settings. Synchronized media
// replaces the observation range with its own coverage while it drives time.
export function usePlayback(meta: Acquisition | null, mediaClock: MediaClock) {
  const [frame, setFrame] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [loop, setLoop] = useState(true);
  const [roi, setRoi] = useState<FrameRange>([0, 0]);
  const [completeOnly, setCompleteOnly] = useState(false);
  const complete = useCompleteSpan(meta, completeOnly);
  // Complete-only playback trims the observation range to the span where most
  // markers are present; every frame inside it still plays.
  const completeActive = completeOnly && !mediaClock.mode;
  // While the span loads nothing plays; if it cannot be read, the whole
  // range does.
  const trimmed = useMemo(
    () =>
      !completeActive || complete.failed
        ? roi
        : complete.ready
          ? complete.span && intersectRange(roi, complete.span)
          : null,
    [completeActive, complete.failed, complete.ready, complete.span, roi],
  );
  const playbackRange = mediaClock.mode ? mediaClock.range : trimmed;
  // Turning complete-only playback on moves the frame into the span.
  useEffect(() => {
    if (completeActive && trimmed) setFrame((f) => clampFrame(f, trimmed));
  }, [completeActive, trimmed]);

  const reset = useCallback((frameCount: number) => {
    setPlaying(false);
    setFrame(0);
    setRoi([0, frameCount - 1]);
  }, []);
  const seek = useCallback(
    (index: number) => {
      if (!meta) return;
      setPlaying(false);
      setFrame(clampFrame(index, roi));
    },
    [meta, roi],
  );
  const advanceMediaFrame = useCallback(
    (index: number) => {
      if (meta && Number.isFinite(index))
        setFrame(clampFrame(index, [0, meta.frameCount - 1]));
    },
    [meta],
  );
  const updateRoi = (a: number, b: number) => {
    const range = meta && observationRange(a, b, meta.frameCount);
    if (!range) return;
    setRoi(range);
    setFrame((f) => clampFrame(f, range));
    setPlaying(false);
  };
  // Starting from outside the playable range rewinds to its start.
  const toggle = useCallback(() => {
    if (!meta || !playbackRange) return;
    if (frame < playbackRange[0] || frame >= playbackRange[1])
      setFrame(playbackRange[0]);
    setPlaying((p) => !p);
  }, [meta, frame, playbackRange]);

  return {
    frame,
    setFrame,
    playing,
    setPlaying,
    speed,
    setSpeed,
    loop,
    setLoop,
    roi,
    playbackRange,
    completeOnly,
    setCompleteOnly,
    completeSpan: complete.span,
    completeReady: complete.ready,
    completeFailed: complete.failed,
    reset,
    seek,
    advanceMediaFrame,
    updateRoi,
    toggle,
  };
}
export type Playback = ReturnType<typeof usePlayback>;

// Advances the frame in recording time while playing. Video synchronization
// drives the frame from the media clock instead.
export function usePlaybackClock(
  playback: Playback,
  meta: Acquisition | null,
  framesReady: boolean,
  mediaMode: MediaClock["mode"],
) {
  const { playing, speed, loop, playbackRange, frame, setFrame, setPlaying } =
    playback;
  useEffect(() => {
    if (
      !playing ||
      !meta ||
      !framesReady ||
      !playbackRange ||
      mediaMode === "video"
    )
      return;
    let handle = 0;
    const start = performance.now(),
      initial = frame;
    const tick = (now: number) => {
      const next = playbackFrame(
        initial,
        now - start,
        meta.pointRate,
        speed,
        playbackRange,
        loop,
      );
      setFrame(next.frame);
      if (next.stopped) {
        setPlaying(false);
        return;
      }
      handle = requestAnimationFrame(tick);
    };
    handle = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(handle);
    // Restart the clock only on a chunk boundary or playback change.
  }, [
    playing,
    meta,
    speed,
    loop,
    playbackRange,
    mediaMode,
    Math.floor(frame / 500),
    framesReady,
  ]);
}
