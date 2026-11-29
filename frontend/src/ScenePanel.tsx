import { Suspense, lazy, useEffect, type ReactNode } from "react";
import { Box, PanelRight } from "lucide-react";
import { usePreferences } from "./Preferences";
import { IconButton } from "./IconButton";
import { tip } from "./Tooltip";
import type { Acquisition } from "./types";
import type { useSceneOptions } from "./useSceneOptions";

// three.js is most of the bundle, so the viewer loads in its own chunk. It
// starts loading as soon as the panel mounts, before any file is opened.
const loadViewer = () => import("./Viewer");
const Viewer = lazy(() =>
  loadViewer().then((module) => ({ default: module.Viewer })),
);

/** 3D view with its toolbar and legend; `media` is the docked video panel. */
export function ScenePanel({
  meta,
  frame,
  points,
  selected,
  scene,
  sourceChanged,
  showMedia,
  showInspector,
  onPick,
  onToggleInspector,
  media,
}: {
  meta: Acquisition | null;
  frame: number;
  points?: Float32Array;
  /** Selected marker, highlighted in the scene. */
  selected: number | null;
  scene: ReturnType<typeof useSceneOptions>;
  sourceChanged: boolean;
  showMedia: boolean;
  showInspector: boolean;
  onPick: (id: number) => void;
  onToggleInspector: () => void;
  media: ReactNode;
}) {
  const { t } = usePreferences();
  useEffect(() => {
    void loadViewer();
  }, []);
  const { segments, setSegments, trails, setTrails, labels, setLabels } = scene;
  return (
    <section
      className={`scene-panel ${showMedia ? "with-media" : ""}`}
      aria-label={t("三维视图")}
    >
      <div className="scene-toolbar">
        <div className="toolbar-group">
          <Box size={14} />
          <select
            aria-label={t("视角")}
            {...tip(t("视角"), {
              note: t("选择观察方向；“重置视角”会回到所选方向"),
            })}
            value={scene.view}
            onChange={(e) => scene.setView(e.target.value)}
          >
            <option value="perspective">{t("透视视图")}</option>
            <option value="front">{t("正面视图")}</option>
            <option value="side">{t("侧面视图")}</option>
            <option value="top">{t("俯视视图")}</option>
          </select>
        </div>
        <div className="toolbar-toggles">
          <button
            className={segments ? "active" : ""}
            aria-pressed={segments}
            onClick={() => setSegments((v) => !v)}
            {...tip(t("按标记点名称推断的肢体连线"))}
          >
            {t("连线")}
          </button>
          <button
            className={trails ? "active" : ""}
            aria-pressed={trails}
            onClick={() => setTrails((v) => !v)}
            {...tip(t("选中标记点最近 1.5 秒走过的轨迹"))}
          >
            {t("轨迹")}
          </button>
          <button
            className={labels ? "active" : ""}
            aria-pressed={labels}
            onClick={() => setLabels((v) => !v)}
            {...tip(t("在三维视图里显示标记点名称"))}
          >
            {t("标签")}
          </button>
          <select
            aria-label={t("向上轴")}
            {...tip(t("向上轴"), {
              note: t("人物倒下或躺平时，换成另一根轴"),
            })}
            value={scene.up}
            onChange={(e) => scene.setUp(e.target.value as "Z" | "Y")}
          >
            <option value="Z">Z ↑</option>
            <option value="Y">Y ↑</option>
          </select>
          <IconButton
            label={showInspector ? t("隐藏检查器") : t("显示检查器")}
            note={t("右侧的信息、事件与参数面板")}
            active={showInspector}
            onClick={onToggleInspector}
          >
            <PanelRight size={14} />
          </IconButton>
        </div>
      </div>
      <div className={`scene-content ${showMedia && meta ? "has-media" : ""}`}>
        {meta ? (
          <Suspense
            fallback={
              <div className="viewer-placeholder">{t("正在加载 3D 视图…")}</div>
            }
          >
            <Viewer
              meta={meta}
              frame={frame}
              points={points}
              selected={selected}
              hidden={scene.hidden}
              segments={segments}
              trails={trails && !sourceChanged}
              labels={labels}
              view={scene.view}
              up={scene.up}
              onSelect={onPick}
            />
          </Suspense>
        ) : (
          <div className="viewer-placeholder">
            {t("选择一个 C3D 文件开始查看")}
          </div>
        )}
        {media}
      </div>
      <div className="scene-legend">
        <span>
          <i className="dot left" />
          {t("左侧标记点")}
        </span>
        <span>
          <i className="dot right" />
          {t("右侧 / 其他")}
        </span>
        <span className="scene-footnote">
          {meta?.plates.length
            ? t("{0} 块力台轮廓 · ", [meta.plates.length])
            : ""}
          {t("连线为标签推断")}
        </span>
      </div>
    </section>
  );
}
