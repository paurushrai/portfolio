import { describe, expect, it } from "vitest";
import { LOCALES, SITE_URL, alternatesFor } from "./config";

const PATH = "/projects/x";

describe("alternatesFor", () => {
  it("should_self_canonicalize_with_all_locales_when_no_list_is_given", () => {
    const { canonical, languages } = alternatesFor("/about", "de");
    expect(canonical).toBe(`${SITE_URL}/de/about`);
    expect(Object.keys(languages)).toEqual(["x-default", ...LOCALES]);
  });

  it("should_self_canonicalize_when_locale_is_translated", () => {
    expect(alternatesFor(PATH, "de", ["en", "de"]).canonical).toBe(`${SITE_URL}/de${PATH}`);
  });

  it("should_point_to_english_when_locale_is_not_translated", () => {
    expect(alternatesFor(PATH, "de", ["en"])).toEqual({
      canonical: `${SITE_URL}${PATH}`,
      languages: { "x-default": `${SITE_URL}${PATH}`, en: `${SITE_URL}${PATH}` },
    });
  });
});
