import { useMemo, useState, type RefObject } from "react";
import type { MediaAsset, MediaSetup } from "./mediaSession";
import { readImagePTS } from "./synchronization";
import { imageSamplePeriod, imageSampleTimes } from "./mediaAlignment";
import { errorMessage } from "./errors";

/**
 * Image-sequence timing: an FPS and frame base, or an imported PTS table, and
 * the sample times they give. Every change calls `onRetime`, since the
 * alignment no longer holds. `readVersion` drops a PTS read that finishes
 * after newer material was imported.
 */
export function useImageTiming({
  asset,
  initial,
  readVersion,
  onRetime,
  setError,
}: {
  asset: MediaAsset | null;
  initial?: Pick<MediaSetup, "fps" | "frameBase" | "pts"> | null;
  readVersion: RefObject<number>;
  onRetime: () => void;
  setError: (message: string) => void;
}) {
  const [fps, setFPS] = useState(initial?.fps ?? "");
  const [frameBase, setFrameBase] = useState(initial?.frameBase ?? "0");
  const [pts, setPTS] = useState<number[] | null>(initial?.pts ?? null);
  const imageTimes = useMemo(
    () => imageSampleTimes(asset, pts, fps, frameBase),
    [asset, pts, fps, frameBase],
  );
  const imagePeriod = useMemo(
    () => imageSamplePeriod(asset, pts, fps),
    [asset, pts, fps],
  );

  const changeFPS = (value: string) => {
    onRetime();
    setFPS(value);
  };
  const changeFrameBase = (value: string) => {
    onRetime();
    setFrameBase(value);
  };
  const clearPTS = () => {
    onRetime();
    setPTS(null);
  };
  const importPTS = async (file?: File) => {
    if (!file || asset?.kind !== "images") return;
    const version = readVersion.current;
    try {
      if (file.size > 20_000_000)
        throw new Error("时间表过大，请只保留当前录制。");
      const times = readImagePTS(
        await file.text(),
        asset.frames,
        Number(frameBase),
      );
      if (version !== readVersion.current) return;
      onRetime();
      setPTS(times);
      setError("");
    } catch (e) {
      if (version === readVersion.current) setError(errorMessage(e));
    }
  };
  /** Back to the defaults, for newly imported material. */
  const reset = () => {
    setPTS(null);
    setFrameBase("0");
    setFPS("");
  };

  return {
    fps,
    frameBase,
    pts,
    imageTimes,
    imagePeriod,
    changeFPS,
    changeFrameBase,
    clearPTS,
    importPTS,
    reset,
  };
}
