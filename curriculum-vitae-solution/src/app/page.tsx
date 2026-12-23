import Link from "next/link";
import { PageMotion } from "@/providers/page-motion";
import { HeroHome } from "@/components/hero-home";
import { AudienceRoutes } from "@/components/audience-routes";
import { FlagshipCases } from "@/components/flagship-cases";
import { AcademiesLine } from "@/components/academies-line";
import { CareerProgression } from "@/components/career-progression";
import { FinalCta } from "@/components/final-cta";
import { PostCard } from "@/components/blog/post-card";
import { Testimonials } from "@/components/testimonials";
import { CareerStats } from "@/components/career-stats";
import { getCv, getSummaryEs } from "@/lib/cv";
import { getAllProjects, getFlagshipProjects } from "@/lib/projects";
import { getAllPosts } from "@/lib/blog";
import { Eyebrow } from "@/components/ui/eyebrow";
import { TextLink } from "@/components/ui/text-link";

/**
 * Home (§8).
 *
 * El orden responde a una secuencia de preguntas, no a un inventario de
 * secciones: quién es → qué ha entregado → qué busco yo aquí → qué ha construido
 * → de dónde viene → qué escribe → cómo se contrata.
 */
export default function HomePage() {
  const c = getCv();
  const flagship = getFlagshipProjects(c);
  const latestPosts = getAllPosts().slice(0, 2);
  // Los tres servicios de cabecera; el resto vive en /services.
  const topServices = c.services.slice(0, 3);
  const gateways = c.tools.find((t) => t.category === "Payment gateways")?.items ?? [];
  // La vertical de academias, en el orden en que ocurrió: encargo → producto → encargo.
  const bySlug = new Map(getAllProjects(c).map((p) => [p.slug, p]));
  const academyCases = ["caucana-taekwondo", "academy-manager", "team-black"]
    .map((slug) => bySlug.get(slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <PageMotion>
      <HeroHome data={c} />

      <CareerStats cv={c} />

      <AudienceRoutes routes={c.audienceRoutes} />

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <Eyebrow>Casos destacados</Eyebrow>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">
              Cuatro casos que sostienen lo que digo
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
              AI aplicada, mobile en producción, SaaS de dominio y producto fintech. Uno por
              cada afirmación del titular.
            </p>
          </div>
          <TextLink href="/projects" arrow>
            Ver todos
          </TextLink>
        </div>
        <div className="mt-10">
          <FlagshipCases projects={flagship} />
        </div>
      </section>

      <section className="border-t border-[var(--border)] bg-[var(--surface)]/40">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
            <div>
              <Eyebrow>Fintech &amp; pagos</Eyebrow>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">
                Dónde aprendí a construir
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[var(--muted)]">
                Siete pasarelas integradas en producción, BNPL, checkout, validación
                transaccional y riesgo. Cuando hay dinero de por medio el camino feliz es la
                parte fácil: el producto son los estados de fallo.
              </p>
              <p className="mt-4 text-base leading-relaxed text-[var(--muted)]">
                Eso es lo que traigo a un producto con AI. Un agente que falla en silencio es
                el mismo problema que un pago en estado ambiguo.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/projects/checkout-riesgo-aplazo"
                  className="inline-flex rounded-full border border-[var(--border)] bg-[var(--bg)] px-5 py-2.5 text-sm font-semibold transition hover:border-[var(--accent)]"
                >
                  Caso BNPL
                </Link>
                <Link
                  href="/services"
                  className="inline-flex rounded-full border border-[var(--border)] bg-[var(--bg)] px-5 py-2.5 text-sm font-semibold transition hover:border-[var(--accent)]"
                >
                  Fintech &amp; pagos
                </Link>
              </div>
            </div>

            {/* Siete pasarelas en una rejilla par deja una celda huérfana que se lee
                como un hueco. La última ocupa la fila entera en su lugar. */}
            <ul className="grid grid-cols-2 gap-px self-start overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--border)] sm:grid-cols-3 lg:grid-cols-2">
              {gateways.map((g, i) => (
                <li
                  key={g}
                  className={`bg-[var(--bg)] px-4 py-5 text-center font-[family-name:var(--font-display)] text-sm font-bold text-[var(--muted)] ${
                    i === gateways.length - 1 && gateways.length % 2 === 1
                      ? "col-span-2 sm:col-span-1 lg:col-span-2"
                      : ""
                  }`}
                >
                  {g}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <AcademiesLine cases={academyCases} />

      <CareerProgression stages={c.careerProgression} />

      <section className="mx-auto max-w-6xl space-y-10 border-t border-[var(--border)] px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Eyebrow>Escritos</Eyebrow>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">Últimas notas</h2>
          </div>
          <TextLink href="/blog" arrow>
            Ver todas
          </TextLink>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          {latestPosts.map((p) => (
            <PostCard key={p.slug} post={p} />
          ))}
        </div>
      </section>

      <section className="border-t border-[var(--border)]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Eyebrow>Servicios</Eyebrow>
              <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">
                Cómo trabajo con equipos
              </h2>
            </div>
            <TextLink href="/services" arrow>
              Ver la oferta completa
            </TextLink>
          </div>
          <ul className="mt-10 grid gap-6 lg:grid-cols-3">
            {topServices.map((s) => (
              <li
                key={s.id}
                className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 transition hover:border-[var(--accent)]/40"
              >
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight">{s.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--muted)]">{s.description}</p>
                <Link
                  href={`/request-service?service=${encodeURIComponent(s.id)}`}
                  className="mt-5 inline-flex w-fit text-sm font-semibold text-[var(--muted)] underline-offset-4 transition hover:text-[var(--accent-ink)] hover:underline"
                >
                  Solicitar <span aria-hidden>&nbsp;→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-[var(--border)] bg-[var(--surface)]/40">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="max-w-3xl">
            <Eyebrow>Sobre mí</Eyebrow>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">
              Quién está detrás
            </h2>
            <p className="mt-5 text-base leading-relaxed text-[var(--muted)] sm:text-lg">{getSummaryEs(c)}</p>
            <TextLink href="/about" className="mt-6 inline-flex" arrow>
              Sobre mí
            </TextLink>
          </div>
        </div>
      </section>

      <Testimonials items={c.testimonials} />

      <FinalCta cta={c.finalCta} bookingUrl={c.header.bookingUrl} />
    </PageMotion>
  );
}
