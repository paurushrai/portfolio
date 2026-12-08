import { isLocale } from "../i18n/config";

export type NavDirection = "forward" | "back";

/**
 * Sections in the order the nav shows them. The nav renders from this list and page
 * transitions use it for direction, so the slide always matches the order on screen.
 * Services is left out on purpose: it is shared directly with freelance clients and kept
 * in sitemap.ts.
 */
export const NAV_SECTIONS = ["about", "projects", "blogs", "contact"] as const;

// Only the pathname matters; the base just lets URL parse relative hrefs.
const PARSE_BASE = "http://localhost";

/** Path segments below the locale: "/de/projects/x" is ["projects", "x"]. */
function routeSegments(href: string): string[] {
  const segments = new URL(href, PARSE_BASE).pathname.split("/").filter(Boolean);
  return segments.length > 0 && isLocale(segments[0]) ? segments.slice(1) : segments;
}

/** Home is 0, nav sections follow in nav order, pages outside the nav (privacy) come last. */
function sectionRank(section: string | undefined): number {
  if (section === undefined) return 0;
  const index = (NAV_SECTIONS as readonly string[]).indexOf(section);
  return index === -1 ? NAV_SECTIONS.length + 1 : index + 1;
}

/**
 * Which way a navigation moves. Between sections it follows the nav order (later in the
 * nav is forward); within a section, going deeper or to a sibling is forward and going up
 * is back.
 */
export function navDirection(from: string, to: string): NavDirection {
  const fromSegments = routeSegments(from);
  const toSegments = routeSegments(to);
  if (fromSegments[0] !== toSegments[0]) {
    return sectionRank(toSegments[0]) < sectionRank(fromSegments[0]) ? "back" : "forward";
  }
  return toSegments.length < fromSegments.length ? "back" : "forward";
}
