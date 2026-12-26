import { notFound } from "next/navigation";
import { allProjects } from "contentlayer/generated";
import type { Metadata } from "next";
import "./mdx.css";
import {
  type AppLocale,
  DEFAULT_LOCALE,
  SITE_URL,
  alternatesFor,
  isLocale,
  localizedPath,
} from "../../../i18n/config";
import { Mdx } from "../../../components/mdx";
import { breadcrumbJsonLd, personRef } from "../../../lib/schema";
import { findLocalized, publishedLocales } from "../../../lib/pick-localized";
import { Header } from "./header";
import { RelatedProjects } from "./RelatedProjects";

const BASE_URL = SITE_URL;

type Props = {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
};

export function generateStaticParams() {
  const slugs = new Set(allProjects.map((project) => project.slug));
  return Array.from(slugs, (slug) => ({ slug }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const locale: AppLocale = isLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const project = findLocalized(allProjects, params.slug, locale);
  if (!project) return {};
  const path = `/projects/${params.slug}`;
  const alternates = alternatesFor(path, locale, publishedLocales(allProjects, params.slug));
  const enProject = findLocalized(allProjects, params.slug, DEFAULT_LOCALE);
  const imageUrl = enProject?.coverImage ? `${BASE_URL}${enProject.coverImage}` : undefined;

  return {
    title: project.title,
    description: project.description,
    alternates,
    openGraph: {
      title: project.title,
      description: project.description,
      url: alternates.canonical,
      type: "article",
      images: imageUrl ? [{ url: imageUrl }] : undefined,
    },
    twitter: {
      card: imageUrl ? "summary_large_image" : "summary",
      title: project.title,
      description: project.description,
      images: imageUrl ? [imageUrl] : undefined,
    },
  };
}

export default async function PostPage(props: Props) {
  const params = await props.params;
  const { slug } = params;
  const locale: AppLocale = isLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const project = findLocalized(allProjects, slug, locale);

  if (!project) {
    notFound();
  }

  const enProject = findLocalized(allProjects, slug, DEFAULT_LOCALE) ?? project;
  const canonical = `${BASE_URL}${localizedPath(`/projects/${slug}`, DEFAULT_LOCALE)}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: enProject.title,
    description: enProject.description,
    url: enProject.url ?? canonical,
    image: enProject.coverImage ? `${BASE_URL}${enProject.coverImage}` : undefined,
    author: personRef,
  };
  const breadcrumb = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Projects", path: "/projects" },
    { name: enProject.title, path: `/projects/${slug}` },
  ]);

  return (
    <>
      <div className="bg-zinc-50 min-h-screen">
        {/* JSON-LD structured data, serialized from trusted app constants (no user input). */}
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD from trusted app constants, no user input
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD from trusted app constants, no user input
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
        />
        <Header
          project={{
            slug: project.slug,
            url: project.url,
            title: project.title,
            description: project.description,
            repository: project.repository,
            company: project.company,
            wip: project.wip,
          }}
        />
        <div className="px-6 py-12 mx-auto max-w-4xl lg:px-8">
          <article className="prose prose-zinc prose-quoteless max-w-none">
            <Mdx code={project.body.code} />
          </article>
        </div>
      </div>
      <RelatedProjects slug={slug} locale={locale} />
    </>
  );
}
