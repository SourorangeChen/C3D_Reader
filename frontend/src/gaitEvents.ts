import type { Acquisition, GaitEvent } from "./types";

// The four events marked by hand, in shortcut order (keys 1–4). Stored labels
// follow the Vicon convention, so marks merge with events read from the file.
export const eventKinds = [
  {
    key: "1",
    context: "Left",
    label: "Foot Strike",
    short: "LHS",
    name: "左脚 heel strike",
  },
  {
    key: "2",
    context: "Right",
    label: "Foot Strike",
    short: "RHS",
    name: "右脚 heel strike",
  },
  {
    key: "3",
    context: "Left",
    label: "Foot Off",
    short: "LTO",
    name: "左脚 toe off",
  },
  {
    key: "4",
    context: "Right",
    label: "Foot Off",
    short: "RTO",
    name: "右脚 toe off",
  },
] as const;
export type EventKind = (typeof eventKinds)[number];

export const sameEvent = (
  a: Pick<GaitEvent, "frame" | "context" | "label">,
  b: Pick<GaitEvent, "frame" | "context" | "label">,
) => a.frame === b.frame && a.context === b.context && a.label === b.label;

// A manual event of this kind at a zero-based frame index of the acquisition.
export function eventAt(
  meta: Acquisition,
  kind: EventKind,
  index: number,
): GaitEvent {
  return {
    label: kind.label,
    context: kind.context,
    frame: meta.firstFrame + index,
    time: index / meta.pointRate,
    source: "manual",
  };
}

// Marking an event that is already on the frame removes it instead.
export function toggleEvent(list: GaitEvent[], event: GaitEvent) {
  return list.some((e) => sameEvent(e, event))
    ? list.filter((e) => !sameEvent(e, event))
    : sortEvents([...list, event]);
}

export function sortEvents(list: GaitEvent[]) {
  return [...list].sort(
    (a, b) =>
      a.frame - b.frame ||
      a.context.localeCompare(b.context) ||
      a.label.localeCompare(b.label),
  );
}

// File events and manual marks on one timeline, ordered by frame.
export const mergeEvents = (file: GaitEvent[], manual: GaitEvent[]) =>
  sortEvents([...file, ...manual]);
