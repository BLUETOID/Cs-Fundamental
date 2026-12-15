"use client";

import React, { useMemo, useState } from "react";

type PageAlgo = "FIFO" | "LRU" | "OPTIMAL";

interface StepResult {
  page: number;
  frames: (number | null)[];
  hit: boolean;
  evicted: number | null;
}

function simulatePages(refs: number[], frameCount: number, algo: PageAlgo): StepResult[] {
  const frames: (number | null)[] = Array(frameCount).fill(null);
  const fifoOrder: number[] = [];
  const lastUsed = new Map<number, number>();
  const steps: StepResult[] = [];

  refs.forEach((page, stepIdx) => {
    const existingIdx = frames.indexOf(page);
    if (existingIdx !== -1) {
      lastUsed.set(page, stepIdx);
      steps.push({ page, frames: [...frames], hit: true, evicted: null });
      return;
    }

    const emptyIdx = frames.indexOf(null);
    let evicted: number | null = null;
    if (emptyIdx !== -1) {
      frames[emptyIdx] = page;
      fifoOrder.push(page);
    } else {
      let victimPage = frames[0]!;
      if (algo === "FIFO") {
        victimPage = fifoOrder.shift()!;
        fifoOrder.push(page);
      } else if (algo === "LRU") {
        let minTime = Infinity;
        for (const f of frames) {
          const t = lastUsed.get(f!) ?? -1;
          if (t < minTime) {
            minTime = t;
            victimPage = f!;
          }
        }
      } else {
        // OPTIMAL
        let farthest = -1;
        for (const f of frames) {
          const nextUse = refs.slice(stepIdx + 1).indexOf(f!);
          const dist = nextUse === -1 ? Infinity : nextUse;
          if (dist > farthest) {
            farthest = dist;
            victimPage = f!;
          }
        }
      }
      evicted = victimPage;
      const replaceIdx = frames.indexOf(victimPage);
      frames[replaceIdx] = page;
    }
    lastUsed.set(page, stepIdx);
    steps.push({ page, frames: [...frames], hit: false, evicted });
  });

  return steps;
}

export function PageReplacementLab() {
  const [algo, setAlgo] = useState<PageAlgo>("LRU");
  const [frames, setFrames] = useState(3);
  const [refInput, setRefInput] = useState("7 0 1 2 0 3 0 4 2 3 0 3 2");

  const refs = useMemo(
    () =>
      refInput
        .split(/[\s,]+/)
        .map((s) => Number(s))
        .filter((n) => Number.isInteger(n) && n >= 0 && n <= 99)
        .slice(0, 18),
    [refInput]
  );

  const steps = useMemo(() => simulatePages(refs, frames, algo), [refs, frames, algo]);
  const faults = steps.filter((s) => !s.hit).length;
  const hits = steps.length - faults;
  const hitRatio = steps.length ? ((hits / steps.length) * 100).toFixed(1) : "0.0";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          {(["FIFO", "LRU", "OPTIMAL"] as PageAlgo[]).map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setAlgo(a)}
              className={`px-3 py-1.5 rounded text-xs font-mono border transition-colors cursor-pointer ${
                algo === a
                  ? "bg-ink text-bg border-ink font-semibold"
                  : "bg-bg text-ink-muted border-border hover:border-border-strong"
              }`}
            >
              {a}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-mono text-ink-secondary">
            <span>Frames:</span>
            <select
              value={frames}
              onChange={(e) => setFrames(Number(e.target.value))}
              className="rounded border border-border bg-bg px-2 py-1 text-xs text-ink"
            >
              {[3, 4, 5].map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => {
              setAlgo("FIFO");
              setRefInput("1 2 3 4 1 2 5 1 2 3 4 5");
              setFrames((prev) => (prev === 3 ? 4 : 3));
            }}
            className="px-2.5 py-1.5 rounded border border-border-strong bg-surface-subtle text-xs font-mono text-ink hover:bg-surface-hover cursor-pointer"
          >
            Test Belady&apos;s Anomaly ({frames === 3 ? "Switch to 4 frames" : "Switch to 3 frames"})
          </button>
        </div>
      </div>

      <div>
        <label className="block text-[11px] font-mono text-ink-muted mb-1">
          PAGE REFERENCE STRING (SPACE OR COMMA SEPARATED)
        </label>
        <input
          type="text"
          value={refInput}
          onChange={(e) => setRefInput(e.target.value)}
          className="w-full rounded-md border border-border bg-bg px-3 py-1.5 font-mono text-xs text-ink focus:outline-none focus:border-border-strong"
        />
      </div>

      {/* Frame Matrix */}
      <div className="overflow-x-auto rounded-md border border-border bg-bg p-3">
        <table className="border-collapse font-mono text-xs tabular-nums mx-auto">
          <thead>
            <tr>
              <th className="px-2.5 py-1.5 text-left text-ink-muted border-b border-border">Ref</th>
              {steps.map((s, i) => (
                <th
                  key={i}
                  className="px-2.5 py-1.5 text-center font-bold text-ink border-b border-border min-w-[34px]"
                >
                  {s.page}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: frames }).map((_, fIdx) => (
              <tr key={fIdx}>
                <td className="px-2.5 py-1.5 text-ink-muted border-b border-border/50">
                  F{fIdx}
                </td>
                {steps.map((s, sIdx) => {
                  const val = s.frames[fIdx];
                  const isNewlyPlaced = !s.hit && val === s.page;
                  return (
                    <td
                      key={sIdx}
                      className={`px-2.5 py-1.5 text-center border-b border-border/50 ${
                        isNewlyPlaced
                          ? "font-bold text-white rounded-sm"
                          : val !== null
                            ? "text-ink"
                            : "text-ink-faint"
                      }`}
                      style={isNewlyPlaced ? { backgroundColor: "var(--accent-os)" } : undefined}
                    >
                      {val ?? "—"}
                    </td>
                  );
                })}
              </tr>
            ))}
            <tr>
              <td className="px-2.5 py-2 text-ink-muted">Status</td>
              {steps.map((s, i) => (
                <td
                  key={i}
                  className={`px-2 py-2 text-center text-[10px] font-bold ${
                    s.hit ? "text-emerald-600 dark:text-emerald-400" : "text-orange-600 dark:text-orange-400"
                  }`}
                >
                  {s.hit ? "HIT" : "FLT"}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 font-mono">
        <div className="rounded border border-border bg-surface-subtle/60 px-3 py-2">
          <div className="text-[11px] text-ink-muted">Page Faults</div>
          <div className="text-lg font-semibold text-ink tabular-nums">{faults}</div>
        </div>
        <div className="rounded border border-border bg-surface-subtle/60 px-3 py-2">
          <div className="text-[11px] text-ink-muted">Page Hits</div>
          <div className="text-lg font-semibold text-ink tabular-nums">{hits}</div>
        </div>
        <div className="rounded border border-border bg-surface-subtle/60 px-3 py-2">
          <div className="text-[11px] text-ink-muted">Hit Ratio</div>
          <div className="text-lg font-semibold text-ink tabular-nums">{hitRatio}%</div>
        </div>
      </div>
    </div>
  );
}
