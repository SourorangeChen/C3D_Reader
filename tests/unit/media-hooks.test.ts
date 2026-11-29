// @vitest-environment jsdom
import { describe, expect, test, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { Acquisition } from "../../frontend/src/types";
import type { MediaAsset } from "../../frontend/src/mediaSession";
import { useImageTiming } from "../../frontend/src/useImageTiming";
import {
  useMediaSeek,
  type MediaSeekOptions,
} from "../../frontend/src/useMediaSeek";

const images: MediaAsset = {
  kind: "images",
  frames: [10, 11, 12, 14].map((frame) => ({
    frame,
    file: new File([], `img_${frame}.png`),
  })),
};

describe("useImageTiming", () => {
  const render = (asset: MediaAsset | null = images) => {
    const onRetime = vi.fn();
    const setError = vi.fn();
    const readVersion = { current: 0 };
    const hook = renderHook(() =>
      useImageTiming({ asset, readVersion, onRetime, setError }),
    );
    return { ...hook, onRetime, setError, readVersion };
  };

  test("FPS and frame base give the sample times; each change retimes", () => {
    const { result, onRetime } = render();
    expect(result.current.imageTimes).toEqual([]);
    act(() => result.current.changeFPS("10"));
    expect(result.current.imageTimes).toEqual([1, 1.1, 1.2, 1.4]);
    expect(result.current.imagePeriod).toBeCloseTo(0.1);
    act(() => result.current.changeFrameBase("10"));
    expect(result.current.imageTimes[0]).toBe(0);
    expect(onRetime).toHaveBeenCalledTimes(2);
    act(() => result.current.reset());
    expect(result.current.fps).toBe("");
    expect(result.current.frameBase).toBe("0");
  });

  test("an imported PTS table replaces FPS timing until cleared", async () => {
    const { result, onRetime, setError } = render();
    act(() => result.current.changeFPS("10"));
    const table = "frame,video_pts_s\n10,0\n11,0.05\n12,0.1\n14,0.3\n";
    await act(() => result.current.importPTS(new File([table], "pts.csv")));
    expect(result.current.imageTimes).toEqual([0, 0.05, 0.1, 0.3]);
    expect(result.current.imagePeriod).toBeCloseTo(0.1);
    expect(setError).toHaveBeenLastCalledWith("");
    act(() => result.current.clearPTS());
    expect(result.current.imageTimes).toEqual([1, 1.1, 1.2, 1.4]);
    expect(onRetime).toHaveBeenCalledTimes(3);
  });

  test("a bad table reports an error; a stale read is dropped", async () => {
    const { result, setError, readVersion, onRetime } = render();
    await act(() =>
      result.current.importPTS(new File(["a,b\n1,2\n"], "pts.csv")),
    );
    expect(setError).toHaveBeenCalledWith(
      expect.stringContaining("video_pts_s"),
    );
    const table = new File(["frame,video_pts_s\n10,0\n"], "pts.csv");
    const read = table.text.bind(table);
    table.text = async () => {
      readVersion.current++;
      return read();
    };
    await act(() => result.current.importPTS(table));
    expect(result.current.pts).toBeNull();
    expect(onRetime).not.toHaveBeenCalled();
  });
});

describe("useMediaSeek", () => {
  const meta = { pointRate: 100, firstFrame: 1 } as unknown as Acquisition;
  const imageTimes = [1, 1.1, 1.2, 1.4];
  const render = (overrides: Partial<MediaSeekOptions> = {}) => {
    const calls = {
      onFrame: vi.fn(),
      setError: vi.fn(),
      setPreviewIndex: vi.fn(),
      stopPlayback: vi.fn(),
    };
    const hook = renderHook(
      (props: Partial<MediaSeekOptions>) =>
        useMediaSeek({
          meta,
          asset: images,
          video: { current: null },
          timing: { times: [], frame: 0 },
          imageTimes,
          frame: 0,
          playing: false,
          blocked: false,
          roi: [0, 99],
          ready: true,
          synced: true,
          range: [0, 99],
          firstTime: 1,
          lastTime: 1.5,
          offset: 1,
          origin: 0,
          nearest: 0,
          previewIndex: 0,
          setPreviewTime: vi.fn(),
          ...calls,
          ...overrides,
          ...props,
        }),
      { initialProps: {} },
    );
    return { ...hook, ...calls };
  };

  test("seeking a media frame moves the C3D frame and holds the image", () => {
    const { result, rerender, onFrame, stopPlayback } = render();
    act(() => result.current.seekMediaFrame(12));
    expect(stopPlayback).toHaveBeenCalled();
    expect(onFrame).toHaveBeenCalledWith(20);
    rerender({ frame: 20 });
    expect(result.current.active).toMatchObject({ frame: 20, imageIndex: 2 });
    expect(result.current.imageIndex).toBe(2);
    rerender({ frame: 21 });
    expect(result.current.active).toBeNull();
    expect(result.current.imageIndex).toBe(0);
  });

  test("stepping skips to the next numbered image", () => {
    const synced = render({ nearest: 2 });
    act(() => synced.result.current.stepMedia(1));
    expect(synced.onFrame).toHaveBeenCalledWith(40);
    // Unsynchronized, stepping only moves the preview.
    const preview = render({ synced: false, previewIndex: 0 });
    act(() => preview.result.current.stepMedia(1));
    expect(preview.setPreviewIndex).toHaveBeenCalledWith(1);
    expect(preview.onFrame).not.toHaveBeenCalled();
  });

  test("missing frames, times outside the media and blocked panels do nothing", () => {
    const { result, onFrame, setError } = render();
    act(() => result.current.seekMediaFrame(13));
    expect(setError).toHaveBeenLastCalledWith("此帧号没有对应图片。");
    act(() => result.current.seekMedia(3));
    expect(setError).toHaveBeenLastCalledWith("视频时间超出素材范围。");
    expect(onFrame).not.toHaveBeenCalled();
    const blocked = render({ blocked: true });
    act(() => blocked.result.current.seekVicon(50));
    act(() => blocked.result.current.seekMediaFrame(12));
    expect(blocked.onFrame).not.toHaveBeenCalled();
  });

  test("seeking the C3D frame clamps to the observation range", async () => {
    const { result, onFrame } = render({ roi: [10, 30] });
    act(() => result.current.seekVicon(500));
    await waitFor(() => expect(onFrame).toHaveBeenCalledWith(30));
  });
});
