import React from "react";
import type { SubjectId } from "@/types/curriculum";

/**
 * Hand-crafted minimalist 1-color technical SVG emblems (1.5px architectural linework).
 * Zero raster AI images, zero clutter.
 */
export function SubjectMark({
  id,
  className = "w-4 h-4",
}: {
  id: SubjectId;
  className?: string;
}) {
  switch (id) {
    case "os":
      // Minimalist CPU die + pins
      return (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <rect x="5" y="5" width="10" height="10" rx="1.5" />
          <rect x="8" y="8" width="4" height="4" rx="0.5" />
          <path d="M8 2.5V5M12 2.5V5M8 15V17.5M12 15V17.5M2.5 8H5M2.5 12H5M15 8H17.5M15 12H17.5" strokeLinecap="round" />
        </svg>
      );
    case "dbms":
      // Minimalist stacked storage cylinder
      return (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <ellipse cx="10" cy="4.75" rx="6.5" ry="2.25" />
          <path d="M3.5 4.75V15.25C3.5 16.5 6.4 17.5 10 17.5C13.6 17.5 16.5 16.5 16.5 15.25V4.75" />
          <path d="M3.5 10C3.5 11.25 6.4 12.25 10 12.25C13.6 12.25 16.5 11.25 16.5 10" />
        </svg>
      );
    case "cn":
      // Minimalist packet graph (3 routed nodes)
      return (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <circle cx="4.5" cy="10" r="2.25" />
          <circle cx="15.5" cy="5" r="2.25" />
          <circle cx="15.5" cy="15" r="2.25" />
          <path d="M6.6 9L13.4 6M6.6 11L13.4 14M15.5 7.25V12.75" />
        </svg>
      );
    case "oops":
      // Minimalist class hierarchy / memory brackets
      return (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
          <rect x="7" y="2.5" width="6" height="4" rx="1" />
          <rect x="2.5" y="13.5" width="6" height="4" rx="1" />
          <rect x="11.5" y="13.5" width="6" height="4" rx="1" />
          <path d="M10 6.5V10M5.5 13.5V10H14.5V13.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}
