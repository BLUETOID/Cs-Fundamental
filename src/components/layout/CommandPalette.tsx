"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BookText, FlaskConical, MessageSquareQuote, Search, X } from "lucide-react";
import { SUBJECTS, SIMULATORS } from "@/content/subjects";
import { ALL_TOPICS, getAllInterviewQuestions } from "@/content";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

interface SearchResult {
  id: string;
  kind: "topic" | "lab" | "interview";
  title: string;
  subtitle: string;
  href: string;
  subjectShort: string;
  accentVar: string;
  searchText: string;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  if (!open) return null;
  return <CommandPaletteDialog onClose={onClose} />;
}

function CommandPaletteDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const index = useMemo<SearchResult[]>(() => {
    const items: SearchResult[] = [];

    for (const topic of ALL_TOPICS) {
      const sub = SUBJECTS[topic.subjectId];
      const headings = topic.blocks
        .filter((b) => b.type === "heading")
        .map((b) => (b.type === "heading" ? b.text : ""))
        .join(" ");
      items.push({
        id: `topic-${topic.subjectId}-${topic.slug}`,
        kind: "topic",
        title: topic.title,
        subtitle: topic.subtitle,
        href: `/subjects/${topic.subjectId}/${topic.slug}`,
        subjectShort: sub.shortTitle,
        accentVar: sub.accentVar,
        searchText: `${sub.title} ${sub.shortTitle} ${topic.title} ${topic.subtitle} ${headings} ${topic.summary}`.toLowerCase(),
      });
    }

    for (const lab of SIMULATORS) {
      const sub = SUBJECTS[lab.subjectId];
      items.push({
        id: `lab-${lab.id}`,
        kind: "lab",
        title: lab.title,
        subtitle: lab.concepts.join(" · "),
        href: `/labs?lab=${lab.id}`,
        subjectShort: sub.shortTitle,
        accentVar: sub.accentVar,
        searchText: `lab simulator interactive ${sub.shortTitle} ${lab.title} ${lab.description} ${lab.concepts.join(" ")}`.toLowerCase(),
      });
    }

    for (const q of getAllInterviewQuestions()) {
      const sub = SUBJECTS[q.subjectId];
      items.push({
        id: `iq-${q.id}`,
        kind: "interview",
        title: q.question,
        subtitle: `${q.difficulty} · ${q.topicTitle}`,
        href: `/interview?subject=${q.subjectId}&q=${encodeURIComponent(q.id)}`,
        subjectShort: sub.shortTitle,
        accentVar: sub.accentVar,
        searchText: `interview ${sub.shortTitle} ${q.topicTitle} ${q.question} ${q.answer}`.toLowerCase(),
      });
    }

    return items;
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return index.filter((item) => item.kind !== "interview").slice(0, 10);
    }
    const terms = q.split(/\s+/).filter(Boolean);
    return index
      .filter((item) => terms.every((t) => item.searchText.includes(t)))
      .slice(0, 14);
  }, [index, query]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const navigate = (href: string) => {
    onClose();
    router.push(href);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev - 1 + results.length) % results.length : 0));
    } else if (e.key === "Enter" && results[activeIndex]) {
      e.preventDefault();
      navigate(results[activeIndex].href);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] bg-black/50 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-lg border border-border-strong bg-surface shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <Search className="w-4 h-4 text-ink-muted shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Search topics, vtable, B+ tree, TCP, Banker's, interview Qs..."
            className="w-full bg-transparent text-sm text-ink placeholder:text-ink-faint focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-ink-muted hover:text-ink cursor-pointer"
            aria-label="Close search"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto divide-y divide-border/60">
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-ink-muted">
              No matching topics, labs, or interview questions found.
            </div>
          ) : (
            results.map((item, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => navigate(item.href)}
                  className={`w-full text-left px-4 py-2.5 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    selected ? "bg-surface-subtle" : "hover:bg-surface-subtle/60"
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="mt-0.5 text-ink-muted shrink-0">
                      {item.kind === "topic" && <BookText className="w-4 h-4" strokeWidth={1.6} />}
                      {item.kind === "lab" && <FlaskConical className="w-4 h-4" strokeWidth={1.6} />}
                      {item.kind === "interview" && (
                        <MessageSquareQuote className="w-4 h-4" strokeWidth={1.6} />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-ink truncate">{item.title}</div>
                      <div className="text-xs text-ink-muted truncate">{item.subtitle}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className="font-mono text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded border border-border"
                      style={{ color: item.accentVar }}
                    >
                      {item.subjectShort}
                    </span>
                    {selected && <ArrowRight className="w-3.5 h-3.5 text-ink-muted" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-border bg-surface-subtle flex items-center justify-between text-[11px] font-mono text-ink-muted">
          <span>↑↓ Navigate · ↵ Open · Esc Close</span>
          <span>{results.length} shown</span>
        </div>
      </div>
    </div>
  );
}
