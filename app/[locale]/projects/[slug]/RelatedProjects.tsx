import { allProjects } from "contentlayer/generated";
import Link from "next/link";
import { type AppLocale, localizedPath } from "../../../i18n/config";
import { translations } from "../../../i18n/translations";
import { toProjectMeta } from "../../../lib/content-meta";
import { pickLocalized } from "../../../lib/pick-localized";
import { ProjectCard } from "../ProjectCard";

const RELATED_COUNT = 3;

type Props = {
  slug: string;
  locale: AppLocale;
};

/** Server component on purpose: only the picked cards reach the client, not every project. */
export function RelatedProjects({ slug, locale }: Props) {
  const t = translations[locale];

  const related = pickLocalized(allProjects, locale)
    .filter((p) => p.slug !== slug)
    .sort((a, b) => new Date(String(b.date ?? 0)).getTime() - new Date(String(a.date ?? 0)).getTime())
    .slice(0, RELATED_COUNT);

  if (related.length === 0) return null;

  return (
    <div className="relative px-6 py-16 mx-auto max-w-5xl lg:px-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-zinc-100 font-display">
          {t.projects.moreTitle}
        </h2>
        <Link
          href={localizedPath("/projects", locale)}
          transitionTypes={["nav-back"]}
          className="text-sm text-zinc-400 duration-200 hover:text-zinc-100"
        >
          {t.projects.viewAll} <span aria-hidden="true">&rarr;</span>
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {related.map((p) => (
          <ProjectCard key={p.slug} project={toProjectMeta(p, allProjects)} />
        ))}
      </div>
    </div>
  );
}
