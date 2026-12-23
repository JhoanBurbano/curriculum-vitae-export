import type { Metadata } from "next";
import Link from "next/link";
import { ClarityTrackedLink } from "@/components/clarity-tracked-link";
import { PageMotion } from "@/providers/page-motion";
import { CareerProgression } from "@/components/career-progression";
import { getCv, getSummaryEs } from "@/lib/cv";
import { Eyebrow } from "@/components/ui/eyebrow";

export const metadata: Metadata = {
  title: "Sobre mí",
  description:
    "AI Product Engineer: builder, producto, AI, sistemas de alto riesgo, productos de dominio y liderazgo técnico. Seis afirmaciones, no una autobiografía.",
  alternates: { canonical: "/about" },
};

/**
 * About (§30) + Taekwon-Do como diferenciador (§31).
 *
 * No es una biografía genérica: son seis pilares que un equipo o un founder
 * necesita antes de decidir. Y el Taekwon-Do no aparece como afición al final,
 * sino como lo que explica de dónde salen Caucana, Academy Manager y Boolgool.
 */
export default function AboutPage() {
  const c = getCv();
  const about = c.about;

  return (
    <PageMotion>
      <div className="border-b border-[var(--border)]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <Eyebrow>Sobre mí</Eyebrow>
          <h1 className="mt-3 max-w-3xl font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl">
            {c.header.role ?? "AI Product Engineer"}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
            {getSummaryEs(c)}
          </p>
          {about?.intro && (
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">{about.intro}</p>
          )}
        </div>
      </div>

      {about?.pillars && about.pillars.length > 0 && (
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <ul className="grid gap-px overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--border)] md:grid-cols-2">
            {about.pillars.map((p) => (
              <li key={p.title} className="flex flex-col bg-[var(--bg)] p-6 sm:p-8">
                <h2 className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight text-[var(--accent-ink)]">
                  {p.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{p.body}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {about?.domainNote && (
        <section className="border-t border-[var(--border)] bg-[var(--surface)]/40">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="max-w-3xl">
              <Eyebrow>Dominio</Eyebrow>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">
                De dónde salen mis productos
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[var(--muted)] sm:text-lg">{about.domainNote}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/projects/caucana-taekwondo"
                  className="inline-flex rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm font-semibold transition hover:border-[var(--accent)]"
                >
                  Caucana
                </Link>
                <Link
                  href="/projects/academy-manager"
                  className="inline-flex rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm font-semibold transition hover:border-[var(--accent)]"
                >
                  Academy Manager
                </Link>
                <Link
                  href="/projects/boolgool"
                  className="inline-flex rounded-full border border-[var(--border)] bg-[var(--bg)] px-4 py-2 text-sm font-semibold transition hover:border-[var(--accent)]"
                >
                  Boolgool
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      <CareerProgression stages={c.careerProgression} />

      <section className="border-t border-[var(--border)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-14 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-16">
          <div>
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold">¿Seguimos?</h2>
            <p className="mt-2 max-w-xl text-sm text-[var(--muted)]">
              El CV completo, la trayectoria detallada o una conversación sobre tu producto.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/cv"
              className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold hover:border-[var(--accent)]"
            >
              Ver CV
            </Link>
            <Link
              href="/experience"
              className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold hover:border-[var(--accent)]"
            >
              Experiencia
            </Link>
            <ClarityTrackedLink
              clarityEventOnClick="about_cta_clicked"
              href="/request-service?ref=about"
              className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-fg)] hover:brightness-110"
            >
              Hablemos
            </ClarityTrackedLink>
          </div>
        </div>
      </section>
    </PageMotion>
  );
}
