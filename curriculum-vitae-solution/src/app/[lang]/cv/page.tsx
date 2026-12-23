import type { Metadata } from "next";
import Link from "next/link";
import { CvPrintView } from "@/components/cv-print/cv-print-view";
import { CvActions } from "@/components/cv-actions";
import { getCv, getCvExperienceForPrint, getEmployment, getIndependent } from "@/lib/cv";
import { Eyebrow } from "@/components/ui/eyebrow";
import { assertLocale, getDictionary, localizePath } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = assertLocale((await params).lang);
  const t = getDictionary(lang).cv;
  return pageMetadata(lang, "/cv", { title: t.metaTitle, description: t.metaDescription });
}

/**
 * CV en pantalla (/cv).
 *
 * Se lee completo aquí mismo: el PDF es una salida más, no el único camino. Un
 * reclutador que llega desde LinkedIn en el móvil no descarga un PDF de 2 MB para
 * decidir si sigue leyendo, y hasta ahora esta página tenía como única acción un
 * botón de descarga.
 *
 * Los datos salen del mismo `cv-copy.json` que el resto del sitio (§32), así que
 * CV y web no pueden contradecirse: no hay dos fuentes que mantener en paralelo.
 */
export default async function CvPage({ params }: Props) {
  const lang = assertLocale((await params).lang);
  const t = getDictionary(lang).cv;
  // Cada idioma toma su JSON: `/cv` queda exactamente como antes y `/en/cv` no
  // arrastra las descripciones en español. El PDF descargable es el mismo.
  const c = getCv(lang);
  const intro = c.header;
  const payload = {
    header: c.header,
    professionalSummary: c.professionalSummary,
    softSkills: c.softSkillsEn ?? c.softSkills,
    coreSkills: c.coreSkills,
    tools: c.tools,
    experience: getCvExperienceForPrint(getEmployment(c)),
    independent: getIndependent(c),
    footerLinks: c.footerLinks,
    education: c.education,
    languages: c.languages,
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
            {intro.role ?? "AI Product Engineer"} — {intro.promise ?? intro.subtitle}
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

      <div className="pb-28" lang="en">
        <CvPrintView data={payload} />
      </div>

      <CvActions pdfBaseUrl={c.cvPdf.url} />
    </>
  );
}
