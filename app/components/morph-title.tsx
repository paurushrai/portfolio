"use client";

import type React from "react";
import { Fragment, useEffect, useLayoutEffect, useRef } from "react";
import { toTransitionName } from "../lib/transition-name";

export type MorphKind = "project" | "blog";

const WORD_ATTR = "data-morph-word";

/**
 * The title the card <-> page transition morphs, as "kind:slug". Module state because it
 * must survive the route change: the page heading sets it, so going back names the
 * matching card's words and they morph back into it.
 */
let activeMorph: string | null = null;

function clearAllWordNames(): void {
  for (const word of document.querySelectorAll<HTMLElement>(`[${WORD_ATTR}]`)) {
    word.style.removeProperty("view-transition-name");
    word.style.removeProperty("view-transition-class");
  }
}

/**
 * Gives each visible word its own view-transition name, so the browser flies every word
 * from its card position to its heading position (and re-wraps the lines in motion) instead
 * of crossfading two differently wrapped blocks. Words cut off by line-clamp are skipped:
 * their snapshots would float out below the card.
 */
function nameWords(title: HTMLElement, kind: MorphKind, slug: string): void {
  const visibleBottom = title.getBoundingClientRect().bottom;
  const words = title.querySelectorAll<HTMLElement>(`[${WORD_ATTR}]`);
  words.forEach((word, index) => {
    if (word.getBoundingClientRect().top >= visibleBottom) return;
    const name = toTransitionName(`${kind}-word`, `${slug}-${index}`);
    word.style.setProperty("view-transition-name", name);
    word.style.setProperty("view-transition-class", "title-word");
  });
}

type MorphTitleProps = {
  as: "h1" | "h2";
  kind: MorphKind;
  slug: string;
  text: string;
  className?: string;
  id?: string;
  /** The detail page heading (always morphs) rather than a card title (morphs on demand). */
  isPage?: boolean;
};

/** A card or page title whose words morph between the card and the detail page heading. */
export function MorphTitle({
  as: Tag,
  kind,
  slug,
  text,
  className,
  id,
  isPage = false,
}: MorphTitleProps): React.ReactElement {
  const ref = useRef<HTMLHeadingElement>(null);
  const key = `${kind}:${slug}`;

  // Layout effect: it runs before the browser captures the new page, so the names are in
  // place for the transition that is rendering this title.
  useLayoutEffect(() => {
    const title = ref.current;
    if (!title) return;
    if (isPage) activeMorph = key;
    if (isPage || activeMorph === key) nameWords(title, kind, slug);
  }, [isPage, key, kind, slug]);

  // A card names its words on click. This native listener on the link fires before React's
  // delegated handler starts the navigation, so the old snapshot already has the names.
  useEffect(() => {
    const title = ref.current;
    const link = title?.closest("a");
    if (isPage || !title || !link) return;
    const onClick = (): void => {
      clearAllWordNames();
      activeMorph = key;
      nameWords(title, kind, slug);
    };
    link.addEventListener("click", onClick);
    return () => link.removeEventListener("click", onClick);
  }, [isPage, key, kind, slug]);

  const words = text.split(" ");
  return (
    <Tag ref={ref} id={id} className={className}>
      {words.map((word, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: words are positional; the index is their identity
        <Fragment key={index}>
          {/* inline-block so each word is one box to capture; the space stays outside it,
              where it can still collapse and wrap like normal text. */}
          <span {...{ [WORD_ATTR]: "" }} className="inline-block">
            {word}
          </span>
          {index < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
