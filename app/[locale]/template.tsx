import type React from "react";
import { PageTransition } from "@/app/components/page-transition";

// A template remounts on every navigation below it, so the page transition plays per route.
export default function Template({ children }: { children: React.ReactNode }): React.ReactElement {
  return <PageTransition>{children}</PageTransition>;
}
