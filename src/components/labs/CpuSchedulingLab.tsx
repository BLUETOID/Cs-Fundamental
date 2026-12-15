"use client";

import React, { useMemo, useState } from "react";
import { Plus, RotateCcw, Trash2 } from "lucide-react";

type Algo = "FCFS" | "SJF" | "SRTF" | "RR" | "PRIORITY";

interface ProcInput {
  id: string;
  arrival: number;
  burst: number;
  priority: number;
}

interface GanttSlice {
  pid: string;
  start: number;
  end: number;
}

interface ProcMetric {
  id: string;
  arrival: number;
  burst: number;
  completion: number;
  turnaround: number;
  waiting: number;
  response: number;
}

const DEFAULT_PROCS: ProcInput[] = [
  { id: "P1", arrival: 0, burst: 6, priority: 2 },
  { id: "P2", arrival: 1, burst: 3, priority: 1 },
  { id: "P3", arrival: 2, burst: 8, priority: 3 },
  { id: "P4", arrival: 3, burst: 2, priority: 2 },
];

const PROC_COLORS: Record<string, string> = {
  P1: "#c2410c",
  P2: "#1d4ed8",
  P3: "#15803d",
  P4: "#b45309",
  P5: "#7e22ce",
  P6: "#0f766e",
  IDLE: "#71717a",
};

function runSimulation(procs: ProcInput[], algo: Algo, quantum: number) {
  if (procs.length === 0) {
    return { slices: [] as GanttSlice[], metrics: [] as ProcMetric[], contextSwitches: 0 };
  }

  const remaining = new Map<string, number>();
  const firstRun = new Map<string, number>();
  const completion = new Map<string, number>();
  procs.forEach((p) => remaining.set(p.id, Math.max(1, p.burst)));

  const slices: GanttSlice[] = [];
  const pushSlice = (pid: string, start: number, end: number) => {
    if (end <= start) return;
    const prev = slices[slices.length - 1];
    if (prev && prev.pid === pid && prev.end === start) {
      prev.end = end;
    } else {
      slices.push({ pid, start, end });
    }
  };

  let t = 0;
  let completed = 0;
  const n = procs.length;

  if (algo === "RR") {
    const queue: string[] = [];
    const arrived = new Set<string>();
    const enqueueArrivals = (time: number) => {
      procs
        .filter((p) => p.arrival <= time && !arrived.has(p.id))
        .sort((a, b) => a.arrival - b.arrival || a.id.localeCompare(b.id))
        .forEach((p) => {
          arrived.add(p.id);
          queue.push(p.id);
        });
    };

    enqueueArrivals(0);
    let guard = 0;
    while (completed < n && guard < 400) {
      guard++;
      if (queue.length === 0) {
        const nextArrival = Math.min(
          ...procs.filter((p) => !arrived.has(p.id)).map((p) => p.arrival)
        );
        pushSlice("IDLE", t, nextArrival);
        t = nextArrival;
        enqueueArrivals(t);
        continue;
      }
      const pid = queue.shift()!;
      const rem = remaining.get(pid)!;
      if (!firstRun.has(pid)) firstRun.set(pid, t);
      const runFor = Math.min(rem, Math.max(1, quantum));
      pushSlice(pid, t, t + runFor);
      t += runFor;
      remaining.set(pid, rem - runFor);
      enqueueArrivals(t);
      if (rem - runFor > 0) {
        queue.push(pid);
      } else {
        completion.set(pid, t);
        completed++;
      }
    }
  } else if (algo === "SRTF") {
    let guard = 0;
    while (completed < n && guard < 400) {
      guard++;
      const ready = procs.filter((p) => p.arrival <= t && (remaining.get(p.id) ?? 0) > 0);
      if (ready.length === 0) {
        const nextArrival = Math.min(
          ...procs.filter((p) => (remaining.get(p.id) ?? 0) > 0).map((p) => p.arrival)
        );
        pushSlice("IDLE", t, nextArrival);
        t = nextArrival;
        continue;
      }
      ready.sort(
        (a, b) =>
          (remaining.get(a.id) ?? 0) - (remaining.get(b.id) ?? 0) ||
          a.arrival - b.arrival ||
          a.id.localeCompare(b.id)
      );
      const chosen = ready[0];
      if (!firstRun.has(chosen.id)) firstRun.set(chosen.id, t);
      pushSlice(chosen.id, t, t + 1);
      t += 1;
      const nextRem = (remaining.get(chosen.id) ?? 1) - 1;
      remaining.set(chosen.id, nextRem);
      if (nextRem === 0) {
        completion.set(chosen.id, t);
        completed++;
      }
    }
  } else {
    // Non-preemptive: FCFS, SJF, PRIORITY (lower number = higher priority)
    let guard = 0;
    while (completed < n && guard < 400) {
      guard++;
      const ready = procs.filter((p) => p.arrival <= t && (remaining.get(p.id) ?? 0) > 0);
      if (ready.length === 0) {
        const nextArrival = Math.min(
          ...procs.filter((p) => (remaining.get(p.id) ?? 0) > 0).map((p) => p.arrival)
        );
        pushSlice("IDLE", t, nextArrival);
        t = nextArrival;
        continue;
      }
      ready.sort((a, b) => {
        if (algo === "SJF") return a.burst - b.burst || a.arrival - b.arrival;
        if (algo === "PRIORITY") return a.priority - b.priority || a.arrival - b.arrival;
        return a.arrival - b.arrival || a.id.localeCompare(b.id);
      });
      const chosen = ready[0];
      firstRun.set(chosen.id, t);
      pushSlice(chosen.id, t, t + chosen.burst);
      t += chosen.burst;
      remaining.set(chosen.id, 0);
      completion.set(chosen.id, t);
      completed++;
    }
  }

  const metrics: ProcMetric[] = procs.map((p) => {
    const ct = completion.get(p.id) ?? p.arrival + p.burst;
    const tat = ct - p.arrival;
    const wt = tat - p.burst;
    const rt = (firstRun.get(p.id) ?? p.arrival) - p.arrival;
    return {
      id: p.id,
      arrival: p.arrival,
      burst: p.burst,
      completion: ct,
      turnaround: tat,
      waiting: wt,
      response: rt,
    };
  });

  const nonIdle = slices.filter((s) => s.pid !== "IDLE");
  const contextSwitches = Math.max(0, nonIdle.length - 1);

  return { slices, metrics, contextSwitches };
}

export function CpuSchedulingLab() {
  const [algo, setAlgo] = useState<Algo>("RR");
  const [quantum, setQuantum] = useState(2);
  const [procs, setProcs] = useState<ProcInput[]>(DEFAULT_PROCS);

  const { slices, metrics, contextSwitches } = useMemo(
    () => runSimulation(procs, algo, quantum),
    [procs, algo, quantum]
  );

  const totalTime = slices.length ? slices[slices.length - 1].end : 1;
  const avgWT = metrics.length
    ? (metrics.reduce((s, m) => s + m.waiting, 0) / metrics.length).toFixed(2)
    : "0.00";
  const avgTAT = metrics.length
    ? (metrics.reduce((s, m) => s + m.turnaround, 0) / metrics.length).toFixed(2)
    : "0.00";
  const avgRT = metrics.length
    ? (metrics.reduce((s, m) => s + m.response, 0) / metrics.length).toFixed(2)
    : "0.00";

  const updateProc = (idx: number, field: keyof Omit<ProcInput, "id">, val: number) => {
    setProcs((prev) =>
      prev.map((p, i) =>
        i === idx
          ? { ...p, [field]: Math.max(field === "burst" ? 1 : 0, Math.min(20, val)) }
          : p
      )
    );
  };

  const addProc = () => {
    if (procs.length >= 6) return;
    setProcs((prev) => [
      ...prev,
      { id: `P${prev.length + 1}`, arrival: prev.length, burst: 4, priority: 2 },
    ]);
  };

  const removeProc = (idx: number) => {
    if (procs.length <= 2) return;
    setProcs((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-5">
      {/* Algorithm Selector & Quantum */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["FCFS", "SJF", "SRTF", "RR", "PRIORITY"] as Algo[]).map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setAlgo(a)}
              className={`px-3 py-1.5 rounded text-xs font-mono border transition-colors cursor-pointer ${
                algo === a
                  ? "bg-ink text-bg border-ink font-semibold"
                  : "bg-bg text-ink-muted border-border hover:border-border-strong hover:text-ink"
              }`}
            >
              {a === "PRIORITY" ? "Priority (NP)" : a}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {algo === "RR" && (
            <label className="flex items-center gap-2 text-xs font-mono text-ink-secondary">
              <span>Quantum:</span>
              <input
                type="range"
                min={1}
                max={6}
                value={quantum}
                onChange={(e) => setQuantum(Number(e.target.value))}
                className="w-20 accent-[var(--accent-os)]"
              />
              <span className="w-5 text-center font-semibold text-ink tabular-nums">
                {quantum}
              </span>
            </label>
          )}
          <button
            type="button"
            onClick={() => {
              setProcs(DEFAULT_PROCS);
              setQuantum(2);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-border text-xs font-mono text-ink-muted hover:text-ink cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>
      </div>

      {/* Gantt Chart */}
      <div className="rounded-md border border-border bg-bg p-4">
        <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted mb-2.5">
          <span>CPU EXECUTION TIMELINE (GANTT CHART)</span>
          <span className="tabular-nums">Total Time: {totalTime} ms</span>
        </div>
        <div className="flex w-full h-11 rounded overflow-hidden border border-border-strong bg-surface-subtle">
          {slices.map((s, idx) => {
            const widthPct = ((s.end - s.start) / totalTime) * 100;
            const bg = PROC_COLORS[s.pid] ?? "#52525b";
            return (
              <div
                key={`${s.pid}-${idx}`}
                style={{ width: `${widthPct}%`, backgroundColor: bg }}
                title={`${s.pid}: ${s.start} → ${s.end}`}
                className="h-full flex items-center justify-center text-white font-mono text-xs font-semibold border-r border-white/25 last:border-r-0 overflow-hidden transition-all"
              >
                {widthPct >= 6 ? s.pid : ""}
              </div>
            );
          })}
        </div>
        {/* Tick Labels — skip dense intermediate ticks so numbers never collide */}
        <div className="relative h-5 mt-1.5 font-mono text-[10px] text-ink-muted tabular-nums">
          <span className="absolute left-0">0</span>
          {slices.map((s, idx) => {
            const leftPct = (s.end / totalTime) * 100;
            const isLast = idx === slices.length - 1;
            const prevPct = idx > 0 ? (slices[idx - 1].end / totalTime) * 100 : 0;
            if (!isLast && leftPct - prevPct < 5) return null;
            return (
              <span
                key={idx}
                style={{ left: `${leftPct}%` }}
                className={`absolute ${isLast ? "-translate-x-full" : "-translate-x-1/2"}`}
              >
                {s.end}
              </span>
            );
          })}
        </div>
      </div>

      {/* KPI Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Avg Waiting Time", value: `${avgWT} ms` },
          { label: "Avg Turnaround", value: `${avgTAT} ms` },
          { label: "Avg Response", value: `${avgRT} ms` },
          { label: "Context Switches", value: String(contextSwitches) },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-md border border-border bg-surface-subtle/60 px-3 py-2.5"
          >
            <div className="text-[11px] font-mono text-ink-muted">{kpi.label}</div>
            <div className="text-lg font-mono font-semibold text-ink tabular-nums mt-0.5">
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Editable Process Table */}
      <div className="overflow-x-auto rounded-md border border-border">
        <table className="w-full text-left text-xs font-mono border-collapse tabular-nums">
          <thead>
            <tr className="border-b border-border bg-surface-subtle text-ink-muted">
              <th className="px-3 py-2">PID</th>
              <th className="px-3 py-2">Arrival</th>
              <th className="px-3 py-2">Burst</th>
              {algo === "PRIORITY" && <th className="px-3 py-2">Priority (1=High)</th>}
              <th className="px-3 py-2">CT</th>
              <th className="px-3 py-2">TAT</th>
              <th className="px-3 py-2">WT</th>
              <th className="px-3 py-2">RT</th>
              <th className="px-3 py-2 text-right">
                <button
                  type="button"
                  onClick={addProc}
                  disabled={procs.length >= 6}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-border bg-surface text-ink hover:border-border-strong disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {procs.map((p, idx) => {
              const m = metrics.find((x) => x.id === p.id);
              return (
                <tr key={p.id} className="bg-surface">
                  <td className="px-3 py-2 font-semibold flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-sm inline-block"
                      style={{ backgroundColor: PROC_COLORS[p.id] ?? "#52525b" }}
                    />
                    {p.id}
                  </td>
                  <td className="px-3 py-1.5">
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={p.arrival}
                      onChange={(e) => updateProc(idx, "arrival", Number(e.target.value))}
                      className="w-14 px-1.5 py-0.5 rounded border border-border bg-bg text-ink"
                    />
                  </td>
                  <td className="px-3 py-1.5">
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={p.burst}
                      onChange={(e) => updateProc(idx, "burst", Number(e.target.value))}
                      className="w-14 px-1.5 py-0.5 rounded border border-border bg-bg text-ink"
                    />
                  </td>
                  {algo === "PRIORITY" && (
                    <td className="px-3 py-1.5">
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={p.priority}
                        onChange={(e) => updateProc(idx, "priority", Number(e.target.value))}
                        className="w-14 px-1.5 py-0.5 rounded border border-border bg-bg text-ink"
                      />
                    </td>
                  )}
                  <td className="px-3 py-2 text-ink-secondary">{m?.completion}</td>
                  <td className="px-3 py-2 text-ink-secondary">{m?.turnaround}</td>
                  <td className="px-3 py-2 font-semibold text-ink">{m?.waiting}</td>
                  <td className="px-3 py-2 text-ink-secondary">{m?.response}</td>
                  <td className="px-3 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => removeProc(idx)}
                      disabled={procs.length <= 2}
                      className="text-ink-muted hover:text-red-500 disabled:opacity-30 cursor-pointer"
                      aria-label={`Remove ${p.id}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
