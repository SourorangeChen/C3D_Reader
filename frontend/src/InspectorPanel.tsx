import { ChevronRight, Download, Settings2, Undo2, X } from "lucide-react";
import { usePreferences } from "./Preferences";
import { tip } from "./Tooltip";
import type { Acquisition, ParameterGroup, Selection } from "./types";
import type { Playback } from "./usePlayback";
import type { GaitEvents } from "./useGaitEvents";
import { selectedChannel } from "./workbench";

const kindName: Record<string, string> = {
  marker: "标记点",
  angle: "关节角度",
  force: "力",
  moment: "力矩",
  power: "功率",
  scalar: "标量",
};

// Right inspector: selected channel and coordinates, observation range,
// acquisition summary, events and raw C3D parameters.
export function InspectorPanel({
  meta,
  playback,
  gait,
  points,
  selection,
  inspector,
  setInspector,
  onClose,
  params,
}: {
  meta: Acquisition | null;
  playback: Playback;
  gait: GaitEvents;
  points: Float32Array | undefined;
  selection: Selection;
  inspector: string;
  setInspector: (tab: string) => void;
  onClose: () => void;
  params: ParameterGroup[] | null;
}) {
  const { t } = usePreferences();
  const { frame, setPlaying, roi, seek, updateRoi } = playback;
  const {
    point: currentPoint,
    label: selectedLabel,
    unit: selectedUnit,
  } = selectedChannel(meta, selection);
  return (
    <>
      <div
        className="tabs inspector-tabs"
        role="tablist"
        aria-label={t("检查器")}
      >
        {[
          ["info", t("信息"), t("选中通道、观察区间与采集摘要")],
          [
            "events",
            t("事件"),
            t("文件记录和手动标记的事件，点击可跳到对应帧"),
          ],
          ["parameters", t("参数"), t("文件里的原始参数组")],
        ].map(([id, label, hint]) => (
          <button
            key={id}
            role="tab"
            aria-selected={inspector === id}
            className={inspector === id ? "active" : ""}
            {...tip(hint)}
            onClick={() => setInspector(id)}
          >
            {label}
          </button>
        ))}
        <button
          className="close-inspector"
          aria-label={t("隐藏检查器")}
          {...tip(t("隐藏检查器"))}
          onClick={onClose}
        >
          <X size={13} />
        </button>
      </div>
      {inspector === "info" && (
        <div className="inspector-content">
          <div className="section-label">{t("选中通道")}</div>
          <div className="selected-channel">
            <span className="point-symbol">
              {selection.kind === "point" ? "●" : "∿"}
            </span>
            <h2>{selectedLabel || "—"}</h2>
          </div>
          <dl className="key-values">
            <div>
              <dt>{t("类型")}</dt>
              <dd>
                {selection.kind === "analog"
                  ? t("模拟信号")
                  : t(kindName[currentPoint?.kind || ""] || "—")}
              </dd>
            </div>
            <div>
              <dt>{t("单位")}</dt>
              <dd>{selectedUnit || "—"}</dd>
            </div>
            <div>
              <dt>{t("采样率")}</dt>
              <dd>
                {selection.kind === "point"
                  ? meta?.pointRate
                  : meta?.analogRate}{" "}
                Hz
              </dd>
            </div>
          </dl>
          {currentPoint && (
            <div className="coordinate-values">
              {["X", "Y", "Z"].map((a, i) => {
                const value = points?.[selection.id * 3 + i];
                return (
                  <div key={a}>
                    <span>{a}</span>
                    <strong>
                      {value != null && Number.isFinite(value)
                        ? value.toFixed(2)
                        : "—"}
                    </strong>
                    <small>{selectedUnit}</small>
                  </div>
                );
              })}
              <p>
                {points && Number.isFinite(points[selection.id * 3])
                  ? t("当前帧有效")
                  : t("当前帧缺失")}{" "}
                {t("· 帧")}
                {meta ? frame + meta.firstFrame : "—"}
              </p>
            </div>
          )}
          <div className="inspector-section">
            <div
              className="section-label"
              {...tip(t("观察区间"), {
                note: t("播放、曲线和按区间导出都只用这段帧"),
              })}
            >
              <Settings2 size={13} />
              {t("观察区间")}
            </div>
            <div className="roi-inputs">
              <label>
                {t("起始帧")}
                <input
                  type="number"
                  aria-label={t("区间起始帧")}
                  min={meta?.firstFrame}
                  max={meta?.lastFrame}
                  value={meta ? roi[0] + meta.firstFrame : 0}
                  onChange={(e) =>
                    meta && updateRoi(+e.target.value - meta.firstFrame, roi[1])
                  }
                />
              </label>
              <label>
                {t("结束帧")}
                <input
                  type="number"
                  aria-label={t("区间结束帧")}
                  min={meta?.firstFrame}
                  max={meta?.lastFrame}
                  value={meta ? roi[1] + meta.firstFrame : 0}
                  onChange={(e) =>
                    meta && updateRoi(roi[0], +e.target.value - meta.firstFrame)
                  }
                />
              </label>
            </div>
            <div className="roi-actions">
              <button
                disabled={!meta}
                onClick={() => updateRoi(frame, roi[1])}
                {...tip(t("把当前帧设为观察区间的起点"))}
              >
                {t("设为起点")}
              </button>
              <button
                disabled={!meta}
                onClick={() => updateRoi(roi[0], frame)}
                {...tip(t("把当前帧设为观察区间的终点"))}
              >
                {t("设为终点")}
              </button>
            </div>
            <button
              className="text-button reset-roi"
              disabled={
                !meta || (roi[0] === 0 && roi[1] === meta.frameCount - 1)
              }
              onClick={() => meta && updateRoi(0, meta.frameCount - 1)}
              {...tip(t("观察区间恢复为第一帧到最后一帧"))}
            >
              {t("恢复完整区间")}
            </button>
          </div>
          <div className="inspector-section">
            <div className="section-label">{t("采集摘要")}</div>
            <dl className="key-values">
              <div>
                <dt>{t("标记点 / 模型")}</dt>
                <dd>{meta?.points.length ?? "—"}</dd>
              </div>
              <div>
                <dt>{t("模拟通道")}</dt>
                <dd>{meta?.analogs.length ?? "—"}</dd>
              </div>
              <div>
                <dt>{t("事件")}</dt>
                <dd>{meta ? gait.events.length : "—"}</dd>
              </div>
              <div>
                <dt>{t("力台")}</dt>
                <dd>{meta?.plates.length ?? "—"}</dd>
              </div>
              <div>
                <dt>{t("坐标单位")}</dt>
                <dd>{meta?.pointUnit || "—"}</dd>
              </div>
              <div>
                <dt>{t("存储格式")}</dt>
                <dd>{meta?.storage || "—"}</dd>
              </div>
            </dl>
          </div>
          <p className="info-note">
            {t(
              "时间以首帧为 0 秒。帧号保留原始 C3D 编号。模型输出按文件声明的物理单位显示。",
            )}
          </p>
        </div>
      )}
      {inspector === "events" && (
        <div className="inspector-content">
          <div className="section-label">
            {t("采集事件")}
            <span>{meta ? gait.events.length : 0}</span>
          </div>
          <div className="event-actions">
            <button
              disabled={!gait.canUndo}
              {...tip(t("撤销上一次标记或删除"), { keys: "⌘Z" })}
              onClick={gait.undo}
            >
              <Undo2 size={13} />
              {t("撤销")}
            </button>
            {meta && gait.ready && gait.events.length ? (
              <a
                href={`/api/files/${meta.id}/annotations/export`}
                download
                {...tip(t("导出事件 CSV"), {
                  note: t("文件事件和手动标记各占一行：侧别、类型、帧号、时间"),
                })}
              >
                <Download size={13} />
                {t("导出 CSV")}
              </a>
            ) : (
              <button disabled>
                <Download size={13} />
                {t("导出 CSV")}
              </button>
            )}
          </div>
          <div className="event-list">
            {gait.events.map((e) => (
              <div
                key={`${e.source || "file"}-${e.frame}-${e.context}-${e.label}`}
                className={`event-item ${meta && Math.abs(e.frame - (meta.firstFrame + frame)) < 2 ? "current" : ""}`}
              >
                <button
                  className="event-row"
                  {...tip(t("点击跳到这一帧"))}
                  onClick={() => {
                    setPlaying(false);
                    if (meta) seek(e.frame - meta.firstFrame);
                  }}
                >
                  <span
                    className={`event-side ${e.context === "Left" ? "left" : ""}`}
                  >
                    {e.context === "Left"
                      ? "L"
                      : e.context === "Right"
                        ? "R"
                        : "·"}
                  </span>
                  <div>
                    <strong>{e.label}</strong>
                    <span>
                      {e.source === "manual"
                        ? t("手动")
                        : e.context || t("通用")}
                      {t("· 帧")}
                      {e.frame}
                    </span>
                  </div>
                  <small>{e.time.toFixed(3)} s</small>
                </button>
                {e.source === "manual" && (
                  <button
                    className="event-remove"
                    aria-label={t("删除手动标记：{0} {1}，帧 {2}", [
                      e.context,
                      e.label,
                      e.frame,
                    ])}
                    {...tip(t("删除这个手动标记"))}
                    onClick={() => gait.remove(e)}
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            ))}
          </div>
          {meta && !gait.events.length && (
            <p className="empty-copy">{t("这个文件没有记录事件。")}</p>
          )}
          {meta && (
            <p className="info-note">
              {t(
                "按 1–4 在当前帧标记左 / 右 heel strike 和左 / 右 toe off，再按一次取消。标记保存在 C3D 旁的 {0}，原文件不改动。",
                [gait.file || ".events.json"],
              )}
            </p>
          )}
        </div>
      )}
      {inspector === "parameters" && (
        <div className="inspector-content parameters">
          <div className="section-label">{t("原始 C3D 参数")}</div>
          {params ? (
            params.map((g) => (
              <details key={g.name}>
                <summary>
                  <ChevronRight size={12} />
                  {g.name}
                  <span>{g.parameters.length}</span>
                </summary>
                {g.parameters.map((p) => (
                  <div className="parameter" key={p.name}>
                    <strong>{p.name}</strong>
                    <small>
                      {p.dimensions.length
                        ? `[${p.dimensions.join(" × ")}]`
                        : "scalar"}
                    </small>
                    <pre>
                      {typeof p.value === "string"
                        ? p.value
                        : JSON.stringify(p.value, null, 1)}
                    </pre>
                    {p.description && <p>{p.description}</p>}
                  </div>
                ))}
              </details>
            ))
          ) : (
            <p className="empty-copy">{t("正在读取参数…")}</p>
          )}
        </div>
      )}
    </>
  );
}
