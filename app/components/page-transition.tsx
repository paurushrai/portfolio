import type React from "react";
import { ViewTransition } from "react";

// Hierarchical moves (list -> detail, detail -> list) slide in the direction of travel;
// lateral moves between sections have no depth to show, so they only crossfade.
const ENTER = { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "fade-in" };
const EXIT = { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "fade-out" };

/** Route-level enter/exit animation. Used from template.tsx so it remounts per navigation. */
export function PageTransition({ children }: { children: React.ReactNode }): React.ReactElement {
  return (
    <ViewTransition enter={ENTER} exit={EXIT} default="none">
      {children}
    </ViewTransition>
  );
}
