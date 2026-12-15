"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  ExternalLink,
} from "lucide-react";
import type { SubjectMeta, Topic } from "@/types/curriculum";
import { useProgress } from "@/lib/progress-store";
import { renderRichText } from "@/lib/rich-text";
import { SubjectMark } from "@/components/icons/SubjectMark";

interface Props {
  subject: SubjectMeta;
  topics: Topic[];
}

export function SubjectRoadmapClient({ subject, topics }: Props) {
  const { hydrated, getTopicStatus, isBookmarked, setTopicStatus, toggleBookmark } = useProgress();

  const masteredCount = hydrated
    ? topics.filter((t) => getTopicStatus(subject.id, t.slug) === "mastered").length
    : 0;

  return (
    <div className="max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <header className="pb-6 border-b border-border space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-mono text-ink-muted hover:text-ink"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Index
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <span style={{ color: subject.accentVar }}>
                <SubjectMark id={subject.id} className="w-6 h-6" />
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink tracking-tight">
                {subject.title}
              </h1>
            </div>
            <p className="text-sm text-ink-muted max-w-2xl leading-relaxed">
              {subject.description}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 font-mono text-xs">
            <span className="px-2.5 py-1.5 rounded-md border border-border bg-surface text-ink tabular-nums">
              {masteredCount}/{topics.length} done
            </span>
            <Link
              href={`/interview?subject=${subject.id}`}
              className="px-3 py-1.5 rounded-md bg-ink text-bg hover:opacity-90"
            >
              {subject.shortTitle} Interview Qs →
            </Link>
          </div>
        </div>
      </header>

      {/* Modules Table/List */}
      <div className="panel divide-y divide-border">
        {topics.map((t) => {
          const status = hydrated ? getTopicStatus(subject.id, t.slug) : "not-started";
          const isDone = status === "mastered";
          const bookmarked = hydrated ? isBookmarked(subject.id, t.slug) : false;

          return (
            <div
              key={t.slug}
              className="p-4 sm:p-5 flex items-start justify-between gap-4 hover:bg-surface-hover/40 transition-colors"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <button
                  type="button"
                  onClick={() =>
                    setTopicStatus(subject.id, t.slug, isDone ? "not-started" : "mastered")
                  }
                  aria-label={`Toggle mastery for ${t.title}`}
                  className={`mt-1 w-4 h-4 rounded-xs border flex items-center justify-center shrink-0 cursor-pointer ${
                    isDone
                      ? "border-transparent text-bg"
                      : "border-border-strong bg-bg hover:border-ink"
                  }`}
                  style={isDone ? { backgroundColor: subject.accentVar } : undefined}
                >
                  {isDone && <Check className="w-3 h-3" strokeWidth={2.5} />}
                </button>

                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-ink-muted">
                    <span>{String(t.order).padStart(2, "0")}</span>
                    <span>·</span>
                    <span>{t.readTimeMinutes}m</span>
                    <span>·</span>
                    <span>{t.yield}</span>
                    {t.simulatorId && (
                      <>
                        <span>·</span>
                        <span style={{ color: subject.accentVar }} className="font-semibold">
                          Includes Simulator
                        </span>
                      </>
                    )}
                  </div>

                  <Link
                    href={`/subjects/${subject.id}/${t.slug}`}
                    className="block font-display text-base sm:text-lg font-bold text-ink hover:underline"
                  >
                    {t.title}
                  </Link>
                  <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                    {renderRichText(t.subtitle)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleBookmark(subject.id, t.slug)}
                  className="p-1.5 rounded-md border border-border bg-bg text-ink-muted hover:text-ink cursor-pointer"
                  aria-label={`Bookmark ${t.title}`}
                >
                  {bookmarked ? (
                    <BookmarkCheck className="w-4 h-4" style={{ color: subject.accentVar }} />
                  ) : (
                    <Bookmark className="w-4 h-4" />
                  )}
                </button>
                <Link
                  href={`/subjects/${subject.id}/${t.slug}`}
                  className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-border bg-bg text-xs font-mono text-ink hover:border-border-strong"
                >
                  Read <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* References */}
      <section className="space-y-3">
        <h2 className="font-display text-base font-bold text-ink">
          Recommended {subject.shortTitle} References
        </h2>
        <div className="panel divide-y divide-border">
          {subject.references.map((ref) => (
            <a
              key={ref.title}
              href={ref.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-surface-hover/50 transition-colors"
            >
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-ink">{ref.title}</span>
                  <span className="font-mono text-[10px] text-ink-muted">{ref.kind}</span>
                </div>
                <p className="text-xs text-ink-muted">
                  {ref.authorOrSource} — {renderRichText(ref.focus)}
                </p>
              </div>
              <ExternalLink className="w-3.5 h-3.5 text-ink-muted shrink-0" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
