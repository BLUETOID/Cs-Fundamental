"use client";

import React, { useMemo, useState } from "react";

type JoinType = "INNER" | "LEFT" | "RIGHT" | "FULL";

const EMPLOYEES = [
  { id: 1, name: "Aarav", deptId: 10 },
  { id: 2, name: "Meera", deptId: 20 },
  { id: 3, name: "Kabir", deptId: null },
  { id: 4, name: "Diya", deptId: 10 },
];

const DEPARTMENTS = [
  { id: 10, deptName: "Systems" },
  { id: 20, deptName: "Data" },
  { id: 30, deptName: "Security" },
];

const BTREE_LEAVES = [
  [10, 18, 24],
  [30, 42, 55],
  [60, 72, 88],
];

export function SqlJoinBTreeLab() {
  const [tab, setTab] = useState<"joins" | "btree">("joins");
  const [joinType, setJoinType] = useState<JoinType>("LEFT");
  const [searchKey, setSearchKey] = useState<number>(42);

  const joinRows = useMemo(() => {
    const out: { emp: string | null; empDept: number | null; deptId: number | null; deptName: string | null }[] = [];
    const matchedDeptIds = new Set<number>();

    for (const e of EMPLOYEES) {
      const dept = DEPARTMENTS.find((d) => d.id === e.deptId);
      if (dept) {
        matchedDeptIds.add(dept.id);
        out.push({ emp: e.name, empDept: e.deptId, deptId: dept.id, deptName: dept.deptName });
      } else if (joinType === "LEFT" || joinType === "FULL") {
        out.push({ emp: e.name, empDept: e.deptId, deptId: null, deptName: null });
      }
    }

    if (joinType === "RIGHT" || joinType === "FULL") {
      for (const d of DEPARTMENTS) {
        if (!matchedDeptIds.has(d.id)) {
          out.push({ emp: null, empDept: null, deptId: d.id, deptName: d.deptName });
        }
      }
    }
    return out;
  }, [joinType]);

  // B+ Tree lookup trace: Root has separator keys [30, 60]
  const leafIndex = searchKey < 30 ? 0 : searchKey < 60 ? 1 : 2;
  const foundInLeaf = BTREE_LEAVES[leafIndex].includes(searchKey);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 border-b border-border pb-3">
        <button
          type="button"
          onClick={() => setTab("joins")}
          className={`px-3 py-1.5 rounded text-xs font-mono border cursor-pointer ${
            tab === "joins"
              ? "bg-ink text-bg border-ink font-semibold"
              : "bg-bg text-ink-muted border-border"
          }`}
        >
          Visual SQL Joins
        </button>
        <button
          type="button"
          onClick={() => setTab("btree")}
          className={`px-3 py-1.5 rounded text-xs font-mono border cursor-pointer ${
            tab === "btree"
              ? "bg-ink text-bg border-ink font-semibold"
              : "bg-bg text-ink-muted border-border"
          }`}
        >
          B+ Tree Disk I/O Trace
        </button>
      </div>

      {tab === "joins" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {(["INNER", "LEFT", "RIGHT", "FULL"] as JoinType[]).map((jt) => (
              <button
                key={jt}
                type="button"
                onClick={() => setJoinType(jt)}
                className={`px-3 py-1.5 rounded text-xs font-mono border cursor-pointer ${
                  joinType === jt
                    ? "bg-[var(--accent-dbms)] text-white border-transparent font-semibold"
                    : "bg-bg text-ink-muted border-border hover:border-border-strong"
                }`}
              >
                {jt} JOIN
              </button>
            ))}
          </div>

          <div className="rounded bg-[var(--code-bg)] text-[var(--code-ink)] px-3.5 py-2.5 font-mono text-xs overflow-x-auto">
            SELECT e.name, d.dept_name FROM employees e{" "}
            <span className="text-emerald-400 font-semibold">{joinType} JOIN</span> departments d ON
            e.dept_id = d.id;
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-xs font-mono">
            <div className="rounded border border-border bg-bg p-3">
              <div className="text-ink-muted mb-1.5 font-semibold">employees (4 rows)</div>
              {EMPLOYEES.map((e) => (
                <div key={e.id} className="flex justify-between py-0.5 border-b border-border/40 last:border-0">
                  <span>{e.name}</span>
                  <span className="text-ink-muted">dept_id: {e.deptId ?? "NULL"}</span>
                </div>
              ))}
            </div>
            <div className="rounded border border-border bg-bg p-3">
              <div className="text-ink-muted mb-1.5 font-semibold">departments (3 rows)</div>
              {DEPARTMENTS.map((d) => (
                <div key={d.id} className="flex justify-between py-0.5 border-b border-border/40 last:border-0">
                  <span>id: {d.id}</span>
                  <span className="text-ink-muted">{d.deptName}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded border border-border bg-surface overflow-x-auto">
            <div className="px-3 py-1.5 bg-surface-subtle border-b border-border font-mono text-[11px] text-ink-muted">
              RESULT SET ({joinRows.length} rows)
            </div>
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-border text-ink-muted">
                  <th className="px-3 py-1.5">e.name</th>
                  <th className="px-3 py-1.5">e.dept_id</th>
                  <th className="px-3 py-1.5">d.dept_name</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {joinRows.map((r, i) => (
                  <tr key={i}>
                    <td className="px-3 py-1.5">{r.emp ?? <span className="text-amber-600 dark:text-amber-400">NULL</span>}</td>
                    <td className="px-3 py-1.5">{r.empDept ?? <span className="text-amber-600 dark:text-amber-400">NULL</span>}</td>
                    <td className="px-3 py-1.5">{r.deptName ?? <span className="text-amber-600 dark:text-amber-400">NULL</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="text-ink-muted">Search Key:</span>
            {[18, 42, 72, 50].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setSearchKey(k)}
                className={`px-2.5 py-1 rounded border cursor-pointer ${
                  searchKey === k
                    ? "bg-[var(--accent-dbms)] text-white border-transparent font-semibold"
                    : "bg-bg text-ink-muted border-border"
                }`}
              >
                {k}
              </button>
            ))}
          </div>

          <div className="rounded-md border border-border bg-bg p-4 lab-grid space-y-5 font-mono text-xs">
            {/* Root Node */}
            <div className="flex flex-col items-center">
              <div className="text-[10px] text-ink-muted mb-1">ROOT PAGE (Disk I/O #1)</div>
              <div className="inline-flex border-2 border-[var(--accent-dbms)] rounded bg-surface overflow-hidden">
                <span className="px-3 py-1.5 border-r border-border">30</span>
                <span className="px-3 py-1.5">60</span>
              </div>
              <div className="text-[11px] text-ink-muted mt-1.5">
                {searchKey < 30
                  ? `${searchKey} < 30 → follow Left pointer`
                  : searchKey < 60
                    ? `30 ≤ ${searchKey} < 60 → follow Middle pointer`
                    : `${searchKey} ≥ 60 → follow Right pointer`}
              </div>
            </div>

            {/* Leaf Nodes linked sequentially */}
            <div className="grid grid-cols-3 gap-3 items-center">
              {BTREE_LEAVES.map((leaf, idx) => {
                const active = idx === leafIndex;
                return (
                  <div
                    key={idx}
                    className={`rounded border p-2.5 text-center transition-colors ${
                      active
                        ? "border-[var(--accent-dbms)] bg-[var(--accent-dbms-soft)]"
                        : "border-border bg-surface opacity-60"
                    }`}
                  >
                    <div className="text-[10px] text-ink-muted mb-1">
                      LEAF {idx + 1} {active ? "(I/O #2)" : ""}
                    </div>
                    <div className="flex justify-center gap-1.5">
                      {leaf.map((k) => (
                        <span
                          key={k}
                          className={`px-2 py-0.5 rounded border ${
                            active && k === searchKey
                              ? "bg-[var(--accent-dbms)] text-white border-transparent font-bold"
                              : "border-border bg-surface text-ink"
                          }`}
                        >
                          {k}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="text-center text-[11px] text-ink-muted">
              Leaf 1 ⇄ Leaf 2 ⇄ Leaf 3 (Doubly-linked leaves enable O(log_B N + K) range scans without re-traversing root)
            </div>
          </div>

          <div className="text-xs font-mono text-ink-secondary bg-surface-subtle rounded p-3 border border-border">
            {foundInLeaf
              ? `FOUND key ${searchKey} in 2 disk page reads (Root → Leaf ${leafIndex + 1}). In a 10M-row table with branching factor 500, a B+ Tree takes just ~3 disk I/Os vs ~100,000 for a full scan.`
              : `KEY ${searchKey} NOT FOUND in Leaf ${leafIndex + 1} after 2 disk I/Os (confirmed absent without scanning other leaves).`}
          </div>
        </div>
      )}
    </div>
  );
}
