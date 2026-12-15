"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import type { SimulatorId, SubjectId } from "@/types/curriculum";
import { SIMULATORS, SUBJECT_LIST, SUBJECTS } from "@/content/subjects";
import { SimulatorEmbed } from "@/components/labs/SimulatorRegistry";

function LabsWorkbenchContent() {
  const searchParams = useSearchParams();
  const initialLabParam = searchParams.get("lab") as SimulatorId | null;
  const validInitial =
    initialLabParam && SIMULATORS.some((s) => s.id === initialLabParam)
      ? initialLabParam
      : SIMULATORS[0].id;

  const [subjectFilter, setSubjectFilter] = useState<SubjectId | "all">("all");
  const [selectedLabId, setSelectedLabId] = useState<SimulatorId>(validInitial);

  const visibleLabs =
    subjectFilter === "all"
      ? SIMULATORS
      : SIMULATORS.filter((l) => l.subjectId === subjectFilter);

  const activeLab =
    visibleLabs.find((l) => l.id === selectedLabId) ?? visibleLabs[0] ?? SIMULATORS[0];
  const activeSub = SUBJECTS[activeLab.subjectId];

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <header className="pb-5 border-b border-border flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink tracking-tight">
            Interactive Simulators
          </h1>
          <p className="text-sm text-ink-muted">
            Select a module to inspect scheduling, page faults, ACID isolation, B+ trees, TCP,
            CIDR, and C++ memory.
          </p>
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
            All ({SIMULATORS.length})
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
        </div>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-[270px_minmax(0,1fr)] gap-5 items-start">
        {/* Flat Lab Selector */}
        <div className="panel divide-y divide-border overflow-hidden">
          {visibleLabs.map((lab) => {
            const sub = SUBJECTS[lab.subjectId];
            const isSelected = lab.id === activeLab.id;
            return (
              <button
                key={lab.id}
                type="button"
                onClick={() => setSelectedLabId(lab.id)}
                className={`w-full text-left px-3.5 py-3 transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-surface-subtle text-ink border-l-2"
                    : "bg-surface text-ink-secondary hover:bg-surface-hover/60"
                }`}
                style={isSelected ? { borderLeftColor: sub.accentVar } : undefined}
              >
                <div className="flex items-center justify-between font-mono text-[10px] mb-0.5">
                  <span style={{ color: sub.accentVar }} className="font-semibold uppercase">
                    {sub.shortTitle}
                  </span>
                  <span className="text-ink-faint">{lab.concepts[0]}</span>
                </div>
                <div className="text-xs font-semibold text-ink">{lab.shortTitle}</div>
              </button>
            );
          })}
        </div>

        {/* Active Stage */}
        <section className="panel overflow-hidden">
          <div className="px-5 py-4 border-b border-border bg-surface-subtle/60 flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div
                className="font-mono text-[11px] font-semibold uppercase"
                style={{ color: activeSub.accentVar }}
              >
                {activeSub.title}
              </div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-ink">
                {activeLab.title}
              </h2>
              <p className="text-xs text-ink-muted max-w-2xl">{activeLab.description}</p>
            </div>
            <Link
              href={`/subjects/${activeLab.subjectId}/${activeLab.topicSlug}`}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-border bg-bg text-xs font-mono text-ink hover:border-border-strong shrink-0"
            >
              Read notes
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="p-5">
            <SimulatorEmbed simulatorId={activeLab.id} />
          </div>
        </section>
      </div>
    </div>
  );
}

export default function LabsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-[1240px] mx-auto px-6 py-10 font-mono text-xs text-ink-muted">
          Loading simulators...
        </div>
      }
    >
      <LabsWorkbenchContent />
    </Suspense>
  );
}
