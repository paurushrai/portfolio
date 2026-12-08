import type React from "react";
import { ViewTransition } from "react";

// List -> detail (cards, related links, detail back links) slides in the direction of
// travel while the card title travels into the page heading. Anything else crossfades.
// Main-page navigation uses MainPageTransition, which mutes these while it runs.
const ENTER = {
  "nav-forward": "nav-forward",
  "nav-back": "nav-back",
  default: "fade-in",
};
const EXIT = {
  "nav-forward": "nav-forward",
  "nav-back": "nav-back",
  default: "fade-out",
};

/** Route-level enter/exit animation. Used from template.tsx so it remounts per navigation. */
export function PageTransition({ children }: { children: React.ReactNode }): React.ReactElement {
  return (
    <ViewTransition enter={ENTER} exit={EXIT} default="none">
      {children}
    </ViewTransition>
  );
}
