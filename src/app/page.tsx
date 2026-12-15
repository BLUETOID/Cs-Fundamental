"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  Check,
  ExternalLink,
  FlaskConical,
} from "lucide-react";
import { SIMULATORS, SUBJECT_LIST, SUBJECTS } from "@/content/subjects";
import { ALL_TOPICS, getAllInterviewQuestions, getSubjectTopics } from "@/content";
import { useProgress } from "@/lib/progress-store";
import { SubjectMark } from "@/components/icons/SubjectMark";

export default function HomePage() {
  const { state, hydrated, getTopicStatus, isBookmarked, setTopicStatus } = useProgress();

  const totalTopics = ALL_TOPICS.length;
  const masteredTopics = hydrated
    ? ALL_TOPICS.filter((t) => getTopicStatus(t.subjectId, t.slug) === "mastered").length
    : 0;
  const bookmarkedTopics = hydrated
    ? ALL_TOPICS.filter((t) => isBookmarked(t.subjectId, t.slug))
    : [];
  const lastTopic =
    hydrated && state.lastVisitedTopicKey
      ? ALL_TOPICS.find((t) => `${t.subjectId}/${t.slug}` === state.lastVisitedTopicKey)
      : null;

  const totalQuestions = getAllInterviewQuestions().length;

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Clean Handbook Header — zero hype, direct navigation */}
      <header className="pb-6 border-b border-border flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-ink">
            CS Fundamentals Handbook
          </h1>
          <p className="text-sm text-ink-muted">
            Operating Systems, DBMS &amp; SQL, Computer Networks, and Modern C++ OOPs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
          <span className="px-2.5 py-1.5 rounded-md border border-border bg-surface text-ink tabular-nums">
            {masteredTopics}/{totalTopics} completed
          </span>
          {lastTopic ? (
            <Link
              href={`/subjects/${lastTopic.subjectId}/${lastTopic.slug}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-ink text-bg font-medium hover:opacity-90"
            >
              Resume: {lastTopic.title}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <Link
              href="/subjects/os/os-architecture-system-calls"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-ink text-bg font-medium hover:opacity-90"
            >
              Start OS 01
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>
      </header>

      {/* Flagged for Revision (only appears if user flagged topics) */}
      {bookmarkedTopics.length > 0 && (
        <section className="panel p-4 space-y-2.5">
          <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
            <Bookmark className="w-3.5 h-3.5" />
            Flagged for Revision ({bookmarkedTopics.length})
          </div>
          <div className="flex flex-wrap gap-2">
            {bookmarkedTopics.map((t) => {
              const sub = SUBJECTS[t.subjectId];
              return (
                <Link
                  key={`${t.subjectId}-${t.slug}`}
                  href={`/subjects/${t.subjectId}/${t.slug}`}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md border border-border bg-bg text-xs text-ink hover:border-border-strong"
                >
                  <span className="font-mono font-semibold" style={{ color: sub.accentVar }}>
                    {sub.shortTitle}
                  </span>
                  <span>{t.title}</span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Direct 4-Subject Syllabus Index — all 28 modules reachable in 1 click */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {SUBJECT_LIST.map((sub) => {
          const topics = getSubjectTopics(sub.id);
          const done = hydrated
            ? topics.filter((t) => getTopicStatus(sub.id, t.slug) === "mastered").length
            : 0;

          return (
            <div key={sub.id} className="panel overflow-hidden flex flex-col">
              {/* Subject Header */}
              <div className="px-4 py-3.5 border-b border-border bg-surface-subtle/60 flex items-center justify-between gap-3">
                <Link
                  href={`/subjects/${sub.id}`}
                  className="flex items-center gap-2.5 min-w-0 group"
                >
                  <span style={{ color: sub.accentVar }} className="shrink-0">
                    <SubjectMark id={sub.id} className="w-5 h-5" />
                  </span>
                  <h2 className="font-display text-base font-bold text-ink truncate group-hover:underline">
                    {sub.title}
                  </h2>
                </Link>
                <span className="font-mono text-xs text-ink-muted tabular-nums shrink-0">
                  {done}/{topics.length}
                </span>
              </div>

              {/* Direct Module Rows */}
              <div className="divide-y divide-border/80 flex-1">
                {topics.map((t) => {
                  const status = hydrated ? getTopicStatus(sub.id, t.slug) : "not-started";
                  const isDone = status === "mastered";

                  return (
                    <div
                      key={t.slug}
                      className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-surface-hover/50 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <button
                          type="button"
                          onClick={() =>
                            setTopicStatus(
                              sub.id,
                              t.slug,
                              isDone ? "not-started" : "mastered"
                            )
                          }
                          aria-label={`Toggle ${t.title} mastered`}
                          className={`w-4 h-4 rounded-xs border flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                            isDone
                              ? "border-transparent text-bg"
                              : "border-border-strong bg-bg hover:border-ink"
                          }`}
                          style={isDone ? { backgroundColor: sub.accentVar } : undefined}
                        >
                          {isDone && <Check className="w-3 h-3" strokeWidth={2.5} />}
                        </button>
                        <span className="font-mono text-[11px] text-ink-faint tabular-nums shrink-0">
                          {String(t.order).padStart(2, "0")}
                        </span>
                        <Link
                          href={`/subjects/${sub.id}/${t.slug}`}
                          className={`text-[13.5px] truncate hover:underline ${
                            isDone ? "text-ink-muted" : "text-ink font-medium"
                          }`}
                        >
                          {t.title}
                        </Link>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {t.simulatorId && (
                          <Link
                            href={`/labs?lab=${t.simulatorId}`}
                            title="Open interactive simulator"
                            className="font-mono text-[10px] px-1.5 py-0.5 rounded border border-border bg-bg text-ink-muted hover:text-ink hover:border-border-strong"
                          >
                            Lab
                          </Link>
                        )}
                        <span className="font-mono text-[11px] text-ink-faint tabular-nums hidden sm:inline">
                          {t.readTimeMinutes}m
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer link */}
              <div className="px-4 py-2.5 border-t border-border bg-bg/50 flex items-center justify-between text-xs font-mono">
                <Link
                  href={`/subjects/${sub.id}`}
                  className="text-ink-secondary hover:text-ink hover:underline"
                >
                  Full syllabus &amp; references →
                </Link>
                <Link
                  href={`/interview?subject=${sub.id}`}
                  className="text-ink-muted hover:text-ink"
                >
                  Interview Qs
                </Link>
              </div>
            </div>
          );
        })}
      </section>

      {/* Simulators + Interview Bank Quick Bar */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-base font-bold text-ink inline-flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-ink-muted" strokeWidth={1.6} />
            Interactive Simulators
          </h2>
          <div className="flex items-center gap-4 font-mono text-xs">
            <Link href="/labs" className="text-ink-secondary hover:text-ink hover:underline">
              Open workbench →
            </Link>
            <Link href="/interview" className="text-ink-secondary hover:text-ink hover:underline">
              Interview bank ({totalQuestions}) →
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SIMULATORS.map((lab) => {
            const sub = SUBJECTS[lab.subjectId];
            return (
              <Link
                key={lab.id}
                href={`/labs?lab=${lab.id}`}
                className="panel px-3.5 py-3 hover:border-border-strong transition-colors flex flex-col justify-between gap-1.5"
              >
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span style={{ color: sub.accentVar }} className="font-semibold uppercase">
                    {sub.shortTitle}
                  </span>
                  <span className="text-ink-faint">{lab.concepts[0]}</span>
                </div>
                <div className="text-xs font-semibold text-ink">{lab.shortTitle}</div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Standard Reference Texts — clean typographic index */}
      <section className="space-y-3 pt-2">
        <h2 className="font-display text-base font-bold text-ink">Primary References</h2>
        <div className="panel divide-y divide-border/80">
          {SUBJECT_LIST.map((sub) => {
            const topRef = sub.references[0];
            return (
              <a
                key={sub.id}
                href={topRef.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-surface-hover/50 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="font-mono text-[11px] font-semibold uppercase w-10 shrink-0"
                    style={{ color: sub.accentVar }}
                  >
                    {sub.shortTitle}
                  </span>
                  <span className="text-sm font-medium text-ink truncate">{topRef.title}</span>
                  <span className="text-xs text-ink-muted hidden md:inline truncate">
                    — {topRef.authorOrSource}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-ink-muted shrink-0">
                  {topRef.kind}
                  <ExternalLink className="w-3 h-3" />
                </span>
              </a>
            );
          })}
        </div>
      </section>
    </div>
  );
}
