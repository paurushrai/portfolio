"use client";

import { startTransition, useState, ViewTransition } from "react";
import { toTransitionName } from "../../lib/transition-name";
import { useLanguage } from "../../i18n/LanguageContext";
import { Card } from "../../components/card";
import Link from "next/link";
import { Briefcase } from "lucide-react";
import type { ProjectMeta } from "./page";
import { ProjectCard, toTeaser } from "./ProjectCard";
import {
  type CompanyTabId,
  type ProjectTab,
  companyToTabId,
  ProjectTabs,
} from "./ProjectTabs";

const PROJECT_PANEL_ID = "project-list-panel";

type Props = {
  projects: ProjectMeta[];
};

const FEATURED_PROJECTS = ["metanotes", "timesheets-appforest", "monostart-chrome-extension"];

export function LocaleProjectFilter({ projects }: Props) {
  const { language, t, localePath } = useLanguage();

  // Group by slug → { locale → project }
  const bySlug = new Map<string, Record<string, ProjectMeta>>();
  for (const p of projects) {
    let group = bySlug.get(p.slug);
    if (!group) {
      group = {};
      bySlug.set(p.slug, group);
    }
    group[p.locale] = p;
  }

  // Pick current locale, fall back to "en"
  const localed: ProjectMeta[] = [];
  bySlug.forEach((localeMap) => {
    const pick = localeMap[language] ?? localeMap.en;
    if (pick) localed.push(pick);
  });

  const published = localed.filter((p) => p.published);
  const featured = published.find((p) => p.slug === FEATURED_PROJECTS[0]);
  const top2 = published.find((p) => p.slug === FEATURED_PROJECTS[1]);
  const top3 = published.find((p) => p.slug === FEATURED_PROJECTS[2]);
  const sorted = published
    .filter((p) => !FEATURED_PROJECTS.includes(p.slug))
    .sort(
      (a, b) =>
        new Date(b.date ?? Number.POSITIVE_INFINITY).getTime() -
        new Date(a.date ?? Number.POSITIVE_INFINITY).getTime(),
    );

  const hasFeaturedSection = featured || top2 || top3;

  // Map each slug to a stable filter tab id, keyed on the English company so
  // filtering is consistent regardless of the active locale.
  const tabBySlug = new Map<string, CompanyTabId | null>();
  bySlug.forEach((localeMap, slug) => {
    const englishCompany = (localeMap.en ?? Object.values(localeMap)[0])?.company;
    tabBySlug.set(slug, companyToTabId(englishCompany));
  });

  const [activeTab, setActiveTab] = useState<CompanyTabId>("all");

  const tabs: readonly ProjectTab[] = [
    { id: "all", label: t.projects.all },
    { id: "testlify", label: "Testlify" },
    { id: "fuelbuddy", label: "FuelBuddy" },
    { id: "modocosm", label: "Modocosm" },
    { id: "personal", label: t.projects.personal },
  ];

  const filteredSorted =
    activeTab === "all"
      ? sorted
      : sorted.filter((p) => tabBySlug.get(p.slug) === activeTab);

  const wipPill = (show?: boolean) =>
    show ? (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium normal-case tracking-normal text-emerald-400 ring-1 ring-inset ring-emerald-500/20">
        <span
          className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"
          aria-hidden="true"
        />
        {t.projects.inProgress}
      </span>
    ) : null;

  return (
    <main className="px-6 pt-20 mx-auto space-y-8 max-w-7xl lg:px-8 md:space-y-16 md:pt-24 lg:pt-32">
      <div className="max-w-2xl mx-auto lg:mx-0">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-100 sm:text-4xl">
          {t.projects.title}
        </h1>
        <p className="mt-4 text-zinc-400">{t.projects.subtitle}</p>
      </div>
      <div className="w-full h-px bg-zinc-800" />

      {!hasFeaturedSection && sorted.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <p className="text-zinc-400 text-lg">{t.projects.empty}</p>
        </div>
      ) : (
        <>
          {hasFeaturedSection ? (
            <div className="grid grid-cols-1 gap-8 mx-auto lg:grid-cols-2">
              {featured ? (
                <Card>
                  <Link
                    href={localePath(`/projects/${featured.slug}`)}
                    transitionTypes={["nav-forward"]}
                  >
                    <article className="relative w-full h-full p-4 md:p-8">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-medium tracking-wide uppercase group-hover:text-zinc-200 duration-150">
                          <Briefcase className="w-4 h-4" />
                          <span>
                            {featured.company
                              ? featured.company
                              : t.projects.independent}
                          </span>
                        </div>
                        {wipPill(featured.wip)}
                      </div>
                      <ViewTransition name={toTransitionName("project-title", featured.slug)} share="text-morph">
                        <h2
                          id="featured-post"
                          className="mt-4 text-3xl font-bold text-zinc-100 group-hover:text-white sm:text-5xl xl:text-6xl font-display"
                        >
                          {featured.title}
                        </h2>
                      </ViewTransition>
                      <p className="mt-6 sm:mt-8 text-base sm:text-lg leading-8 duration-150 text-zinc-400 group-hover:text-zinc-300 pb-8 lg:pb-12">
                        {toTeaser(featured.description)}
                      </p>
                      <div className="absolute bottom-4 md:bottom-8">
                        <p className="hidden text-zinc-200 hover:text-zinc-50 lg:block">
                          {t.projects.readMore}{" "}
                          <span aria-hidden="true">&rarr;</span>
                        </p>
                      </div>
                    </article>
                  </Link>
                </Card>
              ) : null}

              <div className="flex flex-col w-full gap-8 mx-auto border-t border-gray-900/10 lg:mx-0 lg:border-t-0">
                {[top2, top3]
                  .filter((project): project is ProjectMeta => Boolean(project))
                  .map((project) => (
                    <ProjectCard key={project.slug} project={project} />
                  ))}
              </div>
            </div>
          ) : null}

          {hasFeaturedSection && (
            <div className="hidden w-full h-px md:block bg-zinc-800" />
          )}

          {sorted.length > 0 && (
            <div className="space-y-8">
              <ProjectTabs
                tabs={tabs}
                active={activeTab}
                // In a transition so React runs it as a view transition: the pill and
                // the cards animate from their old positions to their new ones.
                onChange={(id) => startTransition(() => setActiveTab(id))}
                label={t.projects.title}
                panelId={PROJECT_PANEL_ID}
              />
              {filteredSorted.length > 0 ? (
                <div
                  id={PROJECT_PANEL_ID}
                  role="tabpanel"
                  aria-labelledby={`project-tab-${activeTab}`}
                  className="grid items-start grid-cols-1 gap-4 mx-auto lg:mx-0 md:grid-cols-3"
                >
                  {[0, 1, 2].map((col) => (
                    <div key={col} className="grid grid-cols-1 gap-4">
                      {filteredSorted
                        .filter((_, i) => i % 3 === col)
                        .map((project) => (
                          <ViewTransition
                            key={project.slug}
                            name={toTransitionName("project-card", project.slug)}
                          >
                            <ProjectCard project={project} />
                          </ViewTransition>
                        ))}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-12 text-center text-zinc-400">{t.projects.empty}</p>
              )}
            </div>
          )}
        </>
      )}
    </main>
  );
}
