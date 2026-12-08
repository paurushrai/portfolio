/** Shared-element groups that morph across a view transition. */
export type TransitionKind = "project-title" | "blog-title" | "project-card";

// Everything outside [a-zA-Z0-9-] is escaped, including "_" itself, because "_" marks escapes.
const ESCAPED_CHARS = /[^a-zA-Z0-9-]/gu;

/**
 * Builds a `view-transition-name` that is always a valid CSS ident and unique per slug.
 * The kind prefix guarantees a leading letter (slugs may start with a digit). Characters an
 * ident can't hold are escaped as `_<hex code point>_` rather than replaced, so slugs like
 * `a.b` and `a-b` never collide: a duplicate name on one page cancels the whole transition.
 */
export function toTransitionName(kind: TransitionKind, slug: string): string {
  const escaped = slug.replace(
    ESCAPED_CHARS,
    (char) => `_${(char.codePointAt(0) ?? 0).toString(16)}_`,
  );
  return `${kind}-${escaped}`;
}
