import { useState, useEffect, useCallback, useMemo } from "react";
import type { Memo } from "../types/memo";

const STORAGE_KEY = "tasksapp-memos";

function loadMemos(): Memo[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    const raw = JSON.parse(data) as any[];
    return raw.map((m) => ({
      id: m.id,
      text: m.text,
      html: m.html,
      reminder: m.reminder,
      reminderDone: m.reminderDone,
      createdAt: m.createdAt,
      updatedAt: m.updatedAt,
      pinned: m.pinned ?? false,
      tags: m.tags ?? [],
      deletedAt: m.deletedAt,
      folder: m.folder,
    }));
  } catch {
    return [];
  }
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export type SortMode = "updated" | "created" | "title";

const THIRTY_DAYS = 30 * 24 * 3600000;

export function useMemos() {
  const [memos, setMemos] = useState<Memo[]>(() => loadMemos());
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (!isLoaded) {
      setIsLoaded(true);
      return;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memos));
  }, [memos, isLoaded]);

  useEffect(() => {
    const now = Date.now();
    setMemos((prev) => {
      const filtered = prev.filter((m) => !m.deletedAt || now - m.deletedAt < THIRTY_DAYS);
      return filtered.length < prev.length ? filtered : prev;
    });
  }, []);

  const addMemo = useCallback((text: string, reminder?: number, folder?: string) => {
    const trimmed = text.trim();
    if (!trimmed) return null;
    const now = Date.now();
    const memo: Memo = {
      id: generateId(),
      text: trimmed,
      reminder,
      reminderDone: false,
      createdAt: now,
      updatedAt: now,
      pinned: false,
      tags: [],
      folder,
    };
    setMemos((prev) => [memo, ...prev]);
    return memo;
  }, []);

  const updateMemo = useCallback((id: string, text: string, html?: string) => {
    setMemos((prev) =>
      prev.map((m) =>
        m.id === id
          ? { ...m, text: text.trim() || m.text, html: html ?? m.html, updatedAt: Date.now() }
          : m
      )
    );
  }, []);

  const deleteMemo = useCallback((id: string) => {
    setMemos((prev) =>
      prev.map((m) => (m.id === id && !m.deletedAt ? { ...m, deletedAt: Date.now() } : m))
    );
  }, []);

  const permanentDeleteMemo = useCallback((id: string) => {
    setMemos((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const restoreMemo = useCallback((id: string) => {
    setMemos((prev) =>
      prev.map((m) => (m.id === id ? { ...m, deletedAt: undefined, updatedAt: Date.now() } : m))
    );
  }, []);

  const togglePin = useCallback((id: string) => {
    setMemos((prev) =>
      prev.map((m) => (m.id === id ? { ...m, pinned: !m.pinned, updatedAt: Date.now() } : m))
    );
  }, []);

  const addTag = useCallback((id: string, tag: string) => {
    const t = tag.trim();
    if (!t) return;
    setMemos((prev) =>
      prev.map((m) =>
        m.id === id && !m.tags.includes(t)
          ? { ...m, tags: [...m.tags, t], updatedAt: Date.now() }
          : m
      )
    );
  }, []);

  const removeTag = useCallback((id: string, tag: string) => {
    setMemos((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, tags: m.tags.filter((t) => t !== tag), updatedAt: Date.now() } : m
      )
    );
  }, []);

  const setReminder = useCallback((id: string, reminder?: number) => {
    setMemos((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, reminder, reminderDone: false, updatedAt: Date.now() } : m
      )
    );
  }, []);

  const markReminderDone = useCallback((id: string) => {
    setMemos((prev) =>
      prev.map((m) => (m.id === id ? { ...m, reminderDone: true, updatedAt: Date.now() } : m))
    );
  }, []);

  const activeMemos = useMemo(() => memos.filter((m) => !m.deletedAt), [memos]);
  const trashMemos = useMemo(() => memos.filter((m) => m.deletedAt), [memos]);
  const allTags = useMemo(() => {
    const s = new Set<string>();
    activeMemos.forEach((m) => (m.tags ?? []).forEach((t) => s.add(t)));
    return [...s].sort();
  }, [activeMemos]);

  function getFilteredMemos(
    query: string,
    sortMode: SortMode,
    filterTags: string[],
    folder?: string
  ): Memo[] {
    let list = activeMemos;

    if (folder) {
      list = list.filter((m) => m.folder === folder);
    }

    if (query) {
      const q = query.toLowerCase();
      list = list.filter((m) => m.text.toLowerCase().includes(q));
    }

    if (filterTags.length > 0) {
      list = list.filter((m) => filterTags.some((t) => m.tags.includes(t)));
    }

    const sorted = [...list].sort((a, b) => {
      if (sortMode === "title") return a.text.localeCompare(b.text);
      if (sortMode === "created") return b.createdAt - a.createdAt;
      return b.updatedAt - a.updatedAt;
    });

    return [...sorted.filter((m) => m.pinned), ...sorted.filter((m) => !m.pinned)];
  }

  function emptyTrash() {
    setMemos((prev) => prev.filter((m) => !m.deletedAt));
  }

  const moveToFolder = useCallback((id: string, folder: string | undefined) => {
    setMemos((prev) =>
      prev.map((m) => (m.id === id ? { ...m, folder, updatedAt: Date.now() } : m))
    );
  }, []);

  const setAllMemos = useCallback((newMemos: Memo[]) => {
    setMemos(newMemos);
  }, []);

  const folders = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of activeMemos) {
      const f = m.folder || "(未分類)";
      map.set(f, (map.get(f) ?? 0) + 1);
    }
    return [...map.entries()].map(([name, count]) => ({ name, count }));
  }, [activeMemos]);

  const renameFolder = useCallback((oldName: string, newName: string) => {
    setMemos((prev) =>
      prev.map((m) => (m.folder === oldName ? { ...m, folder: newName, updatedAt: Date.now() } : m))
    );
  }, []);

  const deleteFolder = useCallback((name: string) => {
    setMemos((prev) =>
      prev.map((m) => (m.folder === name ? { ...m, folder: undefined, updatedAt: Date.now() } : m))
    );
  }, []);

  return {
    addMemo,
    updateMemo,
    deleteMemo,
    permanentDeleteMemo,
    restoreMemo,
    togglePin,
    addTag,
    removeTag,
    setReminder,
    markReminderDone,
    activeMemos,
    trashMemos,
    allTags,
    getFilteredMemos,
    emptyTrash,
    moveToFolder,
    setAllMemos,
    folders,
    renameFolder,
    deleteFolder,
  };
}
