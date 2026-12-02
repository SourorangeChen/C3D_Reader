import { useEffect, type RefObject } from "react";
import { eventKinds, type EventKind } from "./gaitEvents";
import type { FrameRange } from "./workbench";

// Space plays or pauses; arrows step one frame (Shift: 10); Home / End jump to
// the observation range. Typing in form fields is left alone.
export function usePlaybackShortcuts(options: {
  enabled: boolean;
  frame: number;
  roi: FrameRange;
  seek: (frame: number) => void;
  togglePlay: () => void;
  pause: () => void;
}) {
  const { enabled, frame, roi, seek, togglePlay, pause } = options;
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      if (
        !enabled ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return;
      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      }
      if (e.code === "ArrowRight") {
        e.preventDefault();
        pause();
        seek(frame + (e.shiftKey ? 10 : 1));
      }
      if (e.code === "ArrowLeft") {
        e.preventDefault();
        pause();
        seek(frame - (e.shiftKey ? 10 : 1));
      }
      if (e.code === "Home") {
        e.preventDefault();
        seek(roi[0]);
      }
      if (e.code === "End") {
        e.preventDefault();
        seek(roi[1]);
      }
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [enabled, frame, roi, seek, togglePlay, pause]);
}

// 1–4 mark (or unmark) a heel strike or toe off on the current frame, in the
// order of `eventKinds`; Cmd/Ctrl + Z undoes the last change. Text fields keep
// their keys, but sliders and buttons do not swallow them.
export function useEventShortcuts(options: {
  enabled: boolean;
  frame: number;
  toggle: (kind: EventKind, frame: number) => void;
  undo: () => void;
}) {
  const { enabled, frame, toggle, undo } = options;
  useEffect(() => {
    const listener = (e: KeyboardEvent) => {
      const target = e.target;
      if (
        !enabled ||
        e.altKey ||
        (target instanceof HTMLInputElement &&
          !["range", "checkbox", "radio", "button"].includes(target.type)) ||
        target instanceof HTMLSelectElement ||
        target instanceof HTMLTextAreaElement
      )
        return;
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key === "z") {
        e.preventDefault();
        undo();
        return;
      }
      const kind = eventKinds.find((k) => k.key === e.key);
      if (kind && !e.metaKey && !e.ctrlKey && !e.repeat) {
        e.preventDefault();
        toggle(kind, frame);
      }
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [enabled, frame, toggle, undo]);
}

// Moves focus into an open dialog, keeps Tab inside it, closes on Escape and
// restores the previous focus afterwards. `dialog` identifies the open dialog.
export function useDialogFocus(
  dialog: string | null,
  ref: RefObject<HTMLDivElement | null>,
  close: () => void,
) {
  useEffect(() => {
    if (!dialog) return;
    const previous = document.activeElement as HTMLElement | null;
    const element = ref.current;
    (
      element?.querySelector<HTMLElement>("button, select, input, a[href]") ||
      element
    )?.focus();
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab" && element) {
        const focusable = [
          ...element.querySelectorAll<HTMLElement>(
            "button:not(:disabled), select:not(:disabled), input:not(:disabled), a[href], [tabindex='0']",
          ),
        ];
        const first = focusable[0],
          last = focusable.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => {
      window.removeEventListener("keydown", handler);
      previous?.focus();
    };
    // Re-run only when a different dialog opens, as before.
  }, [dialog]);
}
