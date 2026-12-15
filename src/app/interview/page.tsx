"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Eye, EyeOff, RotateCcw } from "lucide-react";
import type { InterviewQuestion, SubjectId } from "@/types/curriculum";
import { SUBJECT_LIST, SUBJECTS, isSubjectId } from "@/content/subjects";
import { getAllInterviewQuestions } from "@/content";
import { useProgress } from "@/lib/progress-store";
import { renderRichText } from "@/lib/rich-text";

function InterviewDrillContent() {
  const searchParams = useSearchParams();
  const initialSubjectParam = searchParams.get("subject");
  const targetQuestionId = searchParams.get("q");

  const initialSubject: SubjectId | "all" =
    initialSubjectParam && isSubjectId(initialSubjectParam) ? initialSubjectParam : "all";

  const [subjectFilter, setSubjectFilter] = useState<SubjectId | "all">(initialSubject);
  const [difficultyFilter, setDifficultyFilter] = useState<
    "all" | InterviewQuestion["difficulty"]
  >("all");
  const [onlyReview, setOnlyReview] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, boolean>>(() =>
    targetQuestionId ? { [targetQuestionId]: true } : {}
  );

  const { state, hydrated, setInterviewConfidence } = useProgress();
  const allQuestions = useMemo(() => getAllInterviewQuestions(), []);

  const filtered = useMemo(() => {
    const list = allQuestions.filter((q) => {
      if (subjectFilter !== "all" && q.subjectId !== subjectFilter) return false;
      if (difficultyFilter !== "all" && q.difficulty !== difficultyFilter) return false;
      if (onlyReview && state.interviewConfidence[q.id] === "confident") return false;
      return true;
    });
    if (targetQuestionId) {
      const idx = list.findIndex((q) => q.id === targetQuestionId);
      if (idx > 0) {
        const copy = [...list];
        const [item] = copy.splice(idx, 1);
        copy.unshift(item);
        return copy;
      }
    }
    return list;
  }, [allQuestions, subjectFilter, difficultyFilter, onlyReview, state.interviewConfidence, targetQuestionId]);

  const confidentCount = hydrated
    ? allQuestions.filter((q) => state.interviewConfidence[q.id] === "confident").length
    : 0;

  return (
    <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <header className="pb-5 border-b border-border space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink tracking-tight">
              Interview Question Bank
            </h1>
            <p className="text-sm text-ink-muted mt-1">
              Recall the answer first, then check the model explanation and interviewer signal.
            </p>
          </div>
          <span className="font-mono text-xs px-2.5 py-1 rounded-md border border-border bg-surface text-ink tabular-nums">
            {confidentCount}/{allQuestions.length} confident
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
          <button
            type="button"
            onClick={() => setSubjectFilter("all")}
            className={`px-2.5 py-1 rounded-md border cursor-pointer ${
              subjectFilter === "all"
                ? "bg-ink text-bg border-ink"
                : "bg-surface text-ink-muted border-border hover:text-ink"
            }`}
          >
            All ({allQuestions.length})
          </button>
          {SUBJECT_LIST.map((sub) => (
            <button
              key={sub.id}
              type="button"
              onClick={() => setSubjectFilter(sub.id)}
              className={`px-2.5 py-1 rounded-md border cursor-pointer ${
                subjectFilter === sub.id
                  ? "bg-ink text-bg border-ink"
                  : "bg-surface text-ink-muted border-border hover:text-ink"
              }`}
            >
              {sub.shortTitle}
            </button>
          ))}

          <span className="h-4 w-px bg-border mx-1 hidden sm:inline-block" />

          {(["all", "Core", "Tricky", "Deep Dive"] as const).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDifficultyFilter(d)}
              className={`px-2.5 py-1 rounded-md border cursor-pointer ${
                difficultyFilter === d
                  ? "bg-surface-subtle text-ink border-border-strong font-semibold"
                  : "bg-bg text-ink-muted border-border hover:text-ink"
              }`}
            >
              {d === "all" ? "Any level" : d}
            </button>
          ))}

          <label className="ml-auto inline-flex items-center gap-1.5 text-ink-secondary cursor-pointer">
            <input
              type="checkbox"
              checked={onlyReview}
              onChange={(e) => setOnlyReview(e.target.checked)}
              className="accent-ink"
            />
            Hide confident
          </label>
        </div>
      </header>

      <div className="panel divide-y divide-border">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-ink-muted">
            No questions match this filter.
          </div>
        ) : (
          filtered.map((q) => {
            const sub = SUBJECTS[q.subjectId];
            const isOpen = Boolean(revealed[q.id]);
            const conf = hydrated ? state.interviewConfidence[q.id] : undefined;
            const isHighlighted = targetQuestionId === q.id;

            return (
              <div
                key={q.id}
                className={`p-5 space-y-3 ${isHighlighted ? "bg-surface-subtle/70" : ""}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span style={{ color: sub.accentVar }} className="font-semibold uppercase">
                      {sub.shortTitle}
                    </span>
                    <span className="text-ink-faint">·</span>
                    <span className="text-ink-muted">{q.difficulty}</span>
                    <span className="text-ink-faint">·</span>
                    <Link
                      href={`/subjects/${q.subjectId}/${q.topicSlug}`}
                      className="text-ink-muted hover:text-ink hover:underline"
                    >
                      {q.topicTitle}
                    </Link>
                  </div>
                  {conf && (
                    <span className="text-[10px] uppercase tracking-wider text-ink-muted">
                      [{conf === "confident" ? "Confident" : "Review"}]
                    </span>
                  )}
                </div>

                <h2 className="font-display text-base sm:text-lg font-bold text-ink leading-snug">
                  {renderRichText(q.question)}
                </h2>

                {isOpen ? (
                  <div className="space-y-3 pt-2 border-t border-border/70">
                    <p className="text-sm text-ink-secondary leading-relaxed">
                      {renderRichText(q.answer)}
                    </p>
                    <div className="rounded-md border border-border bg-bg px-3 py-2 text-xs font-mono text-ink-muted">
                      <span className="font-semibold text-ink">Signal: </span>
                      {renderRichText(q.interviewerNote)}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 font-mono text-xs">
                        <button
                          type="button"
                          onClick={() => setInterviewConfidence(q.id, "confident")}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-border-strong bg-bg text-ink hover:bg-surface-hover cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Got it
                        </button>
                        <button
                          type="button"
                          onClick={() => setInterviewConfidence(q.id, "review")}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-border bg-bg text-ink-muted hover:text-ink cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Review again
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setRevealed((prev) => ({ ...prev, [q.id]: false }))}
                        className="inline-flex items-center gap-1 text-xs font-mono text-ink-muted hover:text-ink cursor-pointer"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                        Hide
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setRevealed((prev) => ({ ...prev, [q.id]: true }))}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border bg-bg text-xs font-mono text-ink hover:border-border-strong cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Show answer
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default function InterviewPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[960px] mx-auto px-6 py-10 font-mono text-xs text-ink-muted">
          Loading interview questions...
        </div>
      }
    >
      <InterviewDrillContent />
    </Suspense>
  );
}
