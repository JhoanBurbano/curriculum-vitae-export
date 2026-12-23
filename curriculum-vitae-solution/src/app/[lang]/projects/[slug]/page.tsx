import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectDetailView } from "@/components/project-detail-view";
import { PageMotion } from "@/providers/page-motion";
import { getCv } from "@/lib/cv";
import { getAllProjects, getProjectBySlug, getRelatedProjects } from "@/lib/projects";
import { JsonLdBreadcrumb, JsonLdCase } from "@/components/json-ld";
import { assertLocale, getDictionary, localizePath, type Locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ lang: string; slug: string }> };

/**
 * Un slug que no existe no llega a renderizar la página: con `[lang]` como
 * layout raíz, un `notFound()` lanzado desde una página produce un documento de
 * error sin HTML (el 404 solo se pinta al hidratar). Como ruta no encontrada lo
 * sirve `app/global-not-found.tsx`, con HTML completo y status 404.
 */
export const dynamicParams = false;

export function generateStaticParams({ params }: { params: { lang: string } }) {
  const cv = getCv(params.lang as Locale);
  return getAllProjects(cv).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: rawLang, slug } = await params;
  const lang = assertLocale(rawLang);
  const p = getProjectBySlug(getCv(lang), slug);
  if (!p) return { title: getDictionary(lang).project.metaFallback };
  return pageMetadata(lang, `/projects/${p.slug}`, {
    title: p.title,
    description: p.description,
    type: "article",
    extra: { title: p.title },
  });
}

export default async function ProjectDetailPage({ params }: Props) {
  const { lang: rawLang, slug } = await params;
  const lang = assertLocale(rawLang);
  const t = getDictionary(lang);
  const c = getCv(lang);
  const p = getProjectBySlug(c, slug);
  if (!p) notFound();

  const related = getRelatedProjects(c, p.slug, 2);

  return (
    <PageMotion>
      <JsonLdCase
        title={p.title}
        description={p.description}
        slug={p.slug}
        stack={p.stack}
        year={p.year}
        lang={lang}
      />
      <JsonLdBreadcrumb
        items={[
          { name: t.breadcrumb.home, path: localizePath(lang, "/") },
          { name: t.breadcrumb.work, path: localizePath(lang, "/projects") },
          { name: p.title, path: localizePath(lang, `/projects/${p.slug}`) },
        ]}
      />
      <ProjectDetailView
        project={p}
        related={related}
        serviceId={c.services?.find((sv) => sv.caseStudySlug === p.slug)?.id}
        bookingUrl={c.header.bookingUrl}
        lang={lang}
      />
    </PageMotion>
  );
}
