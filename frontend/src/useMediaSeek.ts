import { useEffect, useState, type RefObject } from "react";
import type { Acquisition } from "./types";
import type { MediaAsset } from "./mediaSession";
import { nearestSample } from "./synchronization";
import { clampViconFrame, mediaSeekTarget } from "./mediaAlignment";

type PausedSeek = { frame: number; time: number; imageIndex?: number };

export type MediaSeekOptions = {
  meta: Acquisition;
  asset: MediaAsset | null;
  video: RefObject<HTMLVideoElement | null>;
  /** Decoded video frame times and the frame on screen. */
  timing: { times: number[]; frame: number };
  imageTimes: number[];
  frame: number;
  playing: boolean;
  blocked: boolean;
  roi: [number, number];
  ready: boolean;
  synced: boolean;
  range: [number, number] | null;
  firstTime: number;
  lastTime: number;
  offset: number;
  origin: number;
  /** Image nearest the synchronized C3D time. */
  nearest: number;
  previewIndex: number;
  setPreviewIndex: (index: number) => void;
  setPreviewTime: (time: number) => void;
  setError: (message: string) => void;
  stopPlayback: () => void;
  onFrame: (frame: number) => void;
};

/**
 * Seeking from the comparison toolbar, by C3D frame, media time or media
 * frame. While paused on a seek, the media stays at the exact time asked for
 * instead of the time the rounded C3D frame maps back to.
 */
export function useMediaSeek(options: MediaSeekOptions) {
  const {
    meta,
    asset,
    video,
    timing,
    imageTimes,
    frame,
    playing,
    blocked,
    synced,
    origin,
  } = options;
  const [seek, setSeek] = useState<PausedSeek | null>(null);
  const active = !playing && seek?.frame === frame ? seek : null;
  useEffect(() => {
    if (playing || seek?.frame !== frame) setSeek(null);
  }, [playing, frame]);
  const imageIndex = synced
    ? (active?.imageIndex ?? options.nearest)
    : options.previewIndex;

  const seekVicon = (rawFrame: number) => {
    if (blocked) return;
    options.stopPlayback();
    setSeek(null);
    options.onFrame(clampViconFrame(rawFrame, meta.firstFrame, options.roi));
  };
  const seekMedia = (time: number, index?: number) => {
    if (!options.ready || blocked || !Number.isFinite(time)) return;
    const target = mediaSeekTarget(time, {
      firstTime: options.firstTime,
      lastTime: options.lastTime,
      offset: options.offset,
      rate: meta.pointRate,
      synced,
      range: options.range,
    });
    if ("error" in target) {
      options.setError(target.error);
      return;
    }
    options.stopPlayback();
    if (synced) {
      setSeek({ frame: target.frame, time: time - origin, imageIndex: index });
      options.onFrame(target.frame);
    }
    if (asset?.kind === "video" && video.current) {
      video.current.currentTime = time - origin;
      options.setPreviewTime(time - origin);
    } else {
      options.setPreviewIndex(index ?? nearestSample(imageTimes, time));
    }
    options.setError("");
  };
  const seekMediaFrame = (rawFrame: number) => {
    if (!Number.isSafeInteger(rawFrame)) return;
    if (asset?.kind === "video") {
      if (rawFrame < 0 || rawFrame >= timing.times.length) return;
      seekMedia(timing.times[rawFrame] + origin + 0.000001);
    } else if (asset?.kind === "images") {
      const index = asset.frames.findIndex((item) => item.frame === rawFrame);
      if (index < 0) {
        options.setError("此帧号没有对应图片。");
        return;
      }
      seekMedia(imageTimes[index], index);
    }
  };
  const stepMedia = (direction: number) => {
    if (asset?.kind === "video") seekMediaFrame(timing.frame + direction);
    else if (asset?.kind === "images") {
      const next = asset.frames[imageIndex + direction];
      if (next) seekMediaFrame(next.frame);
    }
  };

  return {
    /** The paused seek still in effect, if any. */
    active,
    clear: () => setSeek(null),
    imageIndex,
    seekVicon,
    seekMedia,
    seekMediaFrame,
    stepMedia,
  };
}
