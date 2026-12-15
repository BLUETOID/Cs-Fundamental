"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock,
  Columns2,
  ExternalLink,
  FlaskConical,
  Info,
  Lightbulb,
  Sigma,
} from "lucide-react";
import type { ContentBlock, SubjectMeta, Topic, TopicStatus } from "@/types/curriculum";
import { useProgress } from "@/lib/progress-store";
import { renderRichText } from "@/lib/rich-text";
import { CodeBlock } from "./CodeBlock";
import { TechnicalDiagram } from "@/components/diagrams/TechnicalDiagrams";
import { SimulatorEmbed } from "@/components/labs/SimulatorRegistry";

interface TopicReaderProps {
  subject: SubjectMeta;
  topic: Topic;
  allSubjectTopics: Topic[];
  prevTopic: Topic | null;
  nextTopic: Topic | null;
}

function StatusDot({ status, accentVar }: { status: TopicStatus; accentVar: string }) {
  if (status === "mastered") {
    return <CheckCircle2 className="w-3.5 h-3.5 shrink-0" style={{ color: accentVar }} />;
  }
  if (status === "learning") {
    return (
      <span
        className="w-2.5 h-2.5 rounded-full shrink-0 border-2"
        style={{ borderColor: accentVar, backgroundColor: "transparent" }}
      />
    );
  }
  return <Circle className="w-3 h-3 shrink-0 text-border-strong" />;
}

export function TopicReader({
  subject,
  topic,
  allSubjectTopics,
  prevTopic,
  nextTopic,
}: TopicReaderProps) {
  const {
    getTopicStatus,
    isBookmarked,
    setTopicStatus,
    toggleBookmark,
    markVisited,
    recordQuizScore,
  } = useProgress();

  const status = getTopicStatus(subject.id, topic.slug);
  const bookmarked = isBookmarked(subject.id, topic.slug);

  const [splitLabMode, setSplitLabMode] = useState(false);
  const [openQuestions, setOpenQuestions] = useState<Record<string, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    markVisited(subject.id, topic.slug);
  }, [markVisited, subject.id, topic.slug]);

  const headings = topic.blocks.filter(
    (b): b is Extract<ContentBlock, { type: "heading" }> => b.type === "heading"
  );

  const handleQuizSubmit = () => {
    setQuizSubmitted(true);
    let correct = 0;
    for (const q of topic.quiz) {
      if (quizAnswers[q.id] === q.correctIndex) correct++;
    }
    recordQuizScore(subject.id, topic.slug, correct, topic.quiz.length);
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Top Breadcrumb + Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-ink-muted">
          <Link href="/" className="hover:text-ink">
            Workspace
          </Link>
          <span>/</span>
          <Link
            href={`/subjects/${subject.id}`}
            className="hover:underline font-semibold"
            style={{ color: subject.accentVar }}
          >
            {subject.shortTitle}
          </Link>
          <span>/</span>
          <span className="text-ink-secondary">Module {String(topic.order).padStart(2, "0")}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {topic.simulatorId && (
            <button
              type="button"
              onClick={() => setSplitLabMode((s) => !s)}
              className={`hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono border transition-colors cursor-pointer ${
                splitLabMode
                  ? "bg-ink text-bg border-ink font-semibold"
                  : "bg-surface text-ink-secondary border-border hover:border-border-strong"
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              {splitLabMode ? "Exit Split Lab" : "Split View: Read + Lab"}
            </button>
          )}
          <button
            type="button"
            onClick={() => toggleBookmark(subject.id, topic.slug)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono border border-border bg-surface text-ink-secondary hover:border-border-strong cursor-pointer"
          >
            {bookmarked ? (
              <>
                <BookmarkCheck className="w-3.5 h-3.5" style={{ color: subject.accentVar }} />
                Flagged
              </>
            ) : (
              <>
                <Bookmark className="w-3.5 h-3.5" />
                Flag Revision
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Grid: Standard Reading Layout vs. Split-Pane Read + Lab Layout */}
      <div
        className={
          splitLabMode && topic.simulatorId
            ? "grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_520px] gap-6 items-start"
            : "grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_250px] gap-8 items-start"
        }
      >
        {/* Article Column */}
        <article className="min-w-0 bento-card p-6 sm:p-8 lg:p-10">
          {/* Header */}
          <header className="pb-6 mb-7 border-b border-border">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span
                className="font-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md border"
                style={{
                  color: subject.accentVar,
                  backgroundColor: subject.accentSoftVar,
                  borderColor: subject.accentBorderVar,
                }}
              >
                {topic.yield}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] px-2.5 py-0.5 rounded-md bg-surface-subtle text-ink-muted">
                <Clock className="w-3 h-3" />
                {topic.readTimeMinutes} min read
              </span>
              {topic.simulatorId && !splitLabMode && (
                <a
                  href="#interactive-lab"
                  className="inline-flex items-center gap-1 font-mono text-[11px] px-2.5 py-0.5 rounded-md border border-border bg-bg text-ink-secondary hover:border-border-strong"
                >
                  <FlaskConical className="w-3 h-3" style={{ color: subject.accentVar }} />
                  Interactive Lab Inside
                </a>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-bold tracking-tight text-ink leading-[1.15] mb-3">
              {topic.title}
            </h1>
            <p className="text-sm sm:text-base text-ink-muted leading-relaxed">
              {renderRichText(topic.subtitle)}
            </p>

            {/* Quick Mastery Pills */}
            <div className="flex flex-wrap items-center gap-2 mt-5 pt-4 border-t border-border/70">
              <span className="font-mono text-[11px] text-ink-muted mr-1">Status:</span>
              {(["not-started", "learning", "mastered"] as TopicStatus[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setTopicStatus(subject.id, topic.slug, s)}
                  className={`px-3 py-1 rounded-lg text-xs font-mono border transition-colors cursor-pointer ${
                    status === s
                      ? "bg-ink text-bg border-ink font-semibold"
                      : "bg-bg text-ink-muted border-border hover:border-border-strong hover:text-ink"
                  }`}
                >
                  {s === "not-started"
                    ? "Not Started"
                    : s === "learning"
                      ? "In Progress"
                      : "Mastered ✓"}
                </button>
              ))}
            </div>
          </header>

          {/* Content Blocks */}
          <div className="space-y-5 text-[15px] leading-[1.75] text-ink-secondary">
            {topic.blocks.map((block, idx) => {
              switch (block.type) {
                case "heading":
                  return block.level === 3 ? (
                    <h3
                      key={idx}
                      id={block.id}
                      className="scroll-mt-20 font-display text-lg font-bold text-ink pt-4 pb-0.5"
                    >
                      {renderRichText(block.text)}
                    </h3>
                  ) : (
                    <h2
                      key={idx}
                      id={block.id}
                      className="scroll-mt-20 font-display text-xl sm:text-2xl font-bold text-ink pt-6 pb-1.5 border-b border-border/70"
                    >
                      {renderRichText(block.text)}
                    </h2>
                  );

                case "prose":
                  return (
                    <div key={idx} className="space-y-3.5">
                      {block.paragraphs.map((p, pIdx) => (
                        <p key={pIdx}>{renderRichText(p)}</p>
                      ))}
                    </div>
                  );

                case "callout": {
                  const styles = {
                    intuition: {
                      icon: <Lightbulb className="w-4 h-4 shrink-0" />,
                      label: "Mental Model",
                      border: subject.accentVar,
                      bg: subject.accentSoftVar,
                    },
                    "interview-trap": {
                      icon: (
                        <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                      ),
                      label: "Interview Trap",
                      border: "#d97706",
                      bg: "var(--surface-subtle)",
                    },
                    formula: {
                      icon: <Sigma className="w-4 h-4 shrink-0" />,
                      label: "Key Formula",
                      border: "var(--brand)",
                      bg: "var(--surface-subtle)",
                    },
                    "worked-example": {
                      icon: <Calculator className="w-4 h-4 shrink-0" style={{ color: subject.accentVar }} />,
                      label: "Worked Placement Numerical",
                      border: subject.accentVar,
                      bg: "var(--bg)",
                    },
                    note: {
                      icon: <Info className="w-4 h-4 shrink-0 text-ink-muted" />,
                      label: "Engineering Note",
                      border: "var(--border-strong)",
                      bg: "var(--surface-subtle)",
                    },
                  }[block.variant];

                  return (
                    <div
                      key={idx}
                      className="my-6 rounded-xl border border-border border-l-4 p-4 sm:p-5"
                      style={{
                        borderLeftColor: styles.border,
                        backgroundColor: styles.bg,
                      }}
                    >
                      <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-ink font-bold mb-1.5">
                        {styles.icon}
                        <span>
                          {styles.label} — {renderRichText(block.title)}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-ink-secondary">
                        {renderRichText(block.body)}
                      </p>
                    </div>
                  );
                }

                case "table":
                  return (
                    <div
                      key={idx}
                      className="my-6 overflow-x-auto rounded-xl border border-border bg-bg"
                    >
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-border bg-surface-subtle">
                            {block.headers.map((h, hIdx) => (
                              <th
                                key={hIdx}
                                className="px-4 py-3 font-mono text-[11px] font-bold uppercase tracking-wider text-ink"
                              >
                                {renderRichText(h)}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/80 bg-surface">
                          {block.rows.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-surface-subtle/40">
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`px-4 py-3 align-top text-xs sm:text-sm ${
                                    cIdx === 0 ? "font-semibold text-ink" : "text-ink-secondary"
                                  }`}
                                >
                                  {renderRichText(cell)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {block.caption && (
                        <div className="px-4 py-2 text-xs font-mono text-ink-muted border-t border-border bg-surface-subtle/50">
                          {renderRichText(block.caption)}
                        </div>
                      )}
                    </div>
                  );

                case "code":
                  return (
                    <CodeBlock
                      key={idx}
                      code={block.code}
                      language={block.language}
                      title={block.title}
                      caption={block.caption}
                    />
                  );

                case "diagram":
                  return (
                    <TechnicalDiagram
                      key={idx}
                      diagramId={block.diagramId}
                      caption={block.caption}
                    />
                  );

                case "simulator":
                  // When Split View is active on desktop, the simulator lives in the sticky right pane
                  if (splitLabMode) {
                    return (
                      <div
                        key={idx}
                        className="my-6 rounded-xl border border-border bg-surface-subtle p-4 flex items-center justify-between text-xs font-mono text-ink-muted"
                      >
                        <span className="inline-flex items-center gap-2">
                          <FlaskConical className="w-4 h-4" style={{ color: subject.accentVar }} />
                          <span>
                            Interactive Lab ({block.title}) is pinned in the Split View panel →
                          </span>
                        </span>
                      </div>
                    );
                  }
                  return (
                    <section
                      key={idx}
                      id="interactive-lab"
                      className="scroll-mt-20 my-8 rounded-2xl border border-border-strong bg-bg overflow-hidden"
                    >
                      <div
                        className="px-5 py-3.5 border-b border-border flex flex-wrap items-center justify-between gap-2"
                        style={{ backgroundColor: subject.accentSoftVar }}
                      >
                        <div>
                          <div
                            className="font-mono text-[11px] uppercase tracking-wider font-bold flex items-center gap-1.5"
                            style={{ color: subject.accentVar }}
                          >
                            <FlaskConical className="w-3.5 h-3.5" />
                            Interactive Lab
                          </div>
                          <h3 className="font-display text-base font-bold text-ink mt-0.5">
                            {block.title}
                          </h3>
                        </div>
                        <p className="text-xs text-ink-muted max-w-md">{block.prompt}</p>
                      </div>
                      <div className="p-4 sm:p-5 bg-surface">
                        <SimulatorEmbed simulatorId={block.simulatorId} />
                      </div>
                    </section>
                  );

                case "key-points":
                  return (
                    <div
                      key={idx}
                      className="my-5 rounded-xl border border-border bg-bg p-4 sm:p-5"
                    >
                      {block.title && (
                        <h4 className="font-mono text-xs uppercase tracking-wider font-bold text-ink mb-3">
                          {renderRichText(block.title)}
                        </h4>
                      )}
                      <dl className="space-y-3 text-sm">
                        {block.items.map((item, iIdx) => (
                          <div key={iIdx} className="grid sm:grid-cols-[185px_1fr] gap-1 sm:gap-4">
                            <dt className="font-semibold text-ink">
                              {renderRichText(item.label)}
                            </dt>
                            <dd className="text-ink-secondary">{renderRichText(item.detail)}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  );
              }
            })}
          </div>

          {/* Interview Questions */}
          <section
            id="interview-questions"
            className="scroll-mt-20 mt-12 pt-8 border-t border-border"
          >
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-ink">
                How Interviewers Ask This
              </h2>
              <span className="font-mono text-xs text-ink-muted">
                {topic.interviewQuestions.length} questions
              </span>
            </div>
            <div className="space-y-3">
              {topic.interviewQuestions.map((iq) => {
                const isOpen = Boolean(openQuestions[iq.id]);
                return (
                  <div
                    key={iq.id}
                    className="rounded-xl border border-border bg-bg overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenQuestions((prev) => ({ ...prev, [iq.id]: !prev[iq.id] }))
                      }
                      className="w-full text-left px-4 py-3.5 flex items-start justify-between gap-4 hover:bg-surface-subtle/70 transition-colors cursor-pointer"
                    >
                      <div className="space-y-1">
                        <span className="inline-block font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md bg-surface border border-border text-ink-muted font-semibold">
                          {iq.difficulty}
                        </span>
                        <div className="text-sm sm:text-[15px] font-semibold text-ink leading-snug">
                          {renderRichText(iq.question)}
                        </div>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-ink-muted shrink-0 mt-1 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 pt-3 border-t border-border bg-surface space-y-3">
                        <p className="text-sm text-ink-secondary leading-relaxed">
                          {renderRichText(iq.answer)}
                        </p>
                        <div className="text-xs font-mono text-ink-muted bg-bg rounded-lg px-3 py-2.5 border border-border">
                          <span className="font-semibold text-ink">Interviewer signal: </span>
                          {renderRichText(iq.interviewerNote)}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Quick Self-Check Quiz */}
          {topic.quiz.length > 0 && (
            <section id="self-check" className="scroll-mt-20 mt-12 pt-8 border-t border-border">
              <div className="flex items-baseline justify-between mb-4">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-ink">
                  Quick Self-Check
                </h2>
                <span className="font-mono text-xs text-ink-muted">
                  Active recall · {topic.quiz.length} MCQs
                </span>
              </div>
              <div className="space-y-4">
                {topic.quiz.map((q, qIdx) => {
                  const chosen = quizAnswers[q.id];
                  return (
                    <div key={q.id} className="rounded-xl border border-border bg-bg p-4 sm:p-5">
                      <div className="text-sm font-semibold text-ink mb-3">
                        <span className="font-mono text-xs text-ink-muted mr-2">Q{qIdx + 1}.</span>
                        {renderRichText(q.question)}
                      </div>
                      <div className="space-y-2">
                        {q.options.map((opt, oIdx) => {
                          const isSelected = chosen === oIdx;
                          const isCorrect = oIdx === q.correctIndex;
                          let optionStyle =
                            "border-border bg-surface hover:border-border-strong text-ink-secondary";
                          if (quizSubmitted) {
                            if (isCorrect) {
                              optionStyle =
                                "border-emerald-600/60 bg-emerald-500/10 text-ink font-semibold";
                            } else if (isSelected && !isCorrect) {
                              optionStyle = "border-red-500/60 bg-red-500/10 text-ink";
                            }
                          } else if (isSelected) {
                            optionStyle = "border-ink bg-surface-subtle text-ink font-semibold";
                          }
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() => {
                                if (!quizSubmitted) {
                                  setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }));
                                }
                              }}
                              className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-sm transition-colors cursor-pointer ${optionStyle}`}
                            >
                              <span className="font-mono text-xs text-ink-muted mr-2.5">
                                {String.fromCharCode(65 + oIdx)}.
                              </span>
                              {renderRichText(opt)}
                            </button>
                          );
                        })}
                      </div>
                      {quizSubmitted && (
                        <div className="mt-3 text-xs text-ink-muted bg-surface rounded-lg p-3 border border-border leading-relaxed">
                          <span className="font-mono font-bold text-ink">Explanation: </span>
                          {renderRichText(q.explanation)}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 flex items-center gap-3">
                {!quizSubmitted ? (
                  <button
                    type="button"
                    onClick={handleQuizSubmit}
                    disabled={Object.keys(quizAnswers).length < topic.quiz.length}
                    className="px-4 py-2 rounded-xl bg-ink text-bg text-xs font-mono font-semibold hover:opacity-90 disabled:opacity-40 cursor-pointer"
                  >
                    Check Answers
                  </button>
                ) : (
                  <>
                    <span className="font-mono text-xs font-semibold text-ink">
                      Score:{" "}
                      {topic.quiz.filter((q) => quizAnswers[q.id] === q.correctIndex).length} /{" "}
                      {topic.quiz.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setQuizAnswers({});
                        setQuizSubmitted(false);
                      }}
                      className="px-3 py-1.5 rounded-xl border border-border bg-bg text-xs font-mono text-ink-muted hover:text-ink cursor-pointer"
                    >
                      Retake
                    </button>
                  </>
                )}
              </div>
            </section>
          )}

          {/* 60-Second Revision Card */}
          <section
            id="revision-card"
            className="scroll-mt-20 mt-12 rounded-2xl border border-border-strong bg-bg p-5 sm:p-6"
          >
            <div className="font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-1">
              60-Second Revision Card
            </div>
            <h2 className="font-display text-lg font-bold text-ink mb-3">
              Before Walking Into the Interview
            </h2>
            <ul className="space-y-2 text-sm text-ink-secondary">
              {topic.revisionBullets.map((b, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span
                    className="mt-2 w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: subject.accentVar }}
                  />
                  <span>{renderRichText(b)}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Study References for Deeper Reading */}
          <section className="mt-8 rounded-2xl border border-border bg-bg p-5 space-y-3">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider font-bold text-ink">
              <BookOpen className="w-3.5 h-3.5" style={{ color: subject.accentVar }} />
              Recommended {subject.shortTitle} References
            </div>
            <div className="grid sm:grid-cols-3 gap-2.5">
              {subject.references.map((ref) => (
                <a
                  key={ref.title}
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-border bg-surface p-3 hover:border-border-strong transition-colors group"
                >
                  <div className="flex items-center justify-between text-[10px] font-mono text-ink-muted mb-1">
                    <span style={{ color: subject.accentVar }} className="font-bold uppercase">
                      {ref.kind}
                    </span>
                    <ExternalLink className="w-3 h-3" />
                  </div>
                  <div className="text-xs font-bold text-ink group-hover:underline leading-snug">
                    {ref.title}
                  </div>
                  <div className="text-[11px] text-ink-muted mt-1 leading-snug">
                    {renderRichText(ref.focus)}
                  </div>
                </a>
              ))}
            </div>
          </section>

          {/* Prev / Next Navigation */}
          <nav className="mt-10 pt-6 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-4">
            {prevTopic ? (
              <Link
                href={`/subjects/${subject.id}/${prevTopic.slug}`}
                className="group p-4 rounded-xl border border-border bg-bg hover:border-border-strong transition-colors"
              >
                <div className="text-xs font-mono text-ink-muted flex items-center gap-1 mb-1">
                  <ArrowLeft className="w-3 h-3" />
                  Previous Module
                </div>
                <div className="font-display text-sm font-bold text-ink group-hover:underline">
                  {prevTopic.title}
                </div>
              </Link>
            ) : (
              <div />
            )}
            {nextTopic ? (
              <Link
                href={`/subjects/${subject.id}/${nextTopic.slug}`}
                className="group p-4 rounded-xl border border-border bg-bg hover:border-border-strong transition-colors text-right"
              >
                <div className="text-xs font-mono text-ink-muted flex items-center justify-end gap-1 mb-1">
                  Next Module
                  <ArrowRight className="w-3 h-3" />
                </div>
                <div className="font-display text-sm font-bold text-ink group-hover:underline">
                  {nextTopic.title}
                </div>
              </Link>
            ) : (
              <Link
                href={`/subjects/${subject.id}`}
                className="group p-4 rounded-xl border border-border bg-bg hover:border-border-strong transition-colors text-right"
              >
                <div className="text-xs font-mono text-ink-muted flex items-center justify-end gap-1 mb-1">
                  Subject Complete
                  <ArrowRight className="w-3 h-3" />
                </div>
                <div className="font-display text-sm font-bold text-ink group-hover:underline">
                  Back to {subject.shortTitle} Syllabus
                </div>
              </Link>
            )}
          </nav>
        </article>

        {/* Right Pane: Either Sticky Split-View Simulator OR Sticky TOC + Subject Modules */}
        {splitLabMode && topic.simulatorId ? (
          <aside className="hidden xl:block sticky top-6 bento-card overflow-hidden max-h-[calc(100vh-3rem)] overflow-y-auto">
            <div
              className="px-4 py-3 border-b border-border flex items-center justify-between"
              style={{ backgroundColor: subject.accentSoftVar }}
            >
              <span
                className="font-mono text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5"
                style={{ color: subject.accentVar }}
              >
                <FlaskConical className="w-3.5 h-3.5" />
                Live Split-Pane Lab
              </span>
              <button
                type="button"
                onClick={() => setSplitLabMode(false)}
                className="font-mono text-[11px] text-ink-muted hover:text-ink cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="p-4">
              <SimulatorEmbed simulatorId={topic.simulatorId} />
            </div>
          </aside>
        ) : (
          <aside className="hidden xl:block sticky top-6 space-y-5">
            {/* On this page */}
            <div className="bento-card p-4 space-y-2.5">
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-faint">
                On This Page
              </div>
              <nav className="space-y-1.5 text-xs">
                {headings.map((h) => (
                  <a
                    key={h.id}
                    href={`#${h.id}`}
                    className={`block text-ink-muted hover:text-ink transition-colors leading-snug ${
                      h.level === 3 ? "pl-3 text-[11px]" : ""
                    }`}
                  >
                    {renderRichText(h.text)}
                  </a>
                ))}
                {topic.simulatorId && (
                  <a
                    href="#interactive-lab"
                    className="block font-semibold hover:underline pt-1"
                    style={{ color: subject.accentVar }}
                  >
                    Interactive Lab
                  </a>
                )}
                <a href="#interview-questions" className="block text-ink-muted hover:text-ink">
                  Interview Questions
                </a>
                <a href="#self-check" className="block text-ink-muted hover:text-ink">
                  Quick Self-Check
                </a>
                <a href="#revision-card" className="block text-ink-muted hover:text-ink">
                  60-Second Revision
                </a>
              </nav>
            </div>

            {/* Subject Syllabus Quick Switcher */}
            <div className="bento-card p-4 space-y-2.5">
              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-ink-faint">
                {subject.shortTitle} Modules
              </div>
              <div className="space-y-1">
                {allSubjectTopics.map((t) => {
                  const active = t.slug === topic.slug;
                  const tStatus = getTopicStatus(subject.id, t.slug);
                  return (
                    <Link
                      key={t.slug}
                      href={`/subjects/${subject.id}/${t.slug}`}
                      className={`flex items-start gap-2 px-2 py-1.5 rounded-lg text-xs transition-colors ${
                        active
                          ? "bg-surface-subtle text-ink font-semibold"
                          : "text-ink-muted hover:text-ink hover:bg-surface-subtle/50"
                      }`}
                    >
                      <span className="mt-0.5">
                        <StatusDot status={tStatus} accentVar={subject.accentVar} />
                      </span>
                      <span className="leading-snug line-clamp-2">{t.title}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
