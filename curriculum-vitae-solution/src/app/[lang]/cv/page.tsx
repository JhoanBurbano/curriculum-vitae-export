import type { Metadata } from "next";
import Link from "next/link";
import { CvPrintView, type CvDocData } from "@/components/cv-print/cv-print-view";
import { CvActions } from "@/components/cv-actions";
import { getCv, getEarlierRoles, getIndependent, getMajorRoles, getSiteUrl } from "@/lib/cv";
import { Eyebrow } from "@/components/ui/eyebrow";
import { assertLocale, getDictionary, localizePath } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { formatPeriod } from "@/lib/format";
import type { CvExperienceItem } from "@/types/cv";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = assertLocale((await params).lang);
  const t = getDictionary(lang).cv;
  return pageMetadata(lang, "/cv", { title: t.metaTitle, description: t.metaDescription });
}

/**
 * CV en pantalla (/cv y /en/cv) y fuente de los dos PDF.
 *
 * Cada idioma es un documento completo: `/cv` se lee en español para clientes de
 * LATAM y `/en/cv` en inglés para empresas y clientes fuera. Los dos salen de los
 * mismos datos del sitio (`cv-copy*.json`), así que el CV no puede contradecir
 * la web; `npm run cv:pdf` regenera los PDF desde estas páginas.
 */
export default async function CvPage({ params }: Props) {
  const lang = assertLocale((await params).lang);
  const t = getDictionary(lang).cv;
  const c = getCv(lang);
  const doc = c.cvDocument;
  const site = getSiteUrl();
  const projects = [...c.projects.web, ...c.projects.mobile];
  const utm = "utm_source=cv&utm_medium=pdf&utm_campaign=cv";
  // Los datos guardan "Present"/"launch"; cada CV los muestra en su idioma.
  const localized = (items: CvExperienceItem[]) => items.map((e) => ({ ...e, period: formatPeriod(e.period, lang) }));

  const data: CvDocData = {
    header: c.header,
    location: doc?.location ?? "Colombia",
    summary: doc?.summary ?? c.professionalSummary,
    selected: (doc?.selectedCases ?? [])
      .map((slug) => projects.find((p) => p.slug === slug))
      .filter((p): p is NonNullable<typeof p> => Boolean(p))
      .map((p) => ({
        slug: p.slug,
        title: p.title,
        description: p.description,
        highlight: p.highlight,
        impact: p.impact,
        url: `${site}${localizePath(lang, `/projects/${p.slug}`)}?${utm}`,
      })),
    roles: localized(getMajorRoles(c)),
    earlier: localized(getEarlierRoles(c)),
    independent: localized(getIndependent(c)),
    skills: c.coreSkills,
    tools: c.tools,
    education: c.education,
    languages: c.languages,
    githubUrl: c.footerLinks.find((l) => l.url.includes("github.com"))?.url,
  };

  return (
    <>
      {/* Cabecera de pantalla: no se imprime ni entra en el PDF. */}
      <div className="no-print border-b border-[var(--border)]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight sm:text-4xl">
            {c.header.nameLine1} {c.header.nameLine2}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
            {c.header.role ?? "AI Product Engineer"} — {c.header.promise ?? c.header.subtitle}
            {t.introSuffix}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={localizePath(lang, "/experience")}
              className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold transition hover:border-[var(--accent)]"
            >
              {t.detailed}
            </Link>
            <Link
              href={localizePath(lang, "/projects")}
              className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold transition hover:border-[var(--accent)]"
            >
              {t.cases}
            </Link>
          </div>
        </div>
      </div>

      <div className="cv-screen-stage pb-28">
        <CvPrintView data={data} labels={t.doc} />
      </div>

      <CvActions pdfBaseUrl={c.cvPdf.url} otherPdfUrl={t.otherPdfUrl} otherPdfLabel={t.otherPdf} />
    </>
  );
}
