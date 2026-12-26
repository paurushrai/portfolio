import { notFound } from "next/navigation";
import { allBlogs } from "contentlayer/generated";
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
import { AUTHOR_NAME, breadcrumbJsonLd, personRef } from "../../../lib/schema";
import { findLocalized, publishedLocales } from "../../../lib/pick-localized";
import { Header } from "./header";
import { RelatedBlogs } from "./RelatedBlogs";

const BASE_URL = SITE_URL;

type Props = {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
};

export function generateStaticParams() {
  const slugs = new Set(allBlogs.map((blog) => blog.slug));
  return Array.from(slugs, (slug) => ({ slug }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const locale: AppLocale = isLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const blog = findLocalized(allBlogs, params.slug, locale);
  if (!blog) return {};

  const path = `/blogs/${params.slug}`;
  const alternates = alternatesFor(path, locale, publishedLocales(allBlogs, params.slug));
  const imageUrl = blog.coverImage ? `${BASE_URL}${blog.coverImage}` : undefined;

  return {
    title: `${blog.title} | Paurush Rai`,
    description: blog.description,
    keywords: blog.tags,
    authors: [{ name: AUTHOR_NAME, url: BASE_URL }],
    alternates,
    openGraph: {
      title: blog.title,
      description: blog.description,
      url: alternates.canonical,
      type: "article",
      publishedTime: String(blog.date),
      authors: [AUTHOR_NAME],
      tags: blog.tags,
      images: imageUrl ? [{ url: imageUrl }] : undefined,
    },
    twitter: {
      card: imageUrl ? "summary_large_image" : "summary",
      title: blog.title,
      description: blog.description,
      images: imageUrl ? [imageUrl] : undefined,
    },
  };
}

export default async function BlogPostPage(props: Props) {
  const params = await props.params;
  const { slug } = params;
  const locale: AppLocale = isLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const blog = findLocalized(allBlogs, slug, locale);

  if (!blog) {
    notFound();
  }

  const enBlog = findLocalized(allBlogs, slug, DEFAULT_LOCALE) ?? blog;
  const canonical = `${BASE_URL}${localizedPath(`/blogs/${slug}`, DEFAULT_LOCALE)}`;
  const imageUrl = enBlog.coverImage ? `${BASE_URL}${enBlog.coverImage}` : undefined;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: enBlog.title,
    description: enBlog.description,
    datePublished: String(enBlog.date),
    dateModified: String(enBlog.date),
    image: imageUrl,
    mainEntityOfPage: canonical,
    keywords: enBlog.tags?.join(", "),
    author: personRef,
    publisher: personRef,
  };
  const breadcrumb = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blogs" },
    { name: enBlog.title, path: `/blogs/${slug}` },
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
          blog={{
            slug: blog.slug,
            title: blog.title,
            description: blog.description,
            date: String(blog.date),
            readingTime: blog.readingTime,
            tags: blog.tags ?? [],
          }}
        />
        <div className="px-6 py-12 mx-auto max-w-3xl lg:px-8">
          <article className="prose prose-zinc prose-quoteless max-w-none">
            <Mdx code={blog.body.code} />
          </article>
        </div>
      </div>
      <RelatedBlogs slug={slug} locale={locale} />
    </>
  );
}
