import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./types";
import { desktop } from "./desktop";
import { errorMessage } from "./errors";
import type { Acquisition, Library } from "./types";

/**
 * The folder listing and opening trials from it, from the desktop app's
 * open channel, or by saving a new folder path. Owns the app-wide loading
 * message and error so every load path reports the same way.
 */
export function useLibrary({
  applyAcquisition,
  beforeOpen,
  onOpened,
}: {
  /** Shows a decoded acquisition; called only for the latest request. */
  applyAcquisition: (data: Acquisition) => void;
  /** Runs before a trial starts loading, e.g. to pause playback. */
  beforeOpen: () => void;
  /** Runs when a desktop open or a folder save succeeds, e.g. to close a dialog. */
  onOpened: () => void;
}) {
  const [library, setLibrary] = useState<Library | null>(null);
  const [folder, setFolder] = useState("");
  const [loading, setLoading] = useState("");
  const [error, setError] = useState("");
  const [desktopReady, setDesktopReady] = useState(false);
  // Only the most recent request may apply its result.
  const loadVersion = useRef(0);
  const show = useCallback(
    (data: Acquisition) => {
      setError("");
      applyAcquisition(data);
    },
    [applyAcquisition],
  );
  const openFile = useCallback(
    async (id: string) => {
      const version = ++loadVersion.current;
      beforeOpen();
      setLoading("正在读取 C3D…");
      setError("");
      try {
        const data = await api<Acquisition>(`/api/files/${id}`);
        if (version !== loadVersion.current) return;
        show(data);
      } catch (e) {
        if (version === loadVersion.current) setError(errorMessage(e));
      } finally {
        if (version === loadVersion.current) setLoading("");
      }
    },
    [show, beforeOpen],
  );
  useEffect(() => {
    let disposed = false;
    void api<Library>("/api/library")
      .then((data) => {
        if (disposed) return;
        setLibrary(data);
        setFolder(data.folder);
        const initial =
          data.files.find((f) => /^WT0/i.test(f.name)) ||
          data.files[0] ||
          data.demo;
        void openFile(initial.id);
        setDesktopReady(true);
      })
      .catch((e) => setError(errorMessage(e)));
    return () => {
      disposed = true;
    };
  }, [openFile]);
  useEffect(() => {
    if (!desktop || !desktopReady) return;
    const unsubscribe = desktop.onOpen((payload) => {
      if (payload.error) {
        setError(payload.error);
        setLoading("");
        return;
      }
      if (payload.library) {
        setLibrary(payload.library);
        setFolder(payload.library.folder);
      }
      if (payload.acquisition) {
        ++loadVersion.current;
        setLoading("");
        onOpened();
        show(payload.acquisition);
      } else if (payload.library?.files.length)
        void openFile(payload.library.files[0].id);
    });
    void desktop.ready().catch((e) => setError(errorMessage(e)));
    return unsubscribe;
  }, [desktopReady, show, openFile, onOpened]);
  const refreshLibrary = useCallback(() => {
    void api<Library>("/api/library")
      .then(setLibrary)
      .catch((e) => setError(errorMessage(e)));
  }, []);
  const saveFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading("正在扫描文件夹…");
    try {
      const data = await api<Library>("/api/library", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: folder }),
      });
      setLibrary(data);
      onOpened();
      if (data.files.length) void openFile(data.files[0].id);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading("");
    }
  };
  return {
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
  };
}
