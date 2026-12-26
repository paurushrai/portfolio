import { type AppLocale, DEFAULT_LOCALE, LOCALES } from "../i18n/config";

type Localizable = {
  slug: string;
  locale: string;
  published?: boolean;
};

/** Group by slug and pick each item's translation for `language`, falling back to English. */
export function pickLocalized<T extends Localizable>(items: T[], language: string): T[] {
  const bySlug = new Map<string, Record<string, T>>();
  for (const item of items) {
    let group = bySlug.get(item.slug);
    if (!group) {
      group = {};
      bySlug.set(item.slug, group);
    }
    group[item.locale] = item;
  }

  const result: T[] = [];
  bySlug.forEach((localeMap) => {
    const pick = localeMap[language] ?? localeMap.en;
    if (pick?.published) result.push(pick);
  });
  return result;
}

/** One item's translation for `language`, falling back to English. */
export function findLocalized<T extends Localizable>(
  items: T[],
  slug: string,
  language: string,
): T | undefined {
  const translations = items.filter((item) => item.slug === slug);
  return (
    translations.find((item) => item.locale === language) ??
    translations.find((item) => item.locale === DEFAULT_LOCALE)
  );
}

/** Locales a slug is really translated into, as opposed to served as an English fallback. */
export function publishedLocales(items: Localizable[], slug: string): AppLocale[] {
  return LOCALES.filter((locale) =>
    items.some((item) => item.slug === slug && item.locale === locale && item.published),
  );
}
