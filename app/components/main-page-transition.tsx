"use client";

import { usePathname } from "next/navigation";
import { TransitionRouter } from "next-transition-router";
import type React from "react";
import { useEffect, useRef } from "react";
import { type NavDirection, navDirection } from "../lib/nav-direction";

/** The element that moves; the nav bar lives outside it and stays put, like a native push. */
const CONTENT_ID = "main-content";

/** Set on <html> while a page transition runs; global.css uses it to mute view transitions. */
const TRANSITION_ATTR = "data-page-transition";

/** How far the page travels. Short enough to read as a push, not a carousel. */
const SHIFT_PX = 40;

// Exit is quick and accelerates away (--ease-in-out); enter starts fast and lands soft
// (--ease-out), so the eye follows the new page rather than the old one.
const EXIT: KeyframeAnimationOptions = {
  duration: 220,
  easing: "cubic-bezier(0.65, 0, 0.35, 1)",
  fill: "forwards",
};
const ENTER: KeyframeAnimationOptions = {
  duration: 450,
  easing: "cubic-bezier(0.16, 1, 0.3, 1)",
  fill: "forwards",
};

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Forward pages leave to the left and arrive from the right; back is the mirror image. */
function offset(direction: NavDirection, phase: "exit" | "enter"): string {
  const sign = (direction === "forward") === (phase === "exit") ? -1 : 1;
  return `${sign * SHIFT_PX}px 0`;
}

/**
 * Resolves when the animation ends or is cancelled. Cancellation is expected here (a newer
 * transition replaced this one), so it is not treated as a failure.
 */
function settle(animation: Animation): Promise<void> {
  return animation.finished.then(
    () => undefined,
    (error: unknown) => {
      if (error instanceof DOMException && error.name === "AbortError") return;
      throw error;
    },
  );
}

/**
 * Slides the new page in. Started on top of any held exit frame, so the page never flashes
 * in unanimated. Afterwards every animation is dropped: they all end at the element's own
 * style, and a lingering transform would re-anchor the fixed headers inside the page.
 */
async function slideIn(content: HTMLElement, direction: NavDirection): Promise<void> {
  await settle(
    content.animate(
      [
        { opacity: 0, translate: offset(direction, "enter") },
        { opacity: 1, translate: "0 0" },
      ],
      ENTER,
    ),
  );
  for (const finished of content.getAnimations()) finished.cancel();
}

/** True when the browser already animated this history step (e.g. Safari's swipe-back). */
function browserAnimated(event: PopStateEvent): boolean {
  return "hasUAVisualTransition" in event && event.hasUAVisualTransition === true;
}

/**
 * Browser back/forward swaps the page instantly (React skips view transitions on history
 * navigation), so there is no old page left to animate out. Slide the new one in instead,
 * in the same direction a link click would use.
 */
function useHistorySlide(): void {
  const pathname = usePathname();
  const pathRef = useRef(pathname);

  useEffect(() => {
    pathRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    const onPopState = (event: PopStateEvent): void => {
      const from = pathRef.current;
      const to = window.location.pathname;
      const content = document.getElementById(CONTENT_ID);
      if (!content || !from || from === to || browserAnimated(event) || prefersReducedMotion()) {
        return;
      }
      for (const running of content.getAnimations()) running.cancel();
      void slideIn(content, navDirection(from, to));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);
}

/**
 * Transition between main pages (links using next-transition-router's `Link`): the page
 * slides out and fades in the direction of travel, the route changes while it is hidden,
 * then the new page slides in from the other side. Browser back/forward plays the slide-in.
 * Direction follows the nav order.
 */
export function MainPageTransition({ children }: { children: React.ReactNode }): React.ReactElement {
  const directionRef = useRef<NavDirection>("forward");
  useHistorySlide();

  const leave = async (next: () => void, from?: string, to?: string): Promise<void> => {
    const content = document.getElementById(CONTENT_ID);
    if (!content || prefersReducedMotion()) {
      next();
      return;
    }
    const direction = from && to ? navDirection(from, to) : "forward";
    directionRef.current = direction;
    for (const running of content.getAnimations()) running.cancel();
    document.documentElement.setAttribute(TRANSITION_ATTR, "");
    await settle(
      content.animate(
        [
          { opacity: 1, translate: "0 0" },
          { opacity: 0, translate: offset(direction, "exit") },
        ],
        EXIT,
      ),
    );
    next();
  };

  const enter = async (next: () => void): Promise<void> => {
    const content = document.getElementById(CONTENT_ID);
    if (content && document.documentElement.hasAttribute(TRANSITION_ATTR)) {
      await slideIn(content, directionRef.current);
      document.documentElement.removeAttribute(TRANSITION_ATTR);
    }
    next();
  };

  return (
    <TransitionRouter leave={leave} enter={enter}>
      {children}
    </TransitionRouter>
  );
}
