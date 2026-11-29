import { useCallback, useState } from "react";
import { toggleSidePanel, type SidePanels } from "./workbench";

// Side panels are overlays at this width (see styles/media.css).
export const narrowWindow = () =>
  window.matchMedia("(max-width: 1000px)").matches;

/** Which side drawers are open and which inspector tab is shown. */
export function useSidePanels() {
  const [panels, setPanels] = useState<SidePanels>(() => ({
    library: true,
    inspector: !narrowWindow(),
    tab: "info",
  }));
  const hideInspector = useCallback(
    () => setPanels((p) => ({ ...p, inspector: false })),
    [],
  );
  const setInspector = useCallback(
    (tab: string) => setPanels((p) => ({ ...p, tab })),
    [],
  );
  // Rail buttons and the scene toolbar toggle a side panel.
  const togglePanel = useCallback(
    (target: string) =>
      setPanels((p) => toggleSidePanel(p, target, narrowWindow())),
    [],
  );
  const toggleLibrary = useCallback(
    () => togglePanel("library"),
    [togglePanel],
  );
  const toggleInspector = useCallback(
    () => setPanels((p) => toggleSidePanel(p, p.tab, narrowWindow())),
    [],
  );
  /** A narrow window gives the scene the room once a trial is open. */
  const collapseLibraryIfNarrow = useCallback(() => {
    if (narrowWindow()) setPanels((p) => ({ ...p, library: false }));
  }, []);
  return {
    showLibrary: panels.library,
    showInspector: panels.inspector,
    inspector: panels.tab,
    hideInspector,
    setInspector,
    togglePanel,
    toggleLibrary,
    toggleInspector,
    collapseLibraryIfNarrow,
  };
}
