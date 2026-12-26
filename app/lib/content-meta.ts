import type { Blog, Project } from "contentlayer/generated";
import { DEFAULT_LOCALE } from "../i18n/config";
import { findLocalized } from "./pick-localized";

// Card data sent to client components. Never pass a whole Contentlayer document to
// one: its body runs to tens of kilobytes, and its `path` and `_id` ("/projects/de/x")
// look like URLs to crawlers but are not routes.

export type ProjectMeta = {
  slug: string;
  title: string;
  description: string;
  date?: string;
  company?: string;
  /** Untranslated company, for filtering consistently across locales. */
  englishCompany?: string;
  wip?: boolean;
};

export type BlogMeta = {
  slug: string;
  title: string;
  description: string;
  date: string;
  coverImage?: string;
  tags: string[];
  readingTime: number;
};

export function toProjectMeta(project: Project, allProjects: Project[]): ProjectMeta {
  return {
    slug: project.slug,
    title: project.title,
    description: project.description,
    date: project.date ? String(project.date) : undefined,
    company: project.company,
    englishCompany: findLocalized(allProjects, project.slug, DEFAULT_LOCALE)?.company,
    wip: project.wip,
  };
}

export function toBlogMeta(blog: Blog): BlogMeta {
  return {
    slug: blog.slug,
    title: blog.title,
    description: blog.description,
    date: String(blog.date),
    coverImage: blog.coverImage,
    tags: blog.tags ?? [],
    readingTime: blog.readingTime,
  };
}
