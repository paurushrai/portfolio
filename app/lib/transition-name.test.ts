import { describe, expect, it } from "vitest";
import { toTransitionName } from "./transition-name";

describe("toTransitionName", () => {
  it("should_prefix_kind_when_slug_is_plain", () => {
    expect(toTransitionName("project-title", "metanotes")).toBe("project-title-metanotes");
  });

  it("should_produce_valid_ident_when_slug_starts_with_digit", () => {
    expect(toTransitionName("blog-title", "2024-recap")).toBe("blog-title-2024-recap");
  });

  it("should_escape_invalid_chars_when_slug_has_dots_or_spaces", () => {
    expect(toTransitionName("project-card", "next.js app")).toBe(
      "project-card-next_2e_js_20_app",
    );
  });

  it("should_differ_when_slugs_differ_only_by_dot_or_dash", () => {
    expect(toTransitionName("blog-title", "a.b")).not.toBe(toTransitionName("blog-title", "a-b"));
  });

  it("should_differ_when_slug_contains_a_literal_escape_sequence", () => {
    expect(toTransitionName("blog-title", "a_2e_b")).not.toBe(
      toTransitionName("blog-title", "a.b"),
    );
  });

  it("should_differ_per_kind_when_slug_is_same", () => {
    expect(toTransitionName("project-title", "x")).not.toBe(toTransitionName("project-card", "x"));
  });
});
