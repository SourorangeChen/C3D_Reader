import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { errorMessage } from "./errors";
import {
  eventAt,
  mergeEvents,
  sameEvent,
  toggleEvent,
  type EventKind,
} from "./gaitEvents";
import { api, type Acquisition, type GaitEvent } from "./types";

type Saved = { events: GaitEvent[]; file: string };

// Manually marked heel strikes and toe offs of the open acquisition. Marks are
// loaded from, and saved to, a JSON sidecar beside the C3D; every change is
// written at once, so nothing is lost when the app closes.
export function useGaitEvents(
  meta: Acquisition | null,
  sourceChanged: boolean,
  onError: (message: string) => void,
) {
  const [loaded, setLoaded] = useState<{
    meta: Acquisition;
    events: GaitEvent[];
    file: string;
  } | null>(null);
  const [undoable, setUndoable] = useState(0);
  // The newest list, ahead of rendering, so quick successive marks all land.
  const latest = useRef<GaitEvent[]>([]);
  const history = useRef<GaitEvent[][]>([]);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const revision = useRef(0);
  const ready = !!meta && loaded?.meta === meta && !sourceChanged;
  const manual = ready ? loaded.events : null;

  const load = useCallback(
    (target: Acquisition, signal?: AbortSignal) =>
      api<Saved>(`/api/files/${target.id}/annotations`, { signal }).then(
        ({ events, file }) => {
          if (signal?.aborted) return;
          latest.current = events;
          setLoaded({ meta: target, events, file });
        },
      ),
    [],
  );
  useEffect(() => {
    history.current = [];
    setUndoable(0);
    revision.current += 1;
    if (!meta || sourceChanged) return;
    const controller = new AbortController();
    load(meta, controller.signal).catch((e) => {
      if (e.name !== "AbortError") onError(errorMessage(e));
    });
    return () => controller.abort();
  }, [meta, sourceChanged, load, onError]);

  // Shows the new list at once and saves it; saves run one after another. A
  // failed save drops the undo history and shows what is actually on disk.
  const commit = useCallback(
    (next: GaitEvent[]) => {
      if (!meta || !ready) return;
      latest.current = next;
      const mine = ++revision.current;
      const file = loaded.file;
      setLoaded({ meta, events: next, file });
      queue.current = queue.current
        .then(() =>
          api<Saved>(`/api/files/${meta.id}/annotations`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              events: next.map(({ context, label, frame }) => ({
                context,
                label,
                frame,
              })),
            }),
          }),
        )
        .then((saved) => {
          if (revision.current !== mine) return;
          latest.current = saved.events;
          setLoaded({ meta, ...saved });
        })
        .catch((e) => {
          if (revision.current !== mine) return;
          onError(errorMessage(e));
          history.current = [];
          setUndoable(0);
          return load(meta).catch(() => setLoaded(null));
        });
    },
    [meta, ready, loaded, load, onError],
  );
  const change = useCallback(
    (next: GaitEvent[]) => {
      history.current = [...history.current.slice(-49), latest.current];
      setUndoable(history.current.length);
      commit(next);
    },
    [commit],
  );
  /** Marks this kind on a zero-based frame, or removes it if already there. */
  const toggle = useCallback(
    (kind: EventKind, index: number) => {
      if (meta && ready)
        change(toggleEvent(latest.current, eventAt(meta, kind, index)));
    },
    [meta, ready, change],
  );
  const remove = useCallback(
    (event: GaitEvent) => {
      if (ready) change(latest.current.filter((e) => !sameEvent(e, event)));
    },
    [ready, change],
  );
  const undo = useCallback(() => {
    const previous = history.current.pop();
    if (!previous || !ready) return;
    setUndoable(history.current.length);
    commit(previous);
  }, [ready, commit]);

  const fileEvents = meta?.events;
  const events = useMemo(
    () => mergeEvents(fileEvents || [], manual || []),
    [fileEvents, manual],
  );
  return {
    /** File events and manual marks together, ordered by frame. */
    events,
    /** Manual marks only; null until they are loaded. */
    manual,
    ready,
    file: ready ? loaded.file : "",
    canUndo: ready && undoable > 0,
    toggle,
    remove,
    undo,
  };
}
export type GaitEvents = ReturnType<typeof useGaitEvents>;
