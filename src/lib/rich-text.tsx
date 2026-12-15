import React from "react";

/**
 * Cleanly renders inline `code` spans and **bold** emphasis everywhere
 * (prose, subtitles, interview Q&A, tables, key-points, MCQs) so raw markdown never leaks.
 */
export function renderRichText(text: string): React.ReactNode {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className="font-mono text-[0.86em] px-1.5 py-0.5 rounded-md bg-surface-subtle border border-border text-ink font-medium"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}
