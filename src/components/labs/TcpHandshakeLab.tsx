"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";

interface TcpStep {
  phase: string;
  direction: "C->S" | "S->C" | "DROP";
  packet: string;
  clientState: string;
  serverState: string;
  note: string;
}

const STEPS: TcpStep[] = [
  {
    phase: "1. Handshake",
    direction: "C->S",
    packet: "SYN (seq = 100)",
    clientState: "SYN_SENT",
    serverState: "LISTEN",
    note: "Client picks a random Initial Sequence Number (ISN=100) to prevent replay/overlap from old connections.",
  },
  {
    phase: "2. Handshake",
    direction: "S->C",
    packet: "SYN-ACK (seq = 300, ack = 101)",
    clientState: "SYN_SENT",
    serverState: "SYN_RCVD",
    note: "Server acknowledges client's SYN (ack = 100 + 1) and sends its own ISN (300). SYN consumes 1 virtual sequence byte.",
  },
  {
    phase: "3. Handshake",
    direction: "C->S",
    packet: "ACK (seq = 101, ack = 301)",
    clientState: "ESTABLISHED",
    serverState: "ESTABLISHED",
    note: "Connection is full-duplex ESTABLISHED. Client can piggyback HTTP request payload on this ACK.",
  },
  {
    phase: "4. Data Transfer",
    direction: "C->S",
    packet: "PSH-ACK (seq = 101, len = 200 bytes)",
    clientState: "ESTABLISHED",
    serverState: "ESTABLISHED",
    note: "Client sends 200 bytes of HTTP data. Next expected sequence number at server is 301.",
  },
  {
    phase: "5. Packet Loss!",
    direction: "DROP",
    packet: "DATA (seq = 301, len = 200) ✕ DROPPED",
    clientState: "ESTABLISHED (RTO timer)",
    serverState: "ESTABLISHED",
    note: "Router queue overflows. No ACK arrives (or 3 Duplicate ACKs trigger Fast Retransmit). TCP halves ssthresh and retransmits.",
  },
  {
    phase: "6. Retransmit",
    direction: "C->S",
    packet: "RETRANSMIT (seq = 301, len = 200) → ACK 501",
    clientState: "ESTABLISHED",
    serverState: "ESTABLISHED",
    note: "Server receives retransmitted segment, delivers in-order bytes to app socket, and replies ACK=501.",
  },
  {
    phase: "7. Teardown",
    direction: "C->S",
    packet: "FIN (seq = 501) → ACK → FIN → ACK",
    clientState: "TIME_WAIT (2×MSL)",
    serverState: "CLOSED",
    note: "Active closer enters TIME_WAIT for 2×MSL so final ACK can be retransmitted if lost and delayed segments expire.",
  },
];

// Simulated CWND evolution over RTTs (Slow Start -> ssthresh=8 -> Congestion Avoidance -> 3-Dup-ACK at RTT 8 -> Fast Recovery)
const CWND_POINTS = [
  { rtt: 1, cwnd: 1, phase: "Slow Start (exp)" },
  { rtt: 2, cwnd: 2, phase: "Slow Start (exp)" },
  { rtt: 3, cwnd: 4, phase: "Slow Start (exp)" },
  { rtt: 4, cwnd: 8, phase: "Hit ssthresh=8" },
  { rtt: 5, cwnd: 9, phase: "Congestion Avoidance (+1)" },
  { rtt: 6, cwnd: 10, phase: "Congestion Avoidance (+1)" },
  { rtt: 7, cwnd: 11, phase: "Congestion Avoidance (+1)" },
  { rtt: 8, cwnd: 12, phase: "3 Dup ACKs (Loss!)" },
  { rtt: 9, cwnd: 6, phase: "Fast Recovery (cwnd/2)" },
  { rtt: 10, cwnd: 7, phase: "Congestion Avoidance (+1)" },
  { rtt: 11, cwnd: 8, phase: "Congestion Avoidance (+1)" },
];

export function TcpHandshakeLab() {
  const [tab, setTab] = useState<"handshake" | "cwnd">("handshake");
  const [stepIdx, setStepIdx] = useState(0);
  const current = STEPS[stepIdx];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab("handshake")}
            className={`px-3 py-1.5 rounded text-xs font-mono border cursor-pointer ${
              tab === "handshake"
                ? "bg-ink text-bg border-ink font-semibold"
                : "bg-bg text-ink-muted border-border"
            }`}
          >
            3-Way Handshake &amp; Lifecycle
          </button>
          <button
            type="button"
            onClick={() => setTab("cwnd")}
            className={`px-3 py-1.5 rounded text-xs font-mono border cursor-pointer ${
              tab === "cwnd"
                ? "bg-ink text-bg border-ink font-semibold"
                : "bg-bg text-ink-muted border-border"
            }`}
          >
            Congestion Control (CWND)
          </button>
        </div>

        {tab === "handshake" && (
          <div className="flex items-center gap-1.5 font-mono text-xs">
            <button
              type="button"
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              disabled={stepIdx === 0}
              className="p-1.5 rounded border border-border bg-bg disabled:opacity-35 cursor-pointer"
              aria-label="Previous step"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 tabular-nums text-ink-muted">
              Step {stepIdx + 1} / {STEPS.length}
            </span>
            <button
              type="button"
              onClick={() => setStepIdx((i) => Math.min(STEPS.length - 1, i + 1))}
              disabled={stepIdx === STEPS.length - 1}
              className="p-1.5 rounded border border-border bg-bg disabled:opacity-35 cursor-pointer"
              aria-label="Next step"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setStepIdx(0)}
              className="p-1.5 rounded border border-border bg-bg text-ink-muted hover:text-ink cursor-pointer"
              aria-label="Reset"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {tab === "handshake" ? (
        <div className="space-y-4">
          {/* Endpoint States */}
          <div className="grid grid-cols-2 gap-3 font-mono text-xs">
            <div className="rounded border border-border bg-bg p-3">
              <div className="text-[10px] text-ink-muted">CLIENT SOCKET STATE</div>
              <div className="text-sm font-bold text-ink mt-0.5">{current.clientState}</div>
            </div>
            <div className="rounded border border-border bg-bg p-3 text-right">
              <div className="text-[10px] text-ink-muted">SERVER SOCKET STATE</div>
              <div className="text-sm font-bold text-ink mt-0.5">{current.serverState}</div>
            </div>
          </div>

          {/* Sequence Steps */}
          <div className="rounded-md border border-border bg-bg p-3 space-y-1.5 font-mono text-xs">
            {STEPS.map((s, idx) => {
              const active = idx === stepIdx;
              const passed = idx < stepIdx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStepIdx(idx)}
                  className={`w-full text-left px-3 py-2 rounded border flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    active
                      ? "border-[var(--accent-cn)] bg-[var(--accent-cn-soft)] text-ink font-semibold"
                      : passed
                        ? "border-border/50 bg-surface text-ink-secondary"
                        : "border-transparent text-ink-faint hover:bg-surface-subtle"
                  }`}
                >
                  <span className="truncate">{s.phase}</span>
                  <span className="truncate text-center">
                    {s.direction === "C->S" && `Client ── ${s.packet} ──▶ Server`}
                    {s.direction === "S->C" && `Client ◀── ${s.packet} ── Server`}
                    {s.direction === "DROP" && `Client ── ${s.packet} ✕`}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="rounded border border-border bg-surface-subtle p-3.5 text-xs text-ink-secondary leading-relaxed">
            <span className="font-mono font-semibold text-ink">Under the hood: </span>
            {current.note}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="rounded-md border border-border bg-bg p-4 lab-grid overflow-x-auto">
            <svg viewBox="0 0 560 200" className="w-full max-w-[540px] mx-auto h-auto">
              {/* Axes */}
              <line x1="45" y1="165" x2="535" y2="165" stroke="var(--border-strong)" strokeWidth="1.5" />
              <line x1="45" y1="20" x2="45" y2="165" stroke="var(--border-strong)" strokeWidth="1.5" />
              {/* ssthresh dashed line at cwnd=8 */}
              <line x1="45" y1="69" x2="535" y2="69" stroke="#d97706" strokeDasharray="4 4" strokeWidth="1.2" />
              <text x="530" y="64" textAnchor="end" fontFamily="var(--font-mono)" fontSize="10" fill="#d97706">
                initial ssthresh = 8 MSS
              </text>

              {/* Polyline */}
              <polyline
                fill="none"
                stroke="var(--accent-cn)"
                strokeWidth="2.5"
                points={CWND_POINTS.map((p, idx) => `${60 + idx * 45},${165 - p.cwnd * 12}`).join(" ")}
              />
              {CWND_POINTS.map((p, idx) => {
                const x = 60 + idx * 45;
                const y = 165 - p.cwnd * 12;
                const isLoss = p.rtt === 8;
                return (
                  <g key={p.rtt}>
                    <circle
                      cx={x}
                      cy={y}
                      r={isLoss ? 5 : 3.5}
                      fill={isLoss ? "#dc2626" : "var(--accent-cn)"}
                    />
                    <text
                      x={x}
                      y={y - 8}
                      textAnchor="middle"
                      fontFamily="var(--font-mono)"
                      fontSize="10"
                      fill="var(--ink)"
                    >
                      {p.cwnd}
                    </text>
                    <text
                      x={x}
                      y="182"
                      textAnchor="middle"
                      fontFamily="var(--font-mono)"
                      fontSize="10"
                      fill="var(--ink-muted)"
                    >
                      R{p.rtt}
                    </text>
                  </g>
                );
              })}
              <text x="290" y="196" textAnchor="middle" fontFamily="var(--font-mono)" fontSize="10" fill="var(--ink-muted)">
                Round Trip Time (RTT)
              </text>
            </svg>
          </div>
          <div className="text-xs text-ink-secondary bg-surface-subtle rounded p-3 border border-border leading-relaxed">
            <strong className="text-ink">Sawtooth Pattern (AIMD):</strong> Slow Start doubles{" "}
            <code className="font-mono">cwnd</code> every RTT until{" "}
            <code className="font-mono">ssthresh</code> (8 MSS), then Congestion Avoidance adds +1 MSS
            per RTT. On 3 Duplicate ACKs (RTT 8), TCP Reno halves <code className="font-mono">cwnd</code>{" "}
            (Fast Recovery) instead of dropping all the way to 1 MSS (which happens on a full Timeout).
          </div>
        </div>
      )}
    </div>
  );
}
