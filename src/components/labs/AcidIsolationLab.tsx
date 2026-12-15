"use client";

import React, { useState } from "react";

type IsolationLevel =
  | "READ_UNCOMMITTED"
  | "READ_COMMITTED"
  | "REPEATABLE_READ"
  | "SERIALIZABLE";

type ScenarioId = "dirty-read" | "non-repeatable" | "phantom";

interface ScenarioSpec {
  id: ScenarioId;
  label: string;
  description: string;
  timeline: { step: number; tx: "T1" | "T2"; action: string }[];
  outcomes: Record<IsolationLevel, { prevented: boolean; explanation: string }>;
}

const LEVELS: { id: IsolationLevel; label: string }[] = [
  { id: "READ_UNCOMMITTED", label: "Read Uncommitted" },
  { id: "READ_COMMITTED", label: "Read Committed" },
  { id: "REPEATABLE_READ", label: "Repeatable Read" },
  { id: "SERIALIZABLE", label: "Serializable" },
];

const SCENARIOS: ScenarioSpec[] = [
  {
    id: "dirty-read",
    label: "Dirty Read",
    description: "T1 reads uncommitted balance modified by T2, which later rolls back.",
    timeline: [
      { step: 1, tx: "T2", action: "BEGIN; UPDATE accounts SET bal = 500 WHERE id = 1; (was 1000)" },
      { step: 2, tx: "T1", action: "BEGIN; SELECT bal FROM accounts WHERE id = 1;" },
      { step: 3, tx: "T2", action: "ROLLBACK; -- Balance reverts to 1000!" },
      { step: 4, tx: "T1", action: "Uses bal to approve payment & COMMIT;" },
    ],
    outcomes: {
      READ_UNCOMMITTED: {
        prevented: false,
        explanation: "ANOMALY OCCURS: T1 reads 500 (uncommitted). After T2 rolls back, T1 acted on data that never existed.",
      },
      READ_COMMITTED: {
        prevented: true,
        explanation: "PREVENTED: T1 only sees committed versions (via MVCC snapshot or shared read lock) and reads 1000.",
      },
      REPEATABLE_READ: {
        prevented: true,
        explanation: "PREVENTED: T1 reads from its transaction-start snapshot and sees 1000.",
      },
      SERIALIZABLE: {
        prevented: true,
        explanation: "PREVENTED: Strict locking / SSI blocks T1 from observing uncommitted writes.",
      },
    },
  },
  {
    id: "non-repeatable",
    label: "Non-Repeatable Read",
    description: "T1 reads the same row twice and gets two different values because T2 committed in between.",
    timeline: [
      { step: 1, tx: "T1", action: "BEGIN; SELECT bal FROM accounts WHERE id = 1; -> 1000" },
      { step: 2, tx: "T2", action: "BEGIN; UPDATE accounts SET bal = 700 WHERE id = 1; COMMIT;" },
      { step: 3, tx: "T1", action: "SELECT bal FROM accounts WHERE id = 1; -- Same query again!" },
    ],
    outcomes: {
      READ_UNCOMMITTED: {
        prevented: false,
        explanation: "ANOMALY OCCURS: Second SELECT in T1 returns 700 instead of 1000.",
      },
      READ_COMMITTED: {
        prevented: false,
        explanation: "ANOMALY OCCURS: Each statement in Read Committed gets a fresh snapshot, so T1 sees 1000 then 700.",
      },
      REPEATABLE_READ: {
        prevented: true,
        explanation: "PREVENTED: T1 holds a stable transaction-level snapshot (MVCC) or read lock, seeing 1000 both times.",
      },
      SERIALIZABLE: {
        prevented: true,
        explanation: "PREVENTED: Execution is guaranteed equivalent to a serial order (T1 then T2, or T2 then T1).",
      },
    },
  },
  {
    id: "phantom",
    label: "Phantom Read",
    description: "T1 runs a range query twice; T2 inserts a new matching row in between.",
    timeline: [
      { step: 1, tx: "T1", action: "BEGIN; SELECT COUNT(*) FROM orders WHERE amt > 500; -> 4 rows" },
      { step: 2, tx: "T2", action: "BEGIN; INSERT INTO orders(amt) VALUES (900); COMMIT;" },
      { step: 3, tx: "T1", action: "SELECT COUNT(*) FROM orders WHERE amt > 500; -- Re-run range query" },
    ],
    outcomes: {
      READ_UNCOMMITTED: {
        prevented: false,
        explanation: "ANOMALY OCCURS: T1 sees a new 'phantom' row (count becomes 5).",
      },
      READ_COMMITTED: {
        prevented: false,
        explanation: "ANOMALY OCCURS: T2's newly committed row appears in T1's second range query.",
      },
      REPEATABLE_READ: {
        prevented: false,
        explanation: "POSSIBLE (SQL Standard): Row locks alone don't lock gaps for new inserts. Note: Postgres MVCC prevents phantoms here, MySQL InnoDB uses Next-Key Gap Locks.",
      },
      SERIALIZABLE: {
        prevented: true,
        explanation: "PREVENTED: Predicate/range locks or Serializable Snapshot Isolation (SSI) prevent phantom rows.",
      },
    },
  },
];

export function AcidIsolationLab() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>("non-repeatable");
  const [level, setLevel] = useState<IsolationLevel>("READ_COMMITTED");

  const scenario = SCENARIOS.find((s) => s.id === scenarioId)!;
  const outcome = scenario.outcomes[level];

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-1.5">
            1. Select Concurrency Scenario
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SCENARIOS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setScenarioId(s.id)}
                className={`px-2.5 py-1.5 rounded text-xs font-mono border cursor-pointer ${
                  scenarioId === s.id
                    ? "bg-ink text-bg border-ink font-semibold"
                    : "bg-bg text-ink-muted border-border hover:border-border-strong"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="font-mono text-[11px] uppercase tracking-wider text-ink-muted mb-1.5">
            2. Set SQL Isolation Level
          </div>
          <div className="flex flex-wrap gap-1.5">
            {LEVELS.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLevel(l.id)}
                className={`px-2.5 py-1.5 rounded text-xs font-mono border cursor-pointer ${
                  level === l.id
                    ? "bg-[var(--accent-dbms)] text-white border-transparent font-semibold"
                    : "bg-bg text-ink-muted border-border hover:border-border-strong"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interleaved Timeline */}
      <div className="rounded-md border border-border bg-bg p-3.5 space-y-2">
        <div className="text-xs text-ink-muted mb-2">{scenario.description}</div>
        {scenario.timeline.map((row) => (
          <div
            key={row.step}
            className="flex items-start gap-3 font-mono text-xs p-2 rounded bg-surface border border-border/70"
          >
            <span className="text-ink-faint w-10 shrink-0">t={row.step}</span>
            <span
              className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                row.tx === "T1"
                  ? "bg-blue-500/15 text-blue-700 dark:text-blue-300"
                  : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
              }`}
            >
              {row.tx}
            </span>
            <span className="text-ink break-all">{row.action}</span>
          </div>
        ))}
      </div>

      {/* Verdict */}
      <div
        className={`rounded-md border p-3.5 text-xs leading-relaxed ${
          outcome.prevented
            ? "border-emerald-600/40 bg-emerald-500/10 text-ink"
            : "border-amber-600/50 bg-amber-500/10 text-ink"
        }`}
      >
        <div className="font-mono font-bold uppercase tracking-wider mb-1">
          {outcome.prevented ? "SAFE — Anomaly Prevented" : "VULNERABLE — Anomaly Possible"}
        </div>
        <div>{outcome.explanation}</div>
      </div>
    </div>
  );
}
