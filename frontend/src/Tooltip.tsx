import { useEffect, useLayoutEffect, useRef, useState } from "react";

// One tooltip for the whole app. Any element can opt in with data attributes:
//   data-tip       main line (for icon buttons, the control's name)
//   data-tip-note  optional second line explaining what the control does
//   data-tip-keys  optional keyboard shortcut, shown as a key cap
//   data-tip-side  "right" places the tip beside the element (used by the rail)
// Use `tip()` to build them. Tips open after a short hover or on keyboard
// focus, and close on leave, press, scroll or Escape.

/** Tooltip attributes for an element. Empty values are left out. */
export function tip(
  text: string | undefined,
  options: { note?: string; keys?: string; side?: "right" } = {},
) {
  return {
    "data-tip": text || undefined,
    "data-tip-note": options.note || undefined,
    "data-tip-keys": options.keys || undefined,
    "data-tip-side": options.side,
  };
}

const OPEN_DELAY = 450;
// Moving straight to a neighbouring control shows its tip without the delay.
const WARM_WINDOW = 400;
const GAP = 7;
const MARGIN = 6;

type Shown = {
  anchor: HTMLElement;
  text: string;
  note?: string;
  keys?: string;
  side?: string;
};

export function TooltipLayer() {
  const [shown, setShown] = useState<Shown | null>(null);
  const [place, setPlace] = useState<{ left: number; top: number } | null>(
    null,
  );
  const bubble = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let timer = 0;
    let current: HTMLElement | null = null;
    let pending: HTMLElement | null = null;
    let closedAt = 0;
    const close = () => {
      window.clearTimeout(timer);
      pending = null;
      if (current) closedAt = performance.now();
      current?.removeAttribute("aria-describedby");
      current = null;
      setShown(null);
      setPlace(null);
    };
    const open = (anchor: HTMLElement, immediate: boolean) => {
      window.clearTimeout(timer);
      pending = anchor;
      const show = () => {
        pending = null;
        const text = anchor.dataset.tip;
        if (!text || !anchor.isConnected) return;
        current?.removeAttribute("aria-describedby");
        current = anchor;
        anchor.setAttribute("aria-describedby", "app-tooltip");
        setPlace(null);
        setShown({
          anchor,
          text,
          note: anchor.dataset.tipNote,
          keys: anchor.dataset.tipKeys,
          side: anchor.dataset.tipSide,
        });
      };
      if (immediate || performance.now() - closedAt < WARM_WINDOW) show();
      else timer = window.setTimeout(show, OPEN_DELAY);
    };
    const anchorOf = (target: EventTarget | null) =>
      target instanceof Element
        ? target.closest<HTMLElement>("[data-tip]")
        : null;
    const over = (e: MouseEvent) => {
      const anchor = anchorOf(e.target);
      if (anchor && (anchor === current || anchor === pending)) return;
      if (!anchor) close();
      else {
        if (current) close();
        open(anchor, false);
      }
    };
    const focus = (e: FocusEvent) => {
      const anchor = anchorOf(e.target);
      // Only keyboard focus: a click already shows what the control does.
      if (anchor && anchor.matches(":focus-visible")) open(anchor, true);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Tab") close();
    };
    const leave = () => close();
    document.addEventListener("mouseover", over);
    document.addEventListener("focusin", focus);
    document.addEventListener("focusout", leave);
    document.addEventListener("mousedown", leave, true);
    document.addEventListener("keydown", key, true);
    document.addEventListener("scroll", leave, true);
    document.documentElement.addEventListener("mouseleave", leave);
    window.addEventListener("blur", leave);
    window.addEventListener("resize", leave);
    return () => {
      close();
      document.removeEventListener("mouseover", over);
      document.removeEventListener("focusin", focus);
      document.removeEventListener("focusout", leave);
      document.removeEventListener("mousedown", leave, true);
      document.removeEventListener("keydown", key, true);
      document.removeEventListener("scroll", leave, true);
      document.documentElement.removeEventListener("mouseleave", leave);
      window.removeEventListener("blur", leave);
      window.removeEventListener("resize", leave);
    };
  }, []);
  // Measure the bubble, then keep it inside the window.
  useLayoutEffect(() => {
    const element = bubble.current;
    if (!shown || !element) return;
    if (!shown.anchor.isConnected) {
      setShown(null);
      return;
    }
    const a = shown.anchor.getBoundingClientRect();
    const b = element.getBoundingClientRect();
    const fit = (value: number, size: number, limit: number) =>
      Math.max(MARGIN, Math.min(limit - size - MARGIN, value));
    let left: number, top: number;
    if (
      shown.side === "right" &&
      a.right + GAP + b.width + MARGIN <= innerWidth
    ) {
      left = a.right + GAP;
      top = fit(a.top + a.height / 2 - b.height / 2, b.height, innerHeight);
    } else {
      left = fit(a.left + a.width / 2 - b.width / 2, b.width, innerWidth);
      top =
        a.bottom + GAP + b.height + MARGIN <= innerHeight
          ? a.bottom + GAP
          : Math.max(MARGIN, a.top - GAP - b.height);
    }
    setPlace({ left: Math.round(left), top: Math.round(top) });
  }, [shown]);
  if (!shown) return null;
  return (
    <div
      id="app-tooltip"
      ref={bubble}
      role="tooltip"
      className={`tooltip ${place ? "visible" : ""}`}
      style={place || { left: 0, top: 0 }}
    >
      <span className="tooltip-title">
        {shown.text}
        {shown.keys && <kbd>{shown.keys}</kbd>}
      </span>
      {shown.note && <span className="tooltip-note">{shown.note}</span>}
    </div>
  );
}
