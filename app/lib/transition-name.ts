/** Shared-element groups that morph across a view transition. */
export type TransitionKind = "project-title" | "blog-title" | "project-card";

const NON_IDENT_CHARS = /[^a-zA-Z0-9_-]/g;

/**
 * Builds a `view-transition-name` that is always a valid CSS ident. The kind prefix
 * guarantees a leading letter (slugs may start with a digit), and any character an
 * ident can't hold is replaced, because an invalid name silently cancels the morph.
 */
export function toTransitionName(kind: TransitionKind, slug: string): string {
  return `${kind}-${slug.replace(NON_IDENT_CHARS, "-")}`;
}
