import React from "react";
import type { DiagramId } from "@/types/curriculum";

interface TechnicalDiagramProps {
  diagramId: DiagramId;
  caption: string;
}

export function TechnicalDiagram({ diagramId, caption }: TechnicalDiagramProps) {
  return (
    <figure className="my-7 rounded-lg border border-border bg-surface overflow-hidden">
      <div className="p-4 sm:p-6 lab-grid overflow-x-auto flex justify-center">
        {diagramId === "os-process-states" && <OsProcessStatesSvg />}
        {diagramId === "os-syscall-boundary" && <OsSyscallBoundarySvg />}
        {diagramId === "os-deadlock-rag" && <OsDeadlockRagSvg />}
        {diagramId === "dbms-three-schema" && <DbmsThreeSchemaSvg />}
        {diagramId === "dbms-normalization-ladder" && <DbmsNormalizationLadderSvg />}
        {diagramId === "cn-osi-vs-tcpip" && <CnOsiVsTcpipSvg />}
        {diagramId === "cn-tls-handshake" && <CnTlsHandshakeSvg />}
        {diagramId === "oops-diamond-problem" && <OopsDiamondProblemSvg />}
      </div>
      <figcaption className="px-4 py-2.5 text-xs text-ink-muted border-t border-border bg-surface-subtle font-mono">
        FIG. — {caption}
      </figcaption>
    </figure>
  );
}

function OsProcessStatesSvg() {
  return (
    <svg viewBox="0 0 680 230" className="w-full max-w-[660px] h-auto text-ink" role="img" aria-label="5-state process lifecycle diagram">
      <defs>
        <marker id="arrow-os" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" />
        </marker>
      </defs>
      {/* Nodes */}
      <g fontFamily="var(--font-mono)" fontSize="12" textAnchor="middle">
        <rect x="20" y="75" width="84" height="40" rx="6" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="1.5" />
        <text x="62" y="99" fill="var(--ink)" fontWeight="600">NEW</text>

        <rect x="165" y="75" width="96" height="40" rx="6" fill="var(--accent-os-soft)" stroke="var(--accent-os)" strokeWidth="1.75" />
        <text x="213" y="99" fill="var(--accent-os)" fontWeight="600">READY</text>

        <rect x="335" y="75" width="108" height="40" rx="6" fill="var(--accent-os)" stroke="var(--accent-os)" strokeWidth="1.5" />
        <text x="389" y="99" fill="#ffffff" fontWeight="600">RUNNING</text>

        <rect x="520" y="75" width="130" height="40" rx="6" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="1.5" />
        <text x="585" y="99" fill="var(--ink)" fontWeight="600">TERMINATED</text>

        <rect x="245" y="170" width="130" height="40" rx="6" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="1.5" strokeDasharray="4 3" />
        <text x="310" y="194" fill="var(--ink)" fontWeight="600">WAITING (I/O)</text>
      </g>

      {/* Arrows */}
      <g stroke="var(--ink-muted)" strokeWidth="1.4" fill="none" markerEnd="url(#arrow-os)" fontFamily="var(--font-mono)" fontSize="10">
        {/* New -> Ready */}
        <line x1="104" y1="95" x2="162" y2="95" />
        <text x="133" y="88" fill="var(--ink-muted)" textAnchor="middle" stroke="none">admit</text>

        {/* Ready -> Running */}
        <path d="M 261 86 Q 298 62 332 86" />
        <text x="298" y="64" fill="var(--ink-muted)" textAnchor="middle" stroke="none">dispatch</text>

        {/* Running -> Ready */}
        <path d="M 335 104 Q 298 128 264 104" />
        <text x="298" y="132" fill="var(--ink-muted)" textAnchor="middle" stroke="none">preempt / quantum</text>

        {/* Running -> Terminated */}
        <line x1="443" y1="95" x2="517" y2="95" />
        <text x="480" y="88" fill="var(--ink-muted)" textAnchor="middle" stroke="none">exit()</text>

        {/* Running -> Waiting */}
        <path d="M 400 115 Q 410 190 378 190" />
        <text x="458" y="164" fill="var(--ink-muted)" textAnchor="middle" stroke="none">I/O wait / lock</text>

        {/* Waiting -> Ready */}
        <path d="M 245 190 Q 205 190 210 118" />
        <text x="165" y="164" fill="var(--ink-muted)" textAnchor="middle" stroke="none">I/O complete</text>
      </g>
    </svg>
  );
}

function OsSyscallBoundarySvg() {
  return (
    <svg viewBox="0 0 640 210" className="w-full max-w-[620px] h-auto" role="img" aria-label="User space to kernel space system call trap">
      <defs>
        <marker id="arrow-sys" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-os)" />
        </marker>
      </defs>
      {/* User Space */}
      <rect x="16" y="12" width="608" height="76" rx="6" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="1.2" />
      <text x="28" y="32" fontFamily="var(--font-mono)" fontSize="11" fill="var(--ink-muted)" fontWeight="600">USER SPACE (Ring 3 — Restricted)</text>
      <rect x="48" y="42" width="150" height="34" rx="4" fill="var(--surface-subtle)" stroke="var(--border-strong)" />
      <text x="123" y="63" fontFamily="var(--font-mono)" fontSize="11" fill="var(--ink)" textAnchor="middle">read(fd, buf, n)</text>
      <rect x="440" y="42" width="150" height="34" rx="4" fill="var(--surface-subtle)" stroke="var(--border-strong)" />
      <text x="515" y="63" fontFamily="var(--font-mono)" fontSize="11" fill="var(--ink)" textAnchor="middle">Resume User Code</text>

      {/* Boundary line */}
      <line x1="16" y1="104" x2="624" y2="104" stroke="var(--accent-os)" strokeWidth="1.5" strokeDasharray="6 4" />
      <text x="320" y="100" fontFamily="var(--font-mono)" fontSize="10" fill="var(--accent-os)" textAnchor="middle" fontWeight="600">
        HARDWARE MODE BIT SWITCH (TRAP / SYSCALL INSTRUCTION)
      </text>

      {/* Kernel Space */}
      <rect x="16" y="118" width="608" height="78" rx="6" fill="var(--accent-os-soft)" stroke="var(--accent-os-border)" strokeWidth="1.2" />
      <text x="28" y="138" fontFamily="var(--font-mono)" fontSize="11" fill="var(--accent-os)" fontWeight="600">KERNEL SPACE (Ring 0 — Privileged)</text>
      <rect x="200" y="148" width="240" height="36" rx="4" fill="var(--surface)" stroke="var(--accent-os)" strokeWidth="1.5" />
      <text x="320" y="170" fontFamily="var(--font-mono)" fontSize="11" fill="var(--ink)" textAnchor="middle">sys_read() → VFS → Disk Driver</text>

      {/* Flow arrows */}
      <path d="M 123 76 L 123 166 L 196 166" fill="none" stroke="var(--accent-os)" strokeWidth="1.6" markerEnd="url(#arrow-sys)" />
      <path d="M 440 166 L 515 166 L 515 79" fill="none" stroke="var(--accent-os)" strokeWidth="1.6" markerEnd="url(#arrow-sys)" />
    </svg>
  );
}

function OsDeadlockRagSvg() {
  return (
    <svg viewBox="0 0 560 190" className="w-full max-w-[540px] h-auto" role="img" aria-label="Resource Allocation Graph showing deadlock cycle">
      <defs>
        <marker id="arrow-rag" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-os)" />
        </marker>
      </defs>
      {/* Processes (Circles) */}
      <circle cx="130" cy="95" r="28" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.75" />
      <text x="130" y="100" fontFamily="var(--font-mono)" fontSize="13" fontWeight="700" fill="var(--ink)" textAnchor="middle">P1</text>

      <circle cx="430" cy="95" r="28" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.75" />
      <text x="430" y="100" fontFamily="var(--font-mono)" fontSize="13" fontWeight="700" fill="var(--ink)" textAnchor="middle">P2</text>

      {/* Resources (Squares with 1 instance dot) */}
      <rect x="255" y="16" width="50" height="44" rx="4" fill="var(--accent-os-soft)" stroke="var(--accent-os)" strokeWidth="1.75" />
      <text x="280" y="34" fontFamily="var(--font-mono)" fontSize="11" fontWeight="600" fill="var(--accent-os)" textAnchor="middle">R1</text>
      <circle cx="280" cy="48" r="4" fill="var(--accent-os)" />

      <rect x="255" y="130" width="50" height="44" rx="4" fill="var(--accent-os-soft)" stroke="var(--accent-os)" strokeWidth="1.75" />
      <text x="280" y="148" fontFamily="var(--font-mono)" fontSize="11" fontWeight="600" fill="var(--accent-os)" textAnchor="middle">R2</text>
      <circle cx="280" cy="162" r="4" fill="var(--accent-os)" />

      {/* Cycle Edges */}
      <g stroke="var(--accent-os)" strokeWidth="1.6" fill="none" markerEnd="url(#arrow-rag)" fontFamily="var(--font-mono)" fontSize="10">
        <path d="M 255 38 Q 175 38 148 70" />
        <text x="180" y="34" fill="var(--ink-muted)" stroke="none">held by</text>

        <path d="M 152 115 Q 185 152 252 152" />
        <text x="165" y="164" fill="var(--ink-muted)" stroke="none">requests</text>

        <path d="M 305 152 Q 385 152 412 120" />
        <text x="372" y="164" fill="var(--ink-muted)" stroke="none">held by</text>

        <path d="M 408 75 Q 375 38 308 38" />
        <text x="366" y="34" fill="var(--ink-muted)" stroke="none">requests</text>
      </g>
      <text x="280" y="100" fontFamily="var(--font-mono)" fontSize="11" fontWeight="600" fill="var(--accent-os)" textAnchor="middle">
        CIRCULAR WAIT CYCLE
      </text>
    </svg>
  );
}

function DbmsThreeSchemaSvg() {
  return (
    <svg viewBox="0 0 640 210" className="w-full max-w-[620px] h-auto" role="img" aria-label="DBMS Three-Schema Architecture">
      <g fontFamily="var(--font-mono)" fontSize="11" textAnchor="middle">
        {/* External */}
        <rect x="40" y="16" width="160" height="40" rx="5" fill="var(--surface)" stroke="var(--accent-dbms)" strokeWidth="1.5" />
        <text x="120" y="40" fill="var(--ink)" fontWeight="600">View 1 (Student)</text>
        <rect x="240" y="16" width="160" height="40" rx="5" fill="var(--surface)" stroke="var(--accent-dbms)" strokeWidth="1.5" />
        <text x="320" y="40" fill="var(--ink)" fontWeight="600">View 2 (Admin)</text>
        <rect x="440" y="16" width="160" height="40" rx="5" fill="var(--surface)" stroke="var(--accent-dbms)" strokeWidth="1.5" />
        <text x="520" y="40" fill="var(--ink)" fontWeight="600">View 3 (Analytics)</text>

        {/* Logical independence */}
        <line x1="40" y1="74" x2="600" y2="74" stroke="var(--border-strong)" strokeDasharray="4 3" />
        <text x="320" y="70" fontSize="10" fill="var(--accent-dbms)">Logical Data Independence</text>

        {/* Conceptual */}
        <rect x="90" y="88" width="460" height="42" rx="5" fill="var(--accent-dbms-soft)" stroke="var(--accent-dbms)" strokeWidth="1.5" />
        <text x="320" y="113" fill="var(--accent-dbms)" fontWeight="600">CONCEPTUAL SCHEMA (Tables, Keys, Constraints, Relations)</text>

        {/* Physical independence */}
        <line x1="40" y1="146" x2="600" y2="146" stroke="var(--border-strong)" strokeDasharray="4 3" />
        <text x="320" y="142" fontSize="10" fill="var(--accent-dbms)">Physical Data Independence</text>

        {/* Internal */}
        <rect x="90" y="158" width="460" height="40" rx="5" fill="var(--surface)" stroke="var(--border-strong)" strokeWidth="1.5" />
        <text x="320" y="182" fill="var(--ink)" fontWeight="600">INTERNAL / PHYSICAL SCHEMA (B+ Trees, Heap Pages, Disk Blocks)</text>
      </g>
    </svg>
  );
}

function DbmsNormalizationLadderSvg() {
  const steps = [
    { nf: "1NF", rule: "Atomic values, no repeating groups" },
    { nf: "2NF", rule: "1NF + No partial dependency on composite key" },
    { nf: "3NF", rule: "2NF + No transitive dependency (non-key -> non-key)" },
    { nf: "BCNF", rule: "Every determinant X in X -> Y is a Superkey" },
  ];
  return (
    <svg viewBox="0 0 640 200" className="w-full max-w-[620px] h-auto" role="img" aria-label="Normalization ladder 1NF to BCNF">
      {steps.map((s, idx) => {
        const y = 14 + idx * 46;
        const w = 520 - idx * 24;
        const x = 60 + idx * 12;
        return (
          <g key={s.nf}>
            <rect
              x={x}
              y={y}
              width={w}
              height="36"
              rx="5"
              fill={idx === 3 ? "var(--accent-dbms-soft)" : "var(--surface)"}
              stroke={idx === 3 ? "var(--accent-dbms)" : "var(--border-strong)"}
              strokeWidth={idx === 3 ? "1.75" : "1.25"}
            />
            <text x={x + 18} y={y + 22} fontFamily="var(--font-mono)" fontSize="12" fontWeight="700" fill="var(--accent-dbms)">
              {s.nf}
            </text>
            <text x={x + 74} y={y + 22} fontFamily="var(--font-sans)" fontSize="12" fill="var(--ink)">
              {s.rule}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function CnOsiVsTcpipSvg() {
  const osi = ["7. Application", "6. Presentation", "5. Session", "4. Transport", "3. Network", "2. Data Link", "1. Physical"];
  const tcp = [
    { label: "Application (HTTP, DNS, TLS)", y: 12, h: 94 },
    { label: "Transport (TCP, UDP)", y: 112, h: 28 },
    { label: "Internet (IPv4, IPv6, ICMP)", y: 146, h: 28 },
    { label: "Network Access (Ethernet, Wi-Fi)", y: 180, h: 62 },
  ];
  return (
    <svg viewBox="0 0 600 256" className="w-full max-w-[580px] h-auto" role="img" aria-label="OSI 7-layer vs TCP/IP 4-layer model comparison">
      <text x="135" y="10" fontFamily="var(--font-mono)" fontSize="10" fill="var(--ink-muted)" textAnchor="middle">OSI 7-LAYER MODEL</text>
      <text x="440" y="10" fontFamily="var(--font-mono)" fontSize="10" fill="var(--accent-cn)" textAnchor="middle">TCP/IP 4-LAYER MODEL</text>
      {osi.map((label, i) => (
        <g key={label}>
          <rect x="30" y={18 + i * 33} width="210" height="27" rx="4" fill="var(--surface)" stroke="var(--border-strong)" />
          <text x="44" y={36 + i * 33} fontFamily="var(--font-mono)" fontSize="11" fill="var(--ink)">{label}</text>
        </g>
      ))}
      {tcp.map((layer) => (
        <g key={layer.label}>
          <rect x="310" y={layer.y + 6} width="260" height={layer.h} rx="4" fill="var(--accent-cn-soft)" stroke="var(--accent-cn)" strokeWidth="1.4" />
          <text x="440" y={layer.y + 6 + layer.h / 2 + 4} fontFamily="var(--font-mono)" fontSize="11" fontWeight="600" fill="var(--accent-cn)" textAnchor="middle">
            {layer.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

function CnTlsHandshakeSvg() {
  return (
    <svg viewBox="0 0 600 215" className="w-full max-w-[580px] h-auto" role="img" aria-label="TLS 1.3 1-RTT Handshake">
      <defs>
        <marker id="arrow-cn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-cn)" />
        </marker>
      </defs>
      <rect x="40" y="12" width="110" height="30" rx="4" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.4" />
      <text x="95" y="31" fontFamily="var(--font-mono)" fontSize="12" fontWeight="600" fill="var(--ink)" textAnchor="middle">CLIENT</text>
      <line x1="95" y1="42" x2="95" y2="200" stroke="var(--border-strong)" strokeWidth="1.5" />

      <rect x="450" y="12" width="110" height="30" rx="4" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.4" />
      <text x="505" y="31" fontFamily="var(--font-mono)" fontSize="12" fontWeight="600" fill="var(--ink)" textAnchor="middle">SERVER</text>
      <line x1="505" y1="42" x2="505" y2="200" stroke="var(--border-strong)" strokeWidth="1.5" />

      <g stroke="var(--accent-cn)" strokeWidth="1.6" markerEnd="url(#arrow-cn)" fontFamily="var(--font-mono)" fontSize="11">
        <line x1="98" y1="74" x2="500" y2="90" />
        <text x="300" y="70" fill="var(--ink)" textAnchor="middle" stroke="none">1. ClientHello + KeyShare (ECDHE) + CipherSuites</text>

        <line x1="502" y1="120" x2="100" y2="136" />
        <text x="300" y="116" fill="var(--accent-cn)" textAnchor="middle" stroke="none">2. ServerHello + KeyShare + Certificate + Finished</text>

        <line x1="98" y1="168" x2="500" y2="184" />
        <text x="300" y="164" fill="var(--ink)" textAnchor="middle" stroke="none">3. Finished + Encrypted HTTP Application Data (1-RTT!)</text>
      </g>
    </svg>
  );
}

function OopsDiamondProblemSvg() {
  return (
    <svg viewBox="0 0 580 215" className="w-full max-w-[560px] h-auto" role="img" aria-label="C++ Diamond Inheritance Problem and Virtual Inheritance">
      <g fontFamily="var(--font-mono)" fontSize="11" textAnchor="middle">
        {/* Left: Ambiguous */}
        <text x="135" y="16" fill="var(--ink-muted)" fontSize="10">WITHOUT virtual (2 copies of A)</text>
        <rect x="45" y="28" width="60" height="28" rx="4" fill="var(--accent-oops-soft)" stroke="var(--accent-oops)" />
        <text x="75" y="46" fill="var(--accent-oops)" fontWeight="600">A #1</text>
        <rect x="165" y="28" width="60" height="28" rx="4" fill="var(--accent-oops-soft)" stroke="var(--accent-oops)" />
        <text x="195" y="46" fill="var(--accent-oops)" fontWeight="600">A #2</text>

        <rect x="45" y="92" width="60" height="28" rx="4" fill="var(--surface)" stroke="var(--border-strong)" />
        <text x="75" y="110" fill="var(--ink)">B</text>
        <rect x="165" y="92" width="60" height="28" rx="4" fill="var(--surface)" stroke="var(--border-strong)" />
        <text x="195" y="110" fill="var(--ink)">C</text>

        <rect x="105" y="158" width="60" height="28" rx="4" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.5" />
        <text x="135" y="176" fill="var(--ink)" fontWeight="600">D</text>

        <g stroke="var(--ink-muted)" strokeWidth="1.4">
          <line x1="75" y1="56" x2="75" y2="92" />
          <line x1="195" y1="56" x2="195" y2="92" />
          <line x1="75" y1="120" x2="122" y2="158" />
          <line x1="195" y1="120" x2="148" y2="158" />
        </g>

        {/* Divider */}
        <line x1="290" y1="16" x2="290" y2="196" stroke="var(--border)" strokeDasharray="4 4" />

        {/* Right: Virtual inheritance */}
        <text x="435" y="16" fill="var(--accent-oops)" fontSize="10" fontWeight="600">WITH virtual public A (1 shared A)</text>
        <rect x="405" y="28" width="60" height="28" rx="4" fill="var(--accent-oops)" stroke="var(--accent-oops)" />
        <text x="435" y="46" fill="#ffffff" fontWeight="600">A</text>

        <rect x="345" y="92" width="60" height="28" rx="4" fill="var(--surface)" stroke="var(--accent-oops)" />
        <text x="375" y="110" fill="var(--ink)">B</text>
        <rect x="465" y="92" width="60" height="28" rx="4" fill="var(--surface)" stroke="var(--accent-oops)" />
        <text x="495" y="110" fill="var(--ink)">C</text>

        <rect x="405" y="158" width="60" height="28" rx="4" fill="var(--surface)" stroke="var(--ink)" strokeWidth="1.5" />
        <text x="435" y="176" fill="var(--ink)" fontWeight="600">D</text>

        <g stroke="var(--accent-oops)" strokeWidth="1.5">
          <line x1="422" y1="56" x2="375" y2="92" />
          <line x1="448" y1="56" x2="495" y2="92" />
          <line x1="375" y1="120" x2="422" y2="158" />
          <line x1="495" y1="120" x2="448" y2="158" />
        </g>
      </g>
    </svg>
  );
}
