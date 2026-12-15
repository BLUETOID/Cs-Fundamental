"use client";

import React, { useState } from "react";

type LayoutMode = "plain" | "virtual" | "derived" | "diamond";

interface MemorySlot {
  offset: string;
  size: number;
  label: string;
  kind: "vptr" | "field" | "padding" | "vbptr";
  note: string;
}

const LAYOUTS: Record<
  LayoutMode,
  {
    title: string;
    totalBytes: number;
    code: string;
    slots: MemorySlot[];
    vtable?: string[];
    insight: string;
  }
> = {
  plain: {
    title: "Plain Class (Struct Alignment & Padding)",
    totalBytes: 16,
    code: `class Node {\n  char tag;    // 1 byte\n  double val;  // 8 bytes (needs 8-byte alignment)\n}; // sizeof(Node) == 16`,
    slots: [
      { offset: "0x00", size: 1, label: "char tag", kind: "field", note: "1 byte at offset 0" },
      { offset: "0x01", size: 7, label: "[7 bytes padding]", kind: "padding", note: "Inserted so double aligns on 8-byte boundary" },
      { offset: "0x08", size: 8, label: "double val", kind: "field", note: "8 bytes at offset 8" },
    ],
    insight:
      "No virtual functions means zero vptr overhead. Reordering members from largest to smallest alignment minimizes wasted padding.",
  },
  virtual: {
    title: "Base Class with Virtual Function",
    totalBytes: 16,
    code: `class Shape {\n  int id;\npublic:\n  virtual double area() const;\n  virtual ~Shape() = default;\n}; // sizeof(Shape) == 16 (64-bit)`,
    slots: [
      { offset: "0x00", size: 8, label: "vptr → Shape::vtable", kind: "vptr", note: "Hidden 8-byte pointer injected by compiler" },
      { offset: "0x08", size: 4, label: "int id", kind: "field", note: "4 bytes" },
      { offset: "0x0C", size: 4, label: "[4 bytes tail padding]", kind: "padding", note: "Aligns total size to multiple of 8" },
    ],
    vtable: ["[0] Shape::area()", "[1] Shape::~Shape()"],
    insight:
      "Declaring even one virtual function adds a single hidden vptr (8 bytes on 64-bit) to every object instance. The vtable itself is stored once per class in read-only memory.",
  },
  derived: {
    title: "Polymorphic Derived Class (Dynamic Dispatch)",
    totalBytes: 24,
    code: `class Circle : public Shape {\n  double radius;\npublic:\n  double area() const override;\n}; // Shape* s = new Circle(); s->area();`,
    slots: [
      { offset: "0x00", size: 8, label: "vptr → Circle::vtable", kind: "vptr", note: "Set by Circle's constructor!" },
      { offset: "0x08", size: 4, label: "Shape::id", kind: "field", note: "Inherited base subobject" },
      { offset: "0x0C", size: 4, label: "[4 bytes padding]", kind: "padding", note: "Aligns double radius to 0x10" },
      { offset: "0x10", size: 8, label: "double radius", kind: "field", note: "Derived member" },
    ],
    vtable: ["[0] Circle::area()  ← overridden!", "[1] Circle::~Circle()"],
    insight:
      "When calling s->area() via a Shape*, the CPU loads s->vptr, reads slot [0] (Circle::area), and jumps to it at runtime. That is why virtual dispatch costs one extra pointer dereference.",
  },
  diamond: {
    title: "Diamond Problem Fixed with Virtual Inheritance",
    totalBytes: 32,
    code: `struct A { int x; };\nstruct B : virtual A { int b; };\nstruct C : virtual A { int c; };\nstruct D : B, C { int d; }; // Single shared A!`,
    slots: [
      { offset: "0x00", size: 8, label: "B::vbptr (offset to A)", kind: "vbptr", note: "Virtual base pointer for B subobject" },
      { offset: "0x08", size: 4, label: "int b (+4B pad)", kind: "field", note: "B's member" },
      { offset: "0x10", size: 8, label: "C::vbptr (offset to A)", kind: "vbptr", note: "Virtual base pointer for C subobject" },
      { offset: "0x18", size: 4, label: "int c / int d", kind: "field", note: "C and D's members" },
      { offset: "0x1C", size: 4, label: "Shared A::x", kind: "field", note: "Only ONE copy of A exists at end of D" },
    ],
    insight:
      "Virtual inheritance eliminates duplicate copies of A by storing virtual-base offsets (vbptr / vtable vbase-offset entries) so both B and C locate the single shared A subobject.",
  },
};

export function VtableMemoryLab() {
  const [mode, setMode] = useState<LayoutMode>("derived");
  const spec = LAYOUTS[mode];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            ["plain", "Plain Class"],
            ["virtual", "Virtual Base"],
            ["derived", "Derived Override"],
            ["diamond", "Virtual Diamond"],
          ] as [LayoutMode, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setMode(id)}
            className={`px-3 py-1.5 rounded text-xs font-mono border cursor-pointer ${
              mode === id
                ? "bg-[var(--accent-oops)] text-white border-transparent font-semibold"
                : "bg-bg text-ink-muted border-border hover:border-border-strong"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4 items-start">
        {/* C++ snippet */}
        <div className="rounded-md bg-[var(--code-bg)] text-[var(--code-ink)] p-3.5 font-mono text-xs leading-relaxed overflow-x-auto">
          <div className="text-[10px] text-zinc-500 mb-2">C++ DEFINITION (x86-64 ABI)</div>
          <pre className="m-0">{spec.code}</pre>
          <div className="mt-3 pt-2.5 border-t border-zinc-800 flex items-center justify-between text-[11px]">
            <span className="text-zinc-400">sizeof(Object)</span>
            <span className="text-amber-300 font-bold">{spec.totalBytes} bytes</span>
          </div>
        </div>

        {/* Memory map */}
        <div className="space-y-2.5">
          <div className="font-mono text-[11px] text-ink-muted">
            OBJECT INSTANCE MEMORY LAYOUT (LOW → HIGH ADDR)
          </div>
          <div className="space-y-1.5 font-mono text-xs">
            {spec.slots.map((s) => (
              <div
                key={s.offset}
                className={`rounded border px-3 py-2 flex items-center justify-between gap-2 ${
                  s.kind === "vptr" || s.kind === "vbptr"
                    ? "border-[var(--accent-oops)] bg-[var(--accent-oops-soft)] text-ink font-semibold"
                    : s.kind === "padding"
                      ? "border-dashed border-border bg-surface-subtle/50 text-ink-faint"
                      : "border-border bg-bg text-ink"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-[10px] text-ink-muted shrink-0">{s.offset}</span>
                  <span className="truncate">{s.label}</span>
                </div>
                <span className="text-[10px] text-ink-muted shrink-0">{s.size}B</span>
              </div>
            ))}
          </div>

          {spec.vtable && (
            <div className="rounded border border-border-strong bg-surface-subtle p-3 font-mono text-xs">
              <div className="text-[10px] text-ink-muted mb-1.5">
                STATIC VTABLE (READ-ONLY .rodata)
              </div>
              {spec.vtable.map((entry, idx) => (
                <div key={idx} className="py-0.5 text-ink">
                  {entry}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="rounded border border-border bg-surface-subtle p-3 text-xs text-ink-secondary leading-relaxed">
        <span className="font-mono font-semibold text-ink">Takeaway: </span>
        {spec.insight}
      </div>
    </div>
  );
}
