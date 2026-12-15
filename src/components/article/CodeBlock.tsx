"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CodeBlockProps {
  code: string;
  language: "cpp" | "sql" | "text" | "http";
  title?: string;
  caption?: string;
}

const CPP_KEYWORDS = new Set([
  "class",
  "struct",
  "public",
  "private",
  "protected",
  "virtual",
  "override",
  "final",
  "const",
  "constexpr",
  "static",
  "inline",
  "friend",
  "explicit",
  "noexcept",
  "new",
  "delete",
  "nullptr",
  "this",
  "return",
  "if",
  "else",
  "for",
  "while",
  "switch",
  "case",
  "break",
  "continue",
  "void",
  "int",
  "double",
  "float",
  "char",
  "bool",
  "size_t",
  "auto",
  "using",
  "namespace",
  "template",
  "typename",
  "try",
  "catch",
  "throw",
  "true",
  "false",
]);

const SQL_KEYWORDS = new Set([
  "SELECT",
  "FROM",
  "WHERE",
  "JOIN",
  "INNER",
  "LEFT",
  "RIGHT",
  "FULL",
  "OUTER",
  "CROSS",
  "ON",
  "AS",
  "GROUP",
  "BY",
  "HAVING",
  "ORDER",
  "ASC",
  "DESC",
  "LIMIT",
  "OFFSET",
  "INSERT",
  "INTO",
  "VALUES",
  "UPDATE",
  "SET",
  "DELETE",
  "CREATE",
  "TABLE",
  "INDEX",
  "PRIMARY",
  "KEY",
  "FOREIGN",
  "REFERENCES",
  "NOT",
  "NULL",
  "AND",
  "OR",
  "IN",
  "EXISTS",
  "DISTINCT",
  "OVER",
  "PARTITION",
  "WITH",
  "BEGIN",
  "COMMIT",
  "ROLLBACK",
  "TRANSACTION",
  "ISOLATION",
  "LEVEL",
  "EXPLAIN",
  "ANALYZE",
  "UNION",
  "ALL",
  "CASE",
  "WHEN",
  "THEN",
  "ELSE",
  "END",
  "COUNT",
  "SUM",
  "AVG",
  "MAX",
  "MIN",
  "DENSE_RANK",
  "RANK",
  "ROW_NUMBER",
]);

function highlightLine(line: string, language: CodeBlockProps["language"]): React.ReactNode {
  if (language === "text" || language === "http") {
    return line;
  }

  // Handle single-line comments first
  const commentToken = language === "cpp" ? "//" : "--";
  const commentIdx = line.indexOf(commentToken);
  const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : "";

  if (language === "cpp" && codePart.trimStart().startsWith("#")) {
    return (
      <>
        <span className="text-amber-300">{codePart}</span>
        {commentPart && <span className="text-zinc-500 italic">{commentPart}</span>}
      </>
    );
  }

  const tokens = codePart.split(/("[^"]*"|'[^']*'|\b[A-Za-z_][A-Za-z0-9_]*\b|\b\d+\b)/g);

  return (
    <>
      {tokens.map((tok, idx) => {
        if (!tok) return null;
        if (tok.startsWith('"') || tok.startsWith("'")) {
          return (
            <span key={idx} className="text-emerald-300">
              {tok}
            </span>
          );
        }
        if (/^\d+$/.test(tok)) {
          return (
            <span key={idx} className="text-amber-300">
              {tok}
            </span>
          );
        }
        if (language === "cpp" && CPP_KEYWORDS.has(tok)) {
          return (
            <span key={idx} className="text-sky-300 font-medium">
              {tok}
            </span>
          );
        }
        if (language === "sql" && SQL_KEYWORDS.has(tok.toUpperCase())) {
          return (
            <span key={idx} className="text-sky-300 font-medium">
              {tok}
            </span>
          );
        }
        if (language === "cpp" && (tok === "std" || tok === "cout" || tok === "endl" || tok === "move" || tok === "unique_ptr" || tok === "shared_ptr" || tok === "mutex" || tok === "lock_guard" || tok === "thread")) {
          return (
            <span key={idx} className="text-orange-300">
              {tok}
            </span>
          );
        }
        return <React.Fragment key={idx}>{tok}</React.Fragment>;
      })}
      {commentPart && <span className="text-zinc-500 italic">{commentPart}</span>}
    </>
  );
}

export function CodeBlock({ code, language, title, caption }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const lines = code.trimEnd().split("\n");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code.trimEnd());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const langLabel =
    language === "cpp" ? "C++20" : language === "sql" ? "SQL" : language === "http" ? "HTTP" : "TEXT";

  return (
    <figure className="my-6 rounded-lg overflow-hidden border border-[var(--code-border)] bg-[var(--code-bg)] text-[var(--code-ink)]">
      <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800/90 bg-zinc-900/70">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="font-mono text-[11px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300">
            {langLabel}
          </span>
          {title && (
            <span className="font-mono text-xs text-zinc-400 truncate">{title}</span>
          )}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-xs font-mono text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
          aria-label="Copy code"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto p-4 font-mono text-[13px] leading-[1.65]">
        <pre className="m-0">
          <code>
            {lines.map((line, i) => (
              <div key={i} className="table-row">
                <span className="table-cell pr-4 select-none text-right text-zinc-600 text-[11px] tabular-nums w-8">
                  {i + 1}
                </span>
                <span className="table-cell whitespace-pre">
                  {highlightLine(line, language)}
                </span>
              </div>
            ))}
          </code>
        </pre>
      </div>
      {caption && (
        <figcaption className="px-4 py-2 text-xs text-zinc-400 border-t border-zinc-800/80 bg-zinc-900/40">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
