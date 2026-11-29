import { useEffect } from "react";

/**
 * Expands the media panel when synchronized playback starts, collapses it on
 * Escape (unless the sync settings dialog is open) and when the panel closes.
 */
export function useMediaExpansion({
  expanded,
  onExpanded,
  playingSynced,
  settingsOpen,
}: {
  expanded: boolean;
  onExpanded: (expanded: boolean) => void;
  playingSynced: boolean;
  settingsOpen: boolean;
}) {
  useEffect(() => {
    if (playingSynced) onExpanded(true);
  }, [playingSynced, onExpanded]);
  useEffect(() => () => onExpanded(false), [onExpanded]);
  useEffect(() => {
    if (!expanded) return;
    const restore = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !settingsOpen && !event.defaultPrevented) {
        onExpanded(false);
        event.preventDefault();
      }
    };
    window.addEventListener("keydown", restore);
    return () => window.removeEventListener("keydown", restore);
  }, [expanded, onExpanded, settingsOpen]);
}
