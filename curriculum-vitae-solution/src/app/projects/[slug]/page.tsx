import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectDetailView } from "@/components/project-detail-view";
import { PageMotion } from "@/providers/page-motion";
import { getCv } from "@/lib/cv";
import { getAllProjects, getProjectBySlug, getRelatedProjects } from "@/lib/projects";
import { JsonLdBreadcrumb, JsonLdCase } from "@/components/json-ld";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  const cv = getCv();
  return getAllProjects(cv).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getProjectBySlug(getCv(), slug);
  if (!p) return { title: "Proyecto" };
  return {
    title: p.title,
    description: p.description,
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: {
      type: "article",
      title: p.title,
      description: p.description,
      url: `/projects/${p.slug}`,
    },
  };
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const c = getCv();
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
      />
      <JsonLdBreadcrumb
        items={[
          { name: "Inicio", path: "/" },
          { name: "Trabajo", path: "/projects" },
          { name: p.title, path: `/projects/${p.slug}` },
        ]}
      />
      <ProjectDetailView
        project={p}
        related={related}
        serviceId={c.services?.find((sv) => sv.caseStudySlug === p.slug)?.id}
        bookingUrl={c.header.bookingUrl}
      />
    </PageMotion>
  );
}
