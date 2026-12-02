import { usePreferences } from "./Preferences";
import { defaultLayout } from "./Preferences";
import { PanelDivider } from "./PanelDivider";
import { TooltipLayer } from "./Tooltip";
import { AppHeader } from "./AppHeader";
import { WorkspaceRail } from "./WorkspaceRail";
import { FilePanel } from "./FilePanel";
import { ChannelPanel } from "./ChannelPanel";
import { TimelinePanel } from "./TimelinePanel";
import { InspectorPanel } from "./InspectorPanel";
import { StatusBar } from "./StatusBar";
import { AppDialogs, type AppModal } from "./AppDialogs";
import { ErrorBanner, TrialHeader } from "./TrialHeader";
import { FileDropOverlay, useFileDrop } from "./FileDrop";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { subscribeTraining } from "./trainingSession";
import { EMPTY_CLOCK } from "./synchronization";
import type { MediaClock } from "./synchronization";
import {
  acquisitionKey,
  createMediaSession,
  disposeMediaSession,
} from "./mediaSession";
import { Info } from "lucide-react";
import { ScenePanel } from "./ScenePanel";
import { SignalPanel } from "./SignalPanel";
import { useFrames } from "./useFrames";
import { desktop } from "./desktop";
import type { Acquisition, Selection } from "./types";
import { errorMessage } from "./errors";
import { defaultSelection, droppedFiles, selectedChannel } from "./workbench";
import { usePlayback, usePlaybackClock } from "./usePlayback";
import { useSceneOptions } from "./useSceneOptions";
import { useParameters, useSeries } from "./useAcquisitionData";
import {
  useDialogFocus,
  useEventShortcuts,
  usePlaybackShortcuts,
} from "./useShortcuts";
import { useGaitEvents } from "./useGaitEvents";
import { useSidePanels } from "./useSidePanels";
import { useLibrary } from "./useLibrary";

const MediaPanel = lazy(() =>
  import("./MediaPanel").then((module) => ({ default: module.MediaPanel })),
);

export default function App() {
  const {
    preferences,
    resolvedTheme,
    update: updatePreferences,
    t,
  } = usePreferences();
  const [meta, setMeta] = useState<Acquisition | null>(null);
  const [selection, setSelection] = useState<Selection>({
    kind: "point",
    id: 0,
  });
  const [showMedia, setShowMedia] = useState(false);
  const [mediaExpanded, setMediaExpanded] = useState(false);
  const [mediaSession] = useState(createMediaSession);
  const training = useSyncExternalStore(
    (listener) => subscribeTraining(mediaSession, listener),
    () => mediaSession.training,
  );
  useEffect(() => () => disposeMediaSession(mediaSession), [mediaSession]);
  const [comparisonHost, setComparisonHost] = useState<HTMLDivElement | null>(
    null,
  );
  const [incomingMedia, setIncomingMedia] = useState<File[] | null>(null);
  const [mediaClock, setMediaClock] = useState<MediaClock>(EMPTY_CLOCK);
  const consumeMedia = useCallback(() => setIncomingMedia(null), []);
  const playback = usePlayback(meta, mediaClock);
  const {
    frame,
    playing,
    setPlaying,
    speed,
    loop,
    roi,
    seek,
    advanceMediaFrame,
  } = playback;
  const pause = useCallback(() => setPlaying(false), [setPlaying]);
  const scene = useSceneOptions();
  const {
    hidden,
    segments,
    setSegments,
    trails,
    setTrails,
    labels,
    setLabels,
    showVirtual: virtual,
    view,
    setView,
    up,
    setUp,
    toggleHidden,
  } = scene;
  const [tab, setTab] = useState("marker");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<AppModal | null>(null);
  const closeModal = useCallback(() => setModal(null), []);
  const dialogRef = useRef<HTMLDivElement>(null);
  const {
    showLibrary,
    showInspector,
    inspector,
    hideInspector,
    setInspector,
    togglePanel,
    toggleLibrary,
    toggleInspector,
    collapseLibraryIfNarrow,
  } = useSidePanels();
  const { reset: resetPlayback } = playback;
  const { reset: resetScene } = scene;
  const applyAcquisition = useCallback(
    (data: Acquisition) => {
      resetPlayback(data.frameCount);
      setMediaClock(EMPTY_CLOCK);
      setIncomingMedia(null);
      setMeta(data);
      setSearch("");
      setTab("marker");
      resetScene(data.points);
      setSelection(defaultSelection(data.points));
      collapseLibraryIfNarrow();
    },
    [resetPlayback, resetScene, collapseLibraryIfNarrow],
  );
  const {
    library,
    folder,
    setFolder,
    loading,
    setLoading,
    error,
    setError,
    openFile,
    refreshLibrary,
    saveFolder,
  } = useLibrary({ applyAcquisition, beforeOpen: pause, onOpened: closeModal });
  const layout = preferences.layout;
  const resizePanel = (key: keyof typeof layout, value: number) =>
    updatePreferences({ layout: { ...layout, [key]: value } });
  useEffect(() => desktop?.onSettings(() => setModal("settings")), []);
  const {
    points,
    error: frameError,
    retry: retryFrames,
  } = useFrames(meta, frame);
  usePlaybackClock(playback, meta, !!points, mediaClock.mode);
  const sourceChanged = frameError?.action === "reopen";
  useEffect(() => {
    if (frameError) setPlaying(false);
    if (frameError?.action === "reopen")
      setModal((current) => (current === "export" ? null : current));
  }, [frameError, setPlaying]);
  const { series, error: seriesError } = useSeries(
    meta,
    selection,
    roi,
    sourceChanged,
  );
  const params = useParameters(
    meta,
    inspector === "parameters",
    sourceChanged,
    setError,
  );
  const gait = useGaitEvents(meta, sourceChanged, setError);
  const {
    point: currentPoint,
    label: selectedLabel,
    unit: selectedUnit,
  } = selectedChannel(meta, selection);
  const clock = meta ? frame / meta.pointRate : 0;
  const seekSignal = (time: number) => {
    if (meta) {
      setPlaying(false);
      seek(Math.round(time * meta.pointRate));
    }
  };
  const openNativeFile = useCallback(() => {
    void desktop?.openFile().catch((e) => setError(errorMessage(e)));
  }, [setError]);
  const openFolder = useCallback(() => {
    setError("");
    if (desktop)
      void desktop.openFolder().catch((e) => setError(errorMessage(e)));
    else setModal("folder");
  }, [setError]);
  const showHelp = useCallback(() => setModal("help"), []);
  const showBatch = useCallback(() => setModal("batch"), []);
  const showSettings = useCallback(() => setModal("settings"), []);
  const dropFiles = async (files: File[]) => {
    const kind = droppedFiles(files);
    if (!kind) return;
    if (kind === "media") {
      setPlaying(false);
      setIncomingMedia(files);
      setShowMedia(true);
      return;
    }
    if (kind === "invalid") {
      setError(t("请一次拖入一个 .c3d 文件。"));
      return;
    }
    if (!desktop) {
      setError(
        t("直接拖入文件请使用 macOS 桌面版；浏览器版可通过“打开文件夹”读取。"),
      );
      return;
    }
    setLoading("正在打开拖入的 C3D…");
    try {
      await desktop.openDroppedFile(files[0]);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading("");
    }
  };
  const fileDrop = useFileDrop((files) => void dropFiles(files));
  const toggleMedia = useCallback(() => {
    setPlaying(false);
    setShowMedia((value) => !value);
    setMediaClock(EMPTY_CLOCK);
  }, [setPlaying]);
  const showExport = useCallback(() => setModal("export"), []);
  const recoverFrames = () => {
    setPlaying(false);
    if (frameError?.action === "reopen" && meta) void openFile(meta.id);
    else retryFrames();
  };
  const togglePlay = useCallback(() => {
    if (frameError?.action === "reopen") return;
    if (frameError) retryFrames();
    playback.toggle();
  }, [frameError, retryFrames, playback.toggle]);
  usePlaybackShortcuts({
    enabled: !modal && !!meta,
    frame,
    roi,
    seek,
    togglePlay,
    pause,
  });
  useEventShortcuts({
    enabled: !modal && gait.ready,
    frame,
    toggle: gait.toggle,
    undo: gait.undo,
  });
  useDialogFocus(modal, dialogRef, closeModal);
  const pickPoint = useCallback(
    (id: number) => {
      setSelection({ kind: "point", id });
      if (meta?.points[id].kind === "marker") setTab("marker");
      else setTab("model");
    },
    [meta],
  );
  const { toggleVirtual: toggleSceneVirtual } = scene;
  const toggleVirtual = useCallback(
    () => toggleSceneVirtual(meta?.points || []),
    [toggleSceneVirtual, meta],
  );
  return (
    <div
      className="app"
      data-theme={resolvedTheme}
      style={
        {
          "--library-width": `${layout.library}px`,
          "--inspector-width": `${layout.inspector}px`,
          "--scene-share": `${layout.scene}fr`,
          "--signal-share": `${1 - layout.scene}fr`,
        } as React.CSSProperties
      }
      {...fileDrop.handlers}
    >
      {fileDrop.dragging && <FileDropOverlay />}
      <AppHeader
        openNativeFile={openNativeFile}
        openFolder={openFolder}
        onHelp={showHelp}
      />
      <div
        className={`app-body ${showLibrary ? "" : "hide-library"} ${showInspector ? "" : "hide-inspector"}`}
      >
        <WorkspaceRail
          showLibrary={showLibrary}
          onToggleLibrary={toggleLibrary}
          showInspector={showInspector}
          inspector={inspector}
          onInspector={togglePanel}
          onSettings={showSettings}
          onHelp={showHelp}
        />
        <aside className="explorer" aria-label={t("文件与通道")}>
          <PanelDivider
            label={t("调整文件面板宽度")}
            orientation="vertical"
            value={layout.library}
            min={190}
            max={420}
            onChange={(value) => resizePanel("library", value)}
            onReset={() => resizePanel("library", defaultLayout.library)}
            className="library-divider"
          />
          <FilePanel
            library={library}
            selectedId={meta?.id}
            training={training}
            onRefresh={refreshLibrary}
            openFolder={openFolder}
            openFile={openFile}
            onBatch={showBatch}
          />
          <ChannelPanel
            meta={meta}
            tab={tab}
            setTab={setTab}
            search={search}
            setSearch={setSearch}
            virtual={virtual}
            toggleVirtual={toggleVirtual}
            selection={selection}
            setSelection={setSelection}
            hidden={hidden}
            toggleHidden={toggleHidden}
            pickPoint={pickPoint}
          />
          <div className="explorer-footer">
            <span className="live-dot" />
            {t("只读访问 · 原始文件保持完整")}
          </div>
        </aside>
        <main className="workspace">
          <TrialHeader
            meta={meta}
            showMedia={showMedia}
            sourceChanged={sourceChanged}
            onToggleMedia={toggleMedia}
            onExport={showExport}
          />
          {(error || frameError) && !modal && (
            <ErrorBanner
              error={error}
              frameError={frameError}
              loading={!!loading}
              onDismiss={() => setError("")}
              onRecover={recoverFrames}
            />
          )}
          <div className="comparison-toolbar-host" ref={setComparisonHost} />
          <div
            className={`visual-panels ${showMedia && mediaExpanded ? "media-expanded" : ""}`}
          >
            <ScenePanel
              meta={meta}
              frame={frame}
              points={points}
              selected={currentPoint?.kind === "marker" ? selection.id : null}
              scene={scene}
              sourceChanged={sourceChanged}
              showMedia={showMedia}
              showInspector={showInspector}
              onPick={pickPoint}
              onToggleInspector={toggleInspector}
              media={
                showMedia &&
                meta && (
                  <Suspense
                    fallback={
                      <div className="media-loading">
                        {t("正在打开同步面板…")}
                      </div>
                    }
                  >
                    <MediaPanel
                      key={acquisitionKey(meta)}
                      session={mediaSession}
                      onTrial={(id) => void openFile(id)}
                      trialIds={
                        meta.id === "demo"
                          ? ["demo"]
                          : [
                              ...new Set([
                                ...(library?.files.map((f) => f.id) || []),
                                meta.id,
                              ]),
                            ]
                      }
                      meta={meta}
                      frame={frame}
                      playing={playing}
                      expanded={mediaExpanded}
                      comparisonHost={comparisonHost}
                      onExpanded={setMediaExpanded}
                      speed={speed}
                      loop={loop}
                      roi={roi}
                      selection={selection}
                      framesReady={!!points}
                      blocked={sourceChanged}
                      incoming={incomingMedia}
                      onConsumed={consumeMedia}
                      onClock={setMediaClock}
                      onFrame={advanceMediaFrame}
                      onPlaying={setPlaying}
                      onClose={() => {
                        setShowMedia(false);
                        setMediaClock(EMPTY_CLOCK);
                      }}
                    />
                  </Suspense>
                )
              }
            />
            <PanelDivider
              label={t("调整三维与曲线区域")}
              orientation="horizontal"
              value={layout.scene}
              min={0.3}
              max={0.82}
              onChange={(value) => resizePanel("scene", value)}
              onReset={() => resizePanel("scene", defaultLayout.scene)}
            />
            <SignalPanel
              meta={meta}
              selection={selection}
              label={selectedLabel}
              unit={selectedUnit}
              series={series}
              events={gait.events}
              error={seriesError}
              time={clock}
              onSeek={seekSignal}
            />
          </div>
          <TimelinePanel
            meta={meta}
            playback={playback}
            gait={gait}
            sourceChanged={sourceChanged}
            togglePlay={togglePlay}
            videoDriven={!!mediaClock.mode}
          />
        </main>
        <aside className="inspector" aria-label={t("采集检查器")}>
          <PanelDivider
            label={t("调整检查器宽度")}
            orientation="vertical"
            value={layout.inspector}
            min={200}
            max={400}
            reverse
            onChange={(value) => resizePanel("inspector", value)}
            onReset={() => resizePanel("inspector", defaultLayout.inspector)}
            className="inspector-divider"
          />
          <InspectorPanel
            meta={meta}
            playback={playback}
            gait={gait}
            points={points}
            selection={selection}
            inspector={inspector}
            setInspector={setInspector}
            onClose={hideInspector}
            params={params}
          />
          <div className="inspector-bottom">
            <Info size={13} />
            <span>{t("数据在此设备上处理")}</span>
          </div>
        </aside>
      </div>
      <StatusBar
        loading={loading}
        ready={!!meta}
        demo={meta?.id === "demo"}
        name={meta?.name}
      />
      <TooltipLayer />
      <AppDialogs
        modal={modal}
        onClose={closeModal}
        dialogRef={dialogRef}
        fileCount={library?.files.length || 0}
        folder={folder}
        setFolder={setFolder}
        onSaveFolder={saveFolder}
        error={error}
        loading={loading}
        meta={meta}
        selection={selection}
        roi={roi}
      />
    </div>
  );
}
