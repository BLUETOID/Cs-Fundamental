"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Download,
  FlaskConical,
  HardDrive,
  Menu,
  MessageSquare,
  Moon,
  Search,
  Sun,
  Upload,
  X,
} from "lucide-react";
import { CommandPalette } from "./CommandPalette";
import { SubjectMark } from "@/components/icons/SubjectMark";
import { useTheme } from "@/lib/theme-provider";
import { useProgress } from "@/lib/progress-store";
import { SUBJECT_LIST } from "@/content/subjects";
import { getSubjectTopics } from "@/content";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { hydrated, getTopicStatus, exportJson, importJson, resetAll } = useProgress();

  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [importText, setImportText] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleDownload = () => {
    const data = exportJson();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cs-fieldnotes-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback("Saved.");
  };

  const handleImport = () => {
    const res = importJson(importText);
    if (res.ok) {
      setFeedback("Restored.");
      setImportText("");
    } else {
      setFeedback(res.error ?? "Invalid JSON.");
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-sidebar border-r border-border">
      {/* Brand */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-border shrink-0">
        <Link
          href="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-2 text-ink"
        >
          <span className="font-mono text-xs font-bold px-1.5 py-0.5 rounded bg-ink text-bg">
            CS
          </span>
          <span className="font-display text-sm font-bold tracking-tight">FieldNotes</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1 text-ink-muted hover:text-ink cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Search */}
      <div className="p-3 border-b border-border">
        <button
          type="button"
          onClick={() => {
            setMobileMenuOpen(false);
            setSearchOpen(true);
          }}
          className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md border border-border bg-bg text-xs text-ink-muted hover:border-border-strong hover:text-ink transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <Search className="w-3.5 h-3.5" strokeWidth={1.6} />
            Search...
          </span>
          <kbd className="font-mono text-[10px] text-ink-faint">⌘K</kbd>
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-5">
        <div className="space-y-0.5">
          {[
            { href: "/", label: "Index", icon: BookOpen, match: (p: string) => p === "/" },
            {
              href: "/labs",
              label: "Simulators",
              count: "8",
              icon: FlaskConical,
              match: (p: string) => p.startsWith("/labs"),
            },
            {
              href: "/interview",
              label: "Interview Q&A",
              icon: MessageSquare,
              match: (p: string) => p.startsWith("/interview"),
            },
          ].map((item) => {
            const active = item.match(pathname);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between px-2.5 py-1.5 rounded-md text-[13px] transition-colors ${
                  active
                    ? "bg-surface text-ink font-semibold border border-border"
                    : "text-ink-secondary hover:bg-surface/50 hover:text-ink border border-transparent"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Icon className="w-3.5 h-3.5" strokeWidth={1.6} />
                  {item.label}
                </span>
                {item.count && (
                  <span className="font-mono text-[11px] text-ink-muted">{item.count}</span>
                )}
              </Link>
            );
          })}
        </div>

        <div>
          <div className="px-2.5 mb-1.5 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
            Subjects
          </div>
          <div className="space-y-0.5">
            {SUBJECT_LIST.map((sub) => {
              const active = pathname.startsWith(`/subjects/${sub.id}`);
              const topics = getSubjectTopics(sub.id);
              const done = hydrated
                ? topics.filter((t) => getTopicStatus(sub.id, t.slug) === "mastered").length
                : 0;

              return (
                <Link
                  key={sub.id}
                  href={`/subjects/${sub.id}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-md text-[13px] transition-colors ${
                    active
                      ? "bg-surface text-ink font-semibold border border-border"
                      : "text-ink-secondary hover:bg-surface/50 hover:text-ink border border-transparent"
                  }`}
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <span style={{ color: sub.accentVar }} className="shrink-0">
                      <SubjectMark id={sub.id} className="w-4 h-4" />
                    </span>
                    <span className="truncate">{sub.shortTitle}</span>
                  </span>
                  <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                    {done}/{topics.length}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Bottom Controls */}
      <div className="p-3 border-t border-border grid grid-cols-2 gap-2 shrink-0">
        <button
          type="button"
          onClick={toggleTheme}
          title="Switch between Warm Stone and Muted Dusk mid-tone palettes"
          className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md border border-border bg-bg text-xs font-mono text-ink-secondary hover:text-ink hover:border-border-strong transition-colors cursor-pointer"
        >
          {theme === "dusk" ? (
            <>
              <Sun className="w-3.5 h-3.5" strokeWidth={1.6} />
              Stone
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5" strokeWidth={1.6} />
              Dusk
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => {
            setFeedback(null);
            setBackupOpen(true);
          }}
          className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md border border-border bg-bg text-xs font-mono text-ink-secondary hover:text-ink hover:border-border-strong transition-colors cursor-pointer"
        >
          <HardDrive className="w-3.5 h-3.5" strokeWidth={1.6} />
          Backup
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-bg text-ink">
      <aside className="hidden lg:block w-[228px] shrink-0 sticky top-0 h-screen z-30">
        {sidebarContent}
      </aside>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-black/40"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="w-[248px] h-full" onClick={(e) => e.stopPropagation()}>
            {sidebarContent}
          </div>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 h-12 px-4 flex items-center justify-between border-b border-border bg-sidebar">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="p-1.5 -ml-1 text-ink cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <Link href="/" className="font-display font-bold text-sm text-ink">
              CS.FieldNotes
            </Link>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="p-1.5 rounded border border-border bg-bg text-ink-muted cursor-pointer"
              aria-label="Search"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="px-2 py-1 rounded border border-border bg-bg text-[11px] font-mono text-ink cursor-pointer"
            >
              {theme === "dusk" ? "Stone" : "Dusk"}
            </button>
          </div>
        </header>

        <main className="flex-1 min-w-0">{children}</main>
      </div>

      {/* Backup Modal */}
      {backupOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setBackupOpen(false)}
        >
          <div className="w-full max-w-md panel p-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-base font-bold">Progress Backup (JSON)</h2>
              <button
                type="button"
                onClick={() => setBackupOpen(false)}
                className="p-1 text-ink-muted hover:text-ink cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-ink-muted mb-3 leading-relaxed">
              Progress is stored in browser localStorage. Export or paste JSON below to transfer
              between machines.
            </p>
            <div className="flex items-center gap-2 mb-4">
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-ink text-bg text-xs font-mono cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAll();
                  setFeedback("Cleared.");
                }}
                className="px-3 py-1.5 rounded-md border border-border bg-bg text-xs font-mono text-ink-muted hover:text-ink cursor-pointer"
              >
                Reset
              </button>
            </div>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              rows={4}
              placeholder="Paste exported JSON..."
              className="w-full rounded-md border border-border bg-bg p-2.5 font-mono text-xs text-ink focus:outline-none focus:border-border-strong mb-2.5"
            />
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={handleImport}
                disabled={!importText.trim()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border-strong bg-surface-subtle text-xs font-mono text-ink disabled:opacity-40 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                Import
              </button>
              {feedback && <span className="text-xs font-mono text-ink-muted">{feedback}</span>}
            </div>
          </div>
        </div>
      )}

      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
