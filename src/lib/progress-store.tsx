"use client";

import React, { createContext, useCallback, useContext, useSyncExternalStore } from "react";
import type { TopicStatus } from "@/types/curriculum";

export interface TopicProgressEntry {
  status: TopicStatus;
  bookmarked: boolean;
  lastVisitedAt: string;
  quizScore?: { correct: number; total: number };
}

export interface ProgressState {
  version: 1;
  topics: Record<string, TopicProgressEntry>;
  interviewConfidence: Record<string, "confident" | "review">;
  lastVisitedTopicKey: string | null;
}

const INITIAL_STATE: ProgressState = {
  version: 1,
  topics: {},
  interviewConfidence: {},
  lastVisitedTopicKey: null,
};

const STORAGE_KEY = "cs-fieldnotes-progress-v1";

let cachedRaw: string | null = null;
let cachedState: ProgressState = INITIAL_STATE;
const listeners = new Set<() => void>();

function emitProgressChange() {
  listeners.forEach((l) => l());
}

function subscribeProgress(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function getProgressSnapshot(): ProgressState {
  if (typeof window === "undefined") return INITIAL_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedState;
    cachedRaw = raw;
    if (!raw) {
      cachedState = INITIAL_STATE;
      return cachedState;
    }
    const parsed = JSON.parse(raw) as ProgressState;
    if (parsed && parsed.version === 1 && parsed.topics) {
      cachedState = parsed;
      return cachedState;
    }
  } catch {
    // Ignore corrupt JSON
  }
  cachedState = INITIAL_STATE;
  return cachedState;
}

function getServerProgressSnapshot(): ProgressState {
  return INITIAL_STATE;
}

function subscribeHydrated() {
  return () => {};
}

interface ProgressContextValue {
  state: ProgressState;
  hydrated: boolean;
  getTopicStatus: (subjectId: string, slug: string) => TopicStatus;
  isBookmarked: (subjectId: string, slug: string) => boolean;
  setTopicStatus: (subjectId: string, slug: string, status: TopicStatus) => void;
  toggleBookmark: (subjectId: string, slug: string) => void;
  markVisited: (subjectId: string, slug: string) => void;
  recordQuizScore: (subjectId: string, slug: string, correct: number, total: number) => void;
  setInterviewConfidence: (questionId: string, level: "confident" | "review") => void;
  exportJson: () => string;
  importJson: (raw: string) => { ok: boolean; error?: string };
  resetAll: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getServerProgressSnapshot
  );
  const hydrated = useSyncExternalStore(
    subscribeHydrated,
    () => true,
    () => false
  );

  const persist = useCallback((updater: (prev: ProgressState) => ProgressState) => {
    const prev = getProgressSnapshot();
    const next = updater(prev);
    try {
      const serialized = JSON.stringify(next);
      window.localStorage.setItem(STORAGE_KEY, serialized);
      cachedRaw = serialized;
      cachedState = next;
    } catch {
      cachedState = next;
    }
    emitProgressChange();
  }, []);

  const getKey = (subjectId: string, slug: string) => `${subjectId}/${slug}`;

  const getTopicStatus = useCallback(
    (subjectId: string, slug: string): TopicStatus => {
      return state.topics[getKey(subjectId, slug)]?.status ?? "not-started";
    },
    [state.topics]
  );

  const isBookmarked = useCallback(
    (subjectId: string, slug: string): boolean => {
      return Boolean(state.topics[getKey(subjectId, slug)]?.bookmarked);
    },
    [state.topics]
  );

  const setTopicStatus = useCallback(
    (subjectId: string, slug: string, status: TopicStatus) => {
      const key = getKey(subjectId, slug);
      persist((prev) => ({
        ...prev,
        topics: {
          ...prev.topics,
          [key]: {
            bookmarked: prev.topics[key]?.bookmarked ?? false,
            quizScore: prev.topics[key]?.quizScore,
            status,
            lastVisitedAt: new Date().toISOString(),
          },
        },
      }));
    },
    [persist]
  );

  const toggleBookmark = useCallback(
    (subjectId: string, slug: string) => {
      const key = getKey(subjectId, slug);
      persist((prev) => ({
        ...prev,
        topics: {
          ...prev.topics,
          [key]: {
            status: prev.topics[key]?.status ?? "not-started",
            quizScore: prev.topics[key]?.quizScore,
            bookmarked: !prev.topics[key]?.bookmarked,
            lastVisitedAt: prev.topics[key]?.lastVisitedAt ?? new Date().toISOString(),
          },
        },
      }));
    },
    [persist]
  );

  const markVisited = useCallback(
    (subjectId: string, slug: string) => {
      const key = getKey(subjectId, slug);
      persist((prev) => {
        const existing = prev.topics[key];
        return {
          ...prev,
          lastVisitedTopicKey: key,
          topics: {
            ...prev.topics,
            [key]: {
              status: existing?.status === "not-started" || !existing ? "learning" : existing.status,
              bookmarked: existing?.bookmarked ?? false,
              quizScore: existing?.quizScore,
              lastVisitedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    [persist]
  );

  const recordQuizScore = useCallback(
    (subjectId: string, slug: string, correct: number, total: number) => {
      const key = getKey(subjectId, slug);
      persist((prev) => {
        const existing = prev.topics[key];
        return {
          ...prev,
          topics: {
            ...prev.topics,
            [key]: {
              status: existing?.status ?? "learning",
              bookmarked: existing?.bookmarked ?? false,
              lastVisitedAt: new Date().toISOString(),
              quizScore: { correct, total },
            },
          },
        };
      });
    },
    [persist]
  );

  const setInterviewConfidence = useCallback(
    (questionId: string, level: "confident" | "review") => {
      persist((prev) => ({
        ...prev,
        interviewConfidence: {
          ...prev.interviewConfidence,
          [questionId]: level,
        },
      }));
    },
    [persist]
  );

  const exportJson = useCallback(() => JSON.stringify(getProgressSnapshot(), null, 2), []);

  const importJson = useCallback(
    (raw: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(raw) as ProgressState;
        if (!parsed || parsed.version !== 1 || typeof parsed.topics !== "object") {
          return { ok: false, error: "Invalid CS.FieldNotes backup file format." };
        }
        persist(() => parsed);
        return { ok: true };
      } catch {
        return { ok: false, error: "Could not parse JSON. Check the file contents." };
      }
    },
    [persist]
  );

  const resetAll = useCallback(() => {
    persist(() => INITIAL_STATE);
  }, [persist]);

  return (
    <ProgressContext.Provider
      value={{
        state,
        hydrated,
        getTopicStatus,
        isBookmarked,
        setTopicStatus,
        toggleBookmark,
        markVisited,
        recordQuizScore,
        setInterviewConfidence,
        exportJson,
        importJson,
        resetAll,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error("useProgress must be used within ProgressProvider");
  }
  return ctx;
}
