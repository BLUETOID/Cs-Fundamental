"use client";

import React, { useState } from "react";

type CopyMode = "shallow" | "deep" | "move";

export function CopySemanticsLab() {
  const [mode, setMode] = useState<CopyMode>("shallow");
  const [step, setStep] = useState<1 | 2 | 3>(2);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["shallow", "Default Shallow Copy (Bug)"],
              ["deep", "Custom Deep Copy"],
              ["move", "Move Semantics (std::move)"],
            ] as [CopyMode, string][]
          ).map(([m, label]) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`px-3 py-1.5 rounded text-xs font-mono border cursor-pointer ${
                mode === m
                  ? "bg-[var(--accent-oops)] text-white border-transparent font-semibold"
                  : "bg-bg text-ink-muted border-border hover:border-border-strong"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 font-mono text-xs">
          {([1, 2, 3] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStep(s)}
              className={`px-2.5 py-1 rounded border cursor-pointer ${
                step === s
                  ? "bg-ink text-bg border-ink font-semibold"
                  : "bg-bg text-ink-muted border-border"
              }`}
            >
              {s === 1 ? "1. Construct b" : s === 2 ? "2. Mutate b[0]=99" : "3. Scope Exit (~dtor)"}
            </button>
          ))}
        </div>
      </div>

      {/* Stack vs Heap Visualization */}
      <div className="grid sm:grid-cols-2 gap-4 rounded-md border border-border bg-bg p-4 lab-grid font-mono text-xs">
        {/* STACK */}
        <div className="space-y-2.5">
          <div className="text-[10px] uppercase tracking-wider text-ink-muted font-semibold">
            STACK FRAME
          </div>
          <div className="rounded border border-border bg-surface p-3">
            <div className="font-bold text-ink">Buffer a</div>
            <div className="text-ink-muted mt-1">
              data:{" "}
              <span className="text-ink font-semibold">
                {mode === "move" ? "nullptr (0x0)" : "0x7f10"}
              </span>
            </div>
          </div>
          <div className="rounded border border-[var(--accent-oops)] bg-surface p-3">
            <div className="font-bold text-ink">
              Buffer b {mode === "move" ? "(std::move(a))" : "(a)"}
            </div>
            <div className="text-ink-muted mt-1">
              data:{" "}
              <span className="text-ink font-semibold">
                {mode === "deep" ? "0x7f88" : "0x7f10"}
              </span>
            </div>
          </div>
        </div>

        {/* HEAP */}
        <div className="space-y-2.5">
          <div className="text-[10px] uppercase tracking-wider text-ink-muted font-semibold">
            HEAP ALLOCATIONS
          </div>
          <div
            className={`rounded border p-3 ${
              mode === "shallow" && step === 3
                ? "border-red-500 bg-red-500/10"
                : "border-border bg-surface"
            }`}
          >
            <div className="flex justify-between">
              <span className="font-bold text-ink">0x7f10</span>
              <span className="text-[10px] text-ink-muted">
                {step === 3
                  ? mode === "shallow"
                    ? "DOUBLE FREE CRASH!"
                    : "freed cleanly once"
                  : "live heap block"}
              </span>
            </div>
            <div className="mt-1.5 text-ink">
              [{" "}
              {step >= 2 && (mode === "shallow" || mode === "move") ? (
                <span className="text-amber-600 dark:text-amber-400 font-bold">99</span>
              ) : (
                "10"
              )}
              , 20, 30 ]
            </div>
          </div>

          {mode === "deep" && (
            <div className="rounded border border-emerald-600/50 bg-emerald-500/10 p-3">
              <div className="flex justify-between">
                <span className="font-bold text-ink">0x7f88</span>
                <span className="text-[10px] text-emerald-700 dark:text-emerald-300">
                  {step === 3 ? "freed cleanly once" : "independent copy"}
                </span>
              </div>
              <div className="mt-1.5 text-ink">
                [ {step >= 2 ? <span className="font-bold">99</span> : "10"}, 20, 30 ]
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Explanation */}
      <div
        className={`rounded border p-3 text-xs leading-relaxed ${
          mode === "shallow" && step === 3
            ? "border-red-500/50 bg-red-500/10 text-ink"
            : "border-border bg-surface-subtle text-ink-secondary"
        }`}
      >
        {mode === "shallow" && step === 1 && (
          <>
            <strong className="text-ink">Shallow Copy:</strong> The compiler-generated copy constructor copies the raw pointer address <code className="font-mono">0x7f10</code>. Both <code className="font-mono">a</code> and <code className="font-mono">b</code> now alias the same heap memory.
          </>
        )}
        {mode === "shallow" && step === 2 && (
          <>
            <strong className="text-ink">Aliasing Side-Effect:</strong> Mutating <code className="font-mono">b.data[0] = 99</code> silently corrupts <code className="font-mono">a.data[0]</code> because both point to <code className="font-mono">0x7f10</code>.
          </>
        )}
        {mode === "shallow" && step === 3 && (
          <>
            <strong className="text-red-600 dark:text-red-400">Undefined Behavior (Double Free):</strong> <code className="font-mono">~b()</code> frees <code className="font-mono">0x7f10</code>, leaving <code className="font-mono">a.data</code> dangling. Then <code className="font-mono">~a()</code> calls <code className="font-mono">delete[] 0x7f10</code> a second time — instant heap corruption / SIGABRT.
          </>
        )}
        {mode === "deep" && (
          <>
            <strong className="text-ink">Deep Copy (Rule of 3):</strong> Custom copy constructor allocates a fresh heap block (<code className="font-mono">0x7f88</code>) and copies elements. Mutating <code className="font-mono">b</code> leaves <code className="font-mono">a</code> untouched, and each destructor frees its own memory safely.
          </>
        )}
        {mode === "move" && (
          <>
            <strong className="text-ink">Move Semantics (Rule of 5):</strong> <code className="font-mono">b</code> steals <code className="font-mono">0x7f10</code> in O(1) time with zero heap allocation and sets <code className="font-mono">a.data = nullptr</code>. At scope exit, <code className="font-mono">delete[] nullptr</code> is a safe no-op.
          </>
        )}
      </div>
    </div>
  );
}
