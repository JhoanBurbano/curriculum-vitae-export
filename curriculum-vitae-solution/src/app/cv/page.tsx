import type { Metadata } from "next";
import Link from "next/link";
import { CvPrintView } from "@/components/cv-print/cv-print-view";
import { CvActions } from "@/components/cv-actions";
import { getCv, getCvExperienceForPrint, getEmployment, getIndependent } from "@/lib/cv";
import { Eyebrow } from "@/components/ui/eyebrow";

export const metadata: Metadata = {
  title: "CV",
  description:
    "CV de Jhoan Burbano, AI Product Engineer: experiencia, capacidades y productos propios. Se lee en pantalla, se imprime y se descarga en PDF.",
  alternates: { canonical: "/cv" },
};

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
export default function CvPage() {
  const c = getCv();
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
          <Eyebrow>Curriculum vitae</Eyebrow>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight sm:text-4xl">
            {c.header.nameLine1} {c.header.nameLine2}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
            {c.header.role ?? "AI Product Engineer"} — {c.header.subtitle} El CV está en inglés,
            para procesos de selección: puedes leerlo aquí abajo, imprimirlo o descargar el PDF.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/experience"
              className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold transition hover:border-[var(--accent)]"
            >
              Trayectoria detallada
            </Link>
            <Link
              href="/projects"
              className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold transition hover:border-[var(--accent)]"
            >
              Casos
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
