import { describe, expect, it } from "vitest";
import { findLocalized, publishedLocales } from "./pick-localized";

const items = [
  { slug: "full", locale: "en", published: true },
  { slug: "full", locale: "de", published: true },
  { slug: "full", locale: "fr", published: false },
  { slug: "english-only", locale: "en", published: true },
];

describe("findLocalized", () => {
  it("should_return_translation_when_it_exists", () => {
    expect(findLocalized(items, "full", "de")?.locale).toBe("de");
  });

  it("should_fall_back_to_english_when_translation_is_missing", () => {
    expect(findLocalized(items, "english-only", "de")?.locale).toBe("en");
  });

  it("should_return_undefined_when_slug_is_unknown", () => {
    expect(findLocalized(items, "nope", "en")).toBeUndefined();
  });
});

describe("publishedLocales", () => {
  it("should_list_only_published_translations_when_some_are_missing", () => {
    expect(publishedLocales(items, "full")).toEqual(["en", "de"]);
  });

  it("should_list_only_english_when_nothing_is_translated", () => {
    expect(publishedLocales(items, "english-only")).toEqual(["en"]);
  });

  it("should_be_empty_when_slug_is_unknown", () => {
    expect(publishedLocales(items, "nope")).toEqual([]);
  });
});
