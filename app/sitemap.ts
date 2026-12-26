import type { MetadataRoute } from "next";
import { allBlogs, allProjects } from "contentlayer/generated";
import { type AppLocale, DEFAULT_LOCALE, alternatesFor } from "./i18n/config";
import { publishedLocales } from "./lib/pick-localized";

type RouteSpec = {
	path: string;
	changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
	priority: number;
	lastModified?: Date;
	/** Locales the route is translated into. Omit when it exists in all of them. */
	locales?: AppLocale[];
};

/** Build a sitemap entry with per-locale hreflang alternates for a route. */
function localizedEntry(spec: RouteSpec): MetadataRoute.Sitemap[number] {
	const { canonical, languages } = alternatesFor(spec.path, DEFAULT_LOCALE, spec.locales);
	return {
		url: canonical,
		lastModified: spec.lastModified ?? new Date(),
		changeFrequency: spec.changeFrequency,
		priority: spec.priority,
		alternates: { languages },
	};
}

export default function sitemap(): MetadataRoute.Sitemap {
	const staticRoutes: RouteSpec[] = [
		{ path: "/", changeFrequency: "monthly", priority: 1 },
		{ path: "/about", changeFrequency: "monthly", priority: 0.8 },
		{ path: "/projects", changeFrequency: "weekly", priority: 0.9 },
		{ path: "/blogs", changeFrequency: "weekly", priority: 0.8 },
		{ path: "/services", changeFrequency: "monthly", priority: 0.7 },
		{ path: "/contact", changeFrequency: "yearly", priority: 0.5 },
		{ path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
	];

	const projectRoutes: RouteSpec[] = allProjects
		.filter((p) => p.published && p.locale === DEFAULT_LOCALE)
		.map((p) => ({
			path: `/projects/${p.slug}`,
			locales: publishedLocales(allProjects, p.slug),
			changeFrequency: "monthly" as const,
			priority: 0.7,
			lastModified: p.date ? new Date(p.date) : new Date(),
		}));

	const blogRoutes: RouteSpec[] = allBlogs
		.filter((b) => b.published && b.locale === DEFAULT_LOCALE)
		.map((b) => ({
			path: `/blogs/${b.slug}`,
			locales: publishedLocales(allBlogs, b.slug),
			changeFrequency: "monthly" as const,
			priority: 0.7,
			lastModified: new Date(b.date),
		}));

	return [...staticRoutes, ...projectRoutes, ...blogRoutes].map(localizedEntry);
}
