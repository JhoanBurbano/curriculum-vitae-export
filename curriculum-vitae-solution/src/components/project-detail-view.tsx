"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ClarityTrackedAnchor } from "@/components/clarity-tracked-anchor";
import { CaseDiagramView } from "@/components/case-diagram";
import type { ProjectWithKind } from "@/lib/projects";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { Eyebrow } from "@/components/ui/eyebrow";
import { CaseImageFrame } from "@/components/case-image";
import { formatPeriod } from "@/lib/format";
import { localizePath } from "@/lib/i18n";
import { useDictionary, useLocale } from "@/providers/locale-provider";
import { CaseDemo, hasDemo } from "@/components/demos/case-demo";
import { ClarityTrackedLink } from "@/components/clarity-tracked-link";

const ease = EASE_OUT_EXPO;

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
};

function SectionBlock({
  eyebrow,
  title,
  children,
  delay = 0,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <motion.section
      initial={fadeUp.initial}
      animate={fadeUp.animate}
      transition={{ duration: 0.45, delay, ease }}
      className="scroll-mt-24"
    >
      <Eyebrow size="sm" weight="bold">{eyebrow}</Eyebrow>
      <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
      <div className="mt-4 text-base leading-relaxed text-[var(--muted)] sm:text-lg">{children}</div>
    </motion.section>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((it) => (
        <li key={it} className="flex gap-3">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Case study (§23).
 *
 * Las secciones se numeran en el orden de la plantilla, pero ninguna es
 * obligatoria: el renderer omite la que no tiene datos, así que un caso menor
 * sigue siendo válido con descripción y contexto, y un flagship despliega las
 * quince.
 *
 * Regla narrativa del plan: **no empezar por el stack**. El stack va al final,
 * después de que la historia ya se entienda. "Built with Next.js, PostgreSQL y
 * Tailwind" no dice nada sobre el problema que se resolvió.
 */
export function ProjectDetailView({
  project,
  related,
  serviceId,
  bookingUrl,
}: {
  project: ProjectWithKind;
  related: ProjectWithKind[];
  /** Servicio cuyo `caseStudySlug` es este caso: preselecciona el formulario. */
  serviceId?: string;
  bookingUrl?: string;
}) {
  const locale = useLocale();
  const t = useDictionary().project;
  const ts = t.sections;
  const eventSlug = project.slug.replace(/-/g, "_");
  const requestPath = `/request-service?${new URLSearchParams({
    ...(serviceId ? { service: serviceId } : {}),
    ref: `case_${project.slug}`,
  }).toString()}`;
  const requestHref = localizePath(locale, requestPath);
  const demoHref = localizePath(locale, requestPath.replace("ref=case_", "ref=demo_"));
  const web = project.webUrl;
  const kindLabel = project.kind === "web" ? t.kindWeb : t.kindMobile;

  // La numeración se calcula: si un caso no tiene "Constraints", el siguiente
  // bloque no salta del 05 al 07.
  let n = 0;
  const step = () => String(++n).padStart(2, "0");

  // `overflow-hidden`: los blobs decorativos van a -left-20 / -right-16 y sin
  // recorte empujaban 64px de scroll horizontal en móvil (§39).
  return (
    <article className="relative overflow-hidden">
      <div className="pointer-events-none absolute -left-20 top-0 h-72 w-72 rounded-full bg-[var(--accent)]/10 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -right-16 top-40 h-64 w-64 rounded-full bg-[var(--accent-2)]/15 blur-3xl" aria-hidden />

      <div className="relative mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
        {/* Sin animación de entrada: es lo primero que se ve y no debe esperar a
            que React hidrate (antes arrancaba en opacity 0). */}
        <div>
          <Link href={localizePath(locale, "/projects")} className="text-sm font-semibold text-[var(--muted)] transition hover:text-[var(--accent-ink)]">
            {t.back}
          </Link>

          <div className="mt-8 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 text-eyebrow font-semibold uppercase tracking-field text-[var(--muted)]">
              {project.category ?? kindLabel}
            </span>
            {project.highlight && (
              <span className="rounded-full bg-[var(--accent)]/15 px-2.5 py-0.5 text-eyebrow font-bold uppercase tracking-label text-[var(--accent-ink)]">
                {project.highlight}
              </span>
            )}
            <span className="text-xs text-[var(--muted)]">{formatPeriod(project.year, locale)}</span>
          </div>

          <h1 className="mt-4 font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl">
            {project.title}
          </h1>
          {project.role && <p className="mt-3 text-sm font-medium text-[var(--accent-ink)] sm:text-base">{project.role}</p>}
          <p className="mt-5 text-lg leading-relaxed text-[var(--muted)] sm:text-xl">{project.description}</p>

          {/* Las cifras van arriba: es lo primero que un comprador busca. Solo
              se pintan si el caso tiene números reales (`impact` en el JSON). */}
          {project.impact && project.impact.length > 0 && (
            <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {project.impact.map((m) => (
                <div key={m.label} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                  <dd className="font-[family-name:var(--font-display)] whitespace-nowrap text-2xl font-extrabold leading-none text-[var(--accent-ink)] lg:text-3xl">
                    {m.value}
                  </dd>
                  <dt className="mt-2 text-xs leading-snug text-[var(--muted)]">{m.label}</dt>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            {web && (
              <ClarityTrackedAnchor
                href={web}
                target="_blank"
                rel="noopener noreferrer"
                clarityEventOnClick={`project_detail_web_${project.slug}`}
                className="inline-flex rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--accent-fg)] transition hover:brightness-110"
              >
                {t.openProduct}
              </ClarityTrackedAnchor>
            )}
            {project.appUrl && (
              <ClarityTrackedAnchor
                href={project.appUrl}
                target="_blank"
                rel="noopener noreferrer"
                clarityEventOnClick={`project_detail_app_${project.slug}`}
                className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold transition hover:border-[var(--accent)]"
              >
                {t.appStore}
              </ClarityTrackedAnchor>
            )}
            {project.repoUrl && (
              <ClarityTrackedAnchor
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                clarityEventOnClick={`project_detail_repo_${project.slug}`}
                className="inline-flex rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-semibold text-[var(--muted)] transition hover:border-[var(--accent)] hover:text-[var(--fg)]"
              >
                {t.repo}
              </ClarityTrackedAnchor>
            )}
          </div>
        </div>

        {project.cover && (
          <CaseImageFrame
            variant="cover"
            transitionName={`cover-${project.slug}`}
            videoSize="large"
            image={project.cover}
            sizes="(min-width: 1024px) 960px, 100vw"
            priority
            className="mt-12 rounded-3xl border border-[var(--border)]"
          />
        )}

        {hasDemo(project.slug) && (
          <section className="mt-14" aria-labelledby="demo-title">
            <Eyebrow size="sm" weight="bold">{t.tryIt}</Eyebrow>
            <h2 id="demo-title" className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold tracking-tight sm:text-2xl">
              {t.demoTitle}
            </h2>
            <div className="mt-6">
              <CaseDemo slug={project.slug} lang={locale} />
            </div>
            <p className="mt-4 text-sm text-[var(--muted)]">
              {t.demoQuestion}{" "}
              <ClarityTrackedLink
                href={demoHref}
                clarityEventOnClick={`demo_${eventSlug}_cta_clicked`}
                className="font-semibold text-[var(--accent-ink)] underline-offset-4 hover:underline"
              >
                {t.demoCta}
              </ClarityTrackedLink>
            </p>
          </section>
        )}

        <div className="mt-16 space-y-14 border-t border-[var(--border)] pt-14">
          {project.overview && (
            <SectionBlock eyebrow={step()} title={ts.overview} delay={0.06}>
              <p>{project.overview}</p>
            </SectionBlock>
          )}

          {project.problem && (
            <SectionBlock eyebrow={step()} title={ts.problem} delay={0.08}>
              <p>{project.problem}</p>
            </SectionBlock>
          )}

          {project.context && (
            <SectionBlock eyebrow={step()} title={ts.context} delay={0.1}>
              <p>{project.context}</p>
            </SectionBlock>
          )}

          {project.users && project.users.length > 0 && (
            <SectionBlock eyebrow={step()} title={ts.users} delay={0.12}>
              <Bullets items={project.users} />
            </SectionBlock>
          )}

          {project.constraints && project.constraints.length > 0 && (
            <SectionBlock eyebrow={step()} title={ts.constraints} delay={0.13}>
              <Bullets items={project.constraints} />
            </SectionBlock>
          )}

          {project.productApproach && (
            <SectionBlock eyebrow={step()} title={ts.productApproach} delay={0.14}>
              <p>{project.productApproach}</p>
            </SectionBlock>
          )}

          {project.productDecisions && project.productDecisions.length > 0 && (
            <SectionBlock eyebrow={step()} title={ts.productDecisions} delay={0.15}>
              <Bullets items={project.productDecisions} />
            </SectionBlock>
          )}

          {(project.architecture || project.architectureDiagram || project.domainDiagram) && (
            <SectionBlock eyebrow={step()} title={ts.architecture} delay={0.16}>
              {project.architecture && <p className="mb-8">{project.architecture}</p>}
              {project.architectureDiagram && <CaseDiagramView diagram={project.architectureDiagram} />}
              {project.domainDiagram && (
                <div className={project.architectureDiagram ? "mt-10" : ""}>
                  <CaseDiagramView diagram={project.domainDiagram} />
                </div>
              )}
            </SectionBlock>
          )}

          {project.aiLeverage && (
            <SectionBlock eyebrow={step()} title={ts.aiLeverage} delay={0.17}>
              <p>{project.aiLeverage}</p>
            </SectionBlock>
          )}

          {project.challenges && project.challenges.length > 0 && (
            <SectionBlock eyebrow={step()} title={ts.challenges} delay={0.18}>
              <Bullets items={project.challenges} />
            </SectionBlock>
          )}

          {project.outcomes && project.outcomes.length > 0 && (
            <SectionBlock eyebrow={step()} title={ts.outcomes} delay={0.2}>
              {/* Las cifras van primero: es lo único de esta página que un comprador
                  lee de verdad. Se renderiza solo si el caso tiene números reales —
                  ver el campo `impact` en cv-copy.json. */}
              <Bullets items={project.outcomes} />
            </SectionBlock>
          )}

          {project.lessons && project.lessons.length > 0 && (
            <SectionBlock eyebrow={step()} title={ts.lessons} delay={0.22}>
              <Bullets items={project.lessons} />
            </SectionBlock>
          )}

          {project.detailParagraphs.length > 0 && (
            <SectionBlock eyebrow={step()} title={ts.extra} delay={0.24}>
              <div className="space-y-4">
                {project.detailParagraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </SectionBlock>
          )}

          {project.gallery && project.gallery.length > 0 && (
            <section>
              <Eyebrow size="sm" weight="bold">{ts.gallery}</Eyebrow>
              {/* Escritorio a todo el ancho; celulares en fila, todos al mismo alto. */}
              <div className="mt-6 space-y-6">
                {project.gallery
                  .filter((img) => img.width > img.height)
                  .map((img) => (
                    <CaseImageFrame key={img.src} image={img} sizes="(min-width: 1024px) 960px, 100vw" className="w-full" />
                  ))}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {project.gallery
                    .filter((img) => img.width <= img.height)
                    .map((img) => (
                      <CaseImageFrame key={img.src} image={img} sizes="(min-width: 1024px) 240px, 45vw" className="w-full" />
                    ))}
                </div>
              </div>
            </section>
          )}

          {/* El stack cierra, no abre. */}
          <motion.div initial={fadeUp.initial} animate={fadeUp.animate} transition={{ duration: 0.45, delay: 0.28, ease }}>
            <Eyebrow size="sm" weight="bold">{ts.stack}</Eyebrow>
            <ul className="mt-4 flex flex-wrap gap-2">
              {project.stack.map((s) => (
                <li key={s} className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium">
                  {s}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {related.length > 0 && (
          <motion.aside
            initial={fadeUp.initial}
            animate={fadeUp.animate}
            transition={{ duration: 0.45, delay: 0.32, ease }}
            className="mt-20 border-t border-[var(--border)] pt-12"
          >
            <Eyebrow tone="muted">{t.related}</Eyebrow>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link
                    href={localizePath(locale, `/projects/${r.slug}`)}
                    className="group block rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[var(--accent)]/50"
                  >
                    <Eyebrow size="sm" tracking="label">{r.category ?? r.kind}</Eyebrow>
                    <p className="mt-2 font-[family-name:var(--font-display)] text-lg font-bold group-hover:text-[var(--accent-ink)]">{r.title}</p>
                    <p className="mt-2 line-clamp-2 text-sm text-[var(--muted)]">{r.description}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </motion.aside>
        )}

        <section className="mt-16 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8" aria-labelledby="case-cta">
          <h2 id="case-cta" className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight">
            {t.ctaTitle}
          </h2>
          <p className="mt-2 text-[var(--muted)]">
            {t.ctaBody}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ClarityTrackedLink
              href={requestHref}
              clarityEventOnClick="case_cta_request_clicked"
              className="inline-flex rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--accent-fg)] hover:brightness-110"
            >
              {t.ctaRequest}
            </ClarityTrackedLink>
            {bookingUrl && (
              <ClarityTrackedAnchor
                href={bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                clarityEventOnClick="booking_clicked"
                className="inline-flex rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-semibold hover:border-[var(--accent)]"
              >
                {t.ctaBooking}
              </ClarityTrackedAnchor>
            )}
            <Link href={localizePath(locale, "/services")} className="inline-flex items-center px-2 text-sm font-semibold text-[var(--muted)] hover:text-[var(--fg)]">
              {t.ctaServices}
            </Link>
          </div>
        </section>
      </div>
    </article>
  );
}
