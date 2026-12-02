import {
  ChevronsLeft,
  ChevronsRight,
  Pause,
  Play,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { IconButton } from "./IconButton";
import { usePreferences } from "./Preferences";
import { tip } from "./Tooltip";
import { eventAt, eventKinds, sameEvent } from "./gaitEvents";
import type { Acquisition } from "./types";
import type { GaitEvents } from "./useGaitEvents";
import type { Playback } from "./usePlayback";

// Transport, speed, loop, event marking, time and frame readouts, event ticks
// and scrubber.
export function TimelinePanel({
  meta,
  playback,
  gait,
  sourceChanged,
  togglePlay,
  videoDriven,
}: {
  meta: Acquisition | null;
  playback: Playback;
  gait: GaitEvents;
  sourceChanged: boolean;
  togglePlay: () => void;
  /** Synchronized media owns the playable range, so trimming does not apply. */
  videoDriven: boolean;
}) {
  const { t } = usePreferences();
  const {
    frame,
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
    completeSpan,
    completeReady,
    completeFailed,
    seek,
  } = playback;
  const completeActive = completeOnly && !videoDriven;
  // Shown in place of the usual hint while complete-only playback is on.
  const completeNote = !completeActive
    ? null
    : completeFailed
      ? t("暂时无法读取标记点完整性，播放完整区间")
      : !completeReady
        ? t("正在查找标记点齐全的开头和结尾…")
        : !playbackRange
          ? t("观察区间内没有标记点基本齐全的帧")
          : t("自动截取：帧 {0}–{1}", [
              playbackRange[0] + (meta?.firstFrame || 0),
              playbackRange[1] + (meta?.firstFrame || 0),
            ]);
  const clock = meta ? frame / meta.pointRate : 0;
  const lastTime = meta ? (meta.frameCount - 1) / meta.pointRate : 0;
  return (
    <section className="timeline-panel" aria-label={t("播放时间轴")}>
      <div className="playback-controls">
        <div className="transport">
          <IconButton
            label={t("跳至区间开头")}
            keys="Home"
            onClick={() => {
              setPlaying(false);
              seek(roi[0]);
            }}
            disabled={!meta}
          >
            <ChevronsLeft size={16} />
          </IconButton>
          <IconButton
            label={t("上一帧")}
            note={t("按住 Shift 一次后退 10 帧")}
            keys="←"
            onClick={() => {
              setPlaying(false);
              seek(frame - 1);
            }}
            disabled={!meta}
          >
            <SkipBack size={15} />
          </IconButton>
          <button
            className="play-button"
            aria-label={playing ? t("暂停") : t("播放")}
            {...tip(playing ? t("暂停") : t("播放"), {
              keys: "Space",
              note: sourceChanged
                ? t("文件已变化，请先重新打开")
                : meta && !playbackRange
                  ? t("当前区间没有可播放的帧")
                  : undefined,
            })}
            disabled={!meta || sourceChanged || !playbackRange}
            onClick={togglePlay}
          >
            {playing ? (
              <Pause size={15} fill="currentColor" />
            ) : (
              <Play size={15} fill="currentColor" />
            )}
          </button>
          <IconButton
            label={t("下一帧")}
            note={t("按住 Shift 一次前进 10 帧")}
            keys="→"
            onClick={() => {
              setPlaying(false);
              seek(frame + 1);
            }}
            disabled={!meta}
          >
            <SkipForward size={15} />
          </IconButton>
          <IconButton
            label={t("跳至区间末尾")}
            keys="End"
            onClick={() => {
              setPlaying(false);
              seek(roi[1]);
            }}
            disabled={!meta}
          >
            <ChevronsRight size={16} />
          </IconButton>
          <select
            aria-label={t("播放速度")}
            {...tip(t("播放速度"), { note: t("1× 为采集时的真实速度") })}
            value={speed}
            onChange={(e) => setSpeed(+e.target.value)}
          >
            {[0.1, 0.25, 0.5, 1, 2].map((v) => (
              <option key={v} value={v}>
                {v}×
              </option>
            ))}
          </select>
          <button
            className={`text-toggle ${loop ? "active" : ""}`}
            onClick={() => setLoop((v) => !v)}
            aria-pressed={loop}
            {...tip(
              loop
                ? t("播到区间末尾后从头再播；点击关闭")
                : t("播到区间末尾后停止；点击开启循环"),
            )}
          >
            {t("循环播放")}
          </button>
          <button
            className={`text-toggle ${completeActive ? "active" : ""}`}
            onClick={() => setCompleteOnly((v) => !v)}
            aria-pressed={completeActive}
            disabled={!meta || videoDriven}
            {...tip(
              videoDriven
                ? t("媒体同步时由媒体决定播放区间")
                : t(
                    "去掉开头和结尾标记点不齐的帧，只播放中间部分；中间的帧全部保留",
                  ),
            )}
          >
            {t("自动截取")}
          </button>
        </div>
        <div className="event-marks" role="group" aria-label={t("标记事件")}>
          {eventKinds.map((kind) => {
            const marked =
              !!meta &&
              !!gait.manual?.some((e) =>
                sameEvent(e, eventAt(meta, kind, frame)),
              );
            return (
              <button
                key={kind.key}
                className={`text-toggle ${kind.context === "Left" ? "left" : ""} ${marked ? "active" : ""}`}
                aria-label={t("标记{0}", [t(kind.name)])}
                aria-pressed={marked}
                disabled={!gait.ready}
                {...tip(t("标记{0}", [t(kind.name)]), {
                  keys: kind.key,
                  note: marked
                    ? t("当前帧已标记；再按一次取消")
                    : t("标记在当前帧，保存到 C3D 旁的事件文件"),
                })}
                onClick={() => gait.toggle(kind, frame)}
              >
                {kind.short}
              </button>
            );
          })}
        </div>
        <div
          className="time-readout"
          {...tip(t("当前时间 / 总时长"), { note: t("以首帧为 0 秒") })}
        >
          <strong>
            {clock.toFixed(3)} <small>s</small>
          </strong>
          <span>/ {lastTime.toFixed(3)} s</span>
        </div>
        <div className="frame-readout">
          <span>{t("帧")}</span>
          <input
            aria-label={t("当前帧")}
            {...tip(t("当前帧"), {
              note: t("输入原始 C3D 帧号后跳转"),
            })}
            type="number"
            min={meta ? roi[0] + meta.firstFrame : 0}
            max={meta ? roi[1] + meta.firstFrame : 0}
            value={meta ? meta.firstFrame + frame : 0}
            onChange={(e) => {
              if (meta) {
                setPlaying(false);
                seek(+e.target.value - meta.firstFrame);
              }
            }}
          />
          <span>/ {meta?.lastFrame || "—"}</span>
        </div>
      </div>
      <div className="scrubber">
        <div className="event-ticks">
          {gait.events
            .filter((e) => e.time >= 0 && e.time <= lastTime)
            .map((e, i) => (
              <button
                key={i}
                className={`event-tick ${e.context === "Left" ? "left" : ""} ${e.source === "manual" ? "manual" : ""} ${/off/i.test(e.label) ? "off" : ""}`}
                style={{
                  left: `${(e.time / Math.max(0.001, lastTime)) * 100}%`,
                }}
                aria-label={t("{0} {1}，帧 {2}", [e.context, e.label, e.frame])}
                {...tip(t("{0} {1} · 帧 {2}", [e.context, e.label, e.frame]), {
                  note: t("点击跳到这一帧"),
                })}
                onClick={() => {
                  setPlaying(false);
                  if (meta) seek(e.frame - meta.firstFrame);
                }}
              />
            ))}
        </div>
        <input
          aria-label={t("时间轴")}
          type="range"
          min={0}
          max={meta?.frameCount ? meta.frameCount - 1 : 1}
          value={frame}
          onChange={(e) => {
            setPlaying(false);
            seek(+e.target.value);
          }}
          style={
            {
              "--progress": `${(frame / Math.max(1, (meta?.frameCount || 1) - 1)) * 100}%`,
            } as React.CSSProperties
          }
        />
        {meta && completeActive && completeSpan && (
          <div className="complete-span" aria-hidden="true">
            <span
              style={{
                left: `${(completeSpan[0] / Math.max(1, meta.frameCount - 1)) * 100}%`,
                width: `${(Math.max(1, completeSpan[1] - completeSpan[0]) / Math.max(1, meta.frameCount - 1)) * 100}%`,
              }}
            />
          </div>
        )}
        <div className="timeline-labels">
          <span>{meta?.firstFrame || 0}</span>
          <span className={completeNote ? "complete-note" : undefined}>
            {completeNote || t("相对时间 · 事件标记可点击")}
          </span>
          <span>{meta?.lastFrame || 0}</span>
        </div>
      </div>
    </section>
  );
}
