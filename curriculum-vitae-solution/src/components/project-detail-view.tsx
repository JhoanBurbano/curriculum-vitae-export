import Link from "next/link";
import { ClarityTrackedAnchor } from "@/components/clarity-tracked-anchor";
import { ClarityTrackedLink } from "@/components/clarity-tracked-link";
import { CaseDiagramView } from "@/components/case-diagram";
import { CaseImageFrame } from "@/components/case-image";
import { CaseTracker } from "@/components/case-tracker";
import { StickyCta } from "@/components/sticky-cta";
import { CaseDemo } from "@/components/demos/case-demo";
import { DEMO_IDS, hasDemo } from "@/components/demos/registry";
import { Eyebrow } from "@/components/ui/eyebrow";
import type { ProjectWithKind } from "@/lib/projects";
import { bookingHref } from "@/lib/booking";
import { formatPeriod } from "@/lib/format";
import { getDictionary, localizePath, type Locale } from "@/lib/i18n";

type Act = "problem" | "decisions" | "architecture" | "results";

type Section = {
  id: string;
  title: string;
  act: Act;
  body: React.ReactNode;
};

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((it) => (
        <li key={it} className="flex gap-3">
          <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}

const linkSecondary =
  "inline-flex min-h-11 items-center rounded-full border border-[var(--border)] bg-[var(--surface)] px-5 py-2.5 text-sm font-semibold transition hover:border-[var(--accent)]";

/**
 * Case study (§23).
 *
 * Server component: el texto del caso llega completo en el HTML y no depende de
 * hidratar (auditoría 2026-12, producto A6: antes cada sección arrancaba en
 * `opacity:0` hasta que React cargaba). Solo son de cliente la demo, el tracker
 * y el CTA fijo de móvil.
 *
 * Las secciones no son obligatorias: el renderer omite la que no tiene datos.
 * En lugar de numerarlas 01–15, se agrupan en cuatro actos (Problema ·
 * Decisiones · Arquitectura · Resultados) y en escritorio un índice fijo a la
 * izquierda las recorre junto a un CTA. Regla narrativa: **no empezar por el
 * stack**; va al final, cuando la historia ya se entiende.
 */
export function ProjectDetailView({
  project,
  related,
  serviceId,
  bookingUrl,
  lang,
}: {
  project: ProjectWithKind;
  related: ProjectWithKind[];
  /** Servicio cuyo `caseStudySlug` es este caso: preselecciona el formulario. */
  serviceId?: string;
  bookingUrl?: string;
  lang: Locale;
}) {
  const t = getDictionary(lang).project;
  const ts = t.sections;
  const requestPath = `/request-service?${new URLSearchParams({
    ...(serviceId ? { service: serviceId } : {}),
    ref: `case_${project.slug}`,
  }).toString()}`;
  const requestHref = localizePath(lang, requestPath);
  const demoId = hasDemo(project.slug) ? DEMO_IDS[project.slug] : null;
  const demoHref = localizePath(lang, requestPath.replace("ref=case_", "ref=demo_"));
  const kindLabel = project.kind === "web" ? t.kindWeb : t.kindMobile;
  const caseBooking = bookingUrl ? bookingHref(bookingUrl, "case") : undefined;
  const caseTags = { case_slug: project.slug, ...(serviceId ? { service_id: serviceId } : {}) };

  const sections: Section[] = [];
  const add = (id: string, title: string, act: Act, ok: unknown, body: React.ReactNode) => {
    if (ok && (!Array.isArray(ok) || ok.length > 0)) sections.push({ id, title, act, body });
  };
  add("overview", ts.overview, "problem", project.overview, <p>{project.overview}</p>);
  add("problem", ts.problem, "problem", project.problem, <p>{project.problem}</p>);
  add("context", ts.context, "problem", project.context, <p>{project.context}</p>);
  add("users", ts.users, "problem", project.users, <Bullets items={project.users ?? []} />);
  add("constraints", ts.constraints, "problem", project.constraints, <Bullets items={project.constraints ?? []} />);
  add("approach", ts.productApproach, "decisions", project.productApproach, <p>{project.productApproach}</p>);
  add("decisions", ts.productDecisions, "decisions", project.productDecisions, <Bullets items={project.productDecisions ?? []} />);
  add(
    "architecture",
    ts.architecture,
    "architecture",
    project.architecture || project.architectureDiagram || project.domainDiagram,
    <>
      {project.architecture && <p className="mb-8">{project.architecture}</p>}
      {project.architectureDiagram && <CaseDiagramView diagram={project.architectureDiagram} />}
      {project.domainDiagram && (
        <div className={project.architectureDiagram ? "mt-10" : ""}>
          <CaseDiagramView diagram={project.domainDiagram} />
        </div>
      )}
    </>,
  );
  add("ai", ts.aiLeverage, "architecture", project.aiLeverage, <p>{project.aiLeverage}</p>);
  add("challenges", ts.challenges, "architecture", project.challenges, <Bullets items={project.challenges ?? []} />);
  add("outcomes", ts.outcomes, "results", project.outcomes, <Bullets items={project.outcomes ?? []} />);
  add("lessons", ts.lessons, "results", project.lessons, <Bullets items={project.lessons ?? []} />);
  add(
    "extra",
    ts.extra,
    "results",
    project.detailParagraphs,
    <div className="space-y-4">
      {project.detailParagraphs.map((para, i) => (
        <p key={i}>{para}</p>
      ))}
    </div>,
  );

  const hasGallery = Boolean(project.gallery && project.gallery.length > 0);
  const index = [
    ...sections.map((s) => ({ id: s.id, title: s.title, act: s.act as Act | null })),
    ...(hasGallery ? [{ id: "gallery", title: ts.gallery, act: null }] : []),
    { id: "stack", title: ts.stack, act: null },
  ];

  return (
    <article className="relative overflow-hidden">
      <CaseTracker slug={project.slug} tier={project.tier} />
      {/* `overflow-hidden`: los blobs van a -left-20 / -right-16 y sin recorte
          empujaban 64px de scroll horizontal en móvil (§39). */}
      <div className="pointer-events-none absolute -left-20 top-0 h-72 w-72 rounded-full bg-[var(--accent)]/10 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -right-16 top-40 hidden h-64 w-64 rounded-full bg-[var(--accent-2)]/15 blur-3xl dark:block" aria-hidden />

      <div className="relative mx-auto max-w-5xl px-4 pt-14 sm:px-6 sm:pt-20">
        <Link href={localizePath(lang, "/projects")} className="inline-flex min-h-10 items-center text-sm font-semibold text-[var(--muted)] transition hover:text-[var(--accent-ink)]">
          {t.back}
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-0.5 text-eyebrow font-semibold uppercase tracking-field text-[var(--muted)]">
            {project.category ?? kindLabel}
          </span>
          {project.highlight && (
            <span className="rounded-full bg-[var(--accent)]/15 px-2.5 py-0.5 text-eyebrow font-bold uppercase tracking-label text-[var(--accent-ink)]">
              {project.highlight}
            </span>
          )}
          <span className="text-xs text-[var(--muted)]">{formatPeriod(project.year, lang)}</span>
        </div>

        <h1 className="mt-4 max-w-4xl text-balance font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl">
          {project.title}
        </h1>
        {project.role && <p className="mt-3 text-sm font-medium text-[var(--accent-ink)] sm:text-base">{project.role}</p>}
        <p className="mt-5 max-w-3xl text-lg leading-relaxed text-[var(--muted)] sm:text-xl">{project.description}</p>

        {/* Las cifras van arriba: es lo primero que un comprador busca. Solo se
            pintan si el caso tiene números reales (`impact` en el JSON). */}
        {project.impact && project.impact.length > 0 && (
          <dl id="case-impact" className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {project.impact.map((m) => (
              <div key={m.label} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
                <dd className="whitespace-nowrap font-[family-name:var(--font-display)] text-2xl font-extrabold leading-none text-[var(--accent-ink)] lg:text-3xl">
                  {m.value}
                </dd>
                <dt className="mt-2 text-xs leading-snug text-[var(--muted)]">{m.label}</dt>
              </div>
            ))}
          </dl>
        )}

        {/* Enlaces externos en contorno, no en lima: sacan del sitio antes de leer
            el caso (y en Cheaf/Aplazo abren la web de otra empresa). El relleno
            lima queda para el CTA de conversión. */}
        {(project.webUrl || project.appUrl || project.repoUrl) && (
          <div className="mt-8 flex flex-wrap gap-3">
            {project.webUrl && (
              <ClarityTrackedAnchor
                href={project.webUrl}
                target="_blank"
                rel="noopener noreferrer"
                clarityEventOnClick="case_external_opened"
                clarityTags={{ case_slug: project.slug, link_type: "web" }}
                legacyEvent={`project_detail_web_${project.slug}`}
                className={linkSecondary}
              >
                {t.openProduct} <span aria-hidden>&nbsp;↗</span>
              </ClarityTrackedAnchor>
            )}
            {project.appUrl && (
              <ClarityTrackedAnchor
                href={project.appUrl}
                target="_blank"
                rel="noopener noreferrer"
                clarityEventOnClick="case_external_opened"
                clarityTags={{ case_slug: project.slug, link_type: "app" }}
                legacyEvent={`project_detail_app_${project.slug}`}
                className={linkSecondary}
              >
                {t.appStore} <span aria-hidden>&nbsp;↗</span>
              </ClarityTrackedAnchor>
            )}
            {project.repoUrl && (
              <ClarityTrackedAnchor
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                clarityEventOnClick="case_external_opened"
                clarityTags={{ case_slug: project.slug, link_type: "repo" }}
                legacyEvent={`project_detail_repo_${project.slug}`}
                className={`${linkSecondary} text-[var(--muted)] hover:text-[var(--fg)]`}
              >
                {t.repo} <span aria-hidden>&nbsp;↗</span>
              </ClarityTrackedAnchor>
            )}
          </div>
        )}

        {project.cover && (
          <CaseImageFrame
            variant="cover"
            transitionName={`cover-${project.slug}`}
            videoSize="large"
            image={project.cover}
            sizes="(min-width: 1024px) 960px, 100vw"
            priority
            className="mt-12 rounded-3xl border border-[var(--border)] shadow-[0_24px_60px_-30px_rgba(0,0,0,0.45)]"
          />
        )}

        {hasDemo(project.slug) && demoId && (
          <section className="mt-14" aria-labelledby="demo-title">
            <Eyebrow size="sm" weight="bold">{t.tryIt}</Eyebrow>
            <h2 id="demo-title" className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold tracking-tight sm:text-2xl">
              {t.demoTitle}
            </h2>
            <div className="mt-6">
              <CaseDemo slug={project.slug} lang={lang} />
            </div>
            <p className="mt-4 text-sm text-[var(--muted)]">
              {t.demoQuestion}{" "}
              <ClarityTrackedLink
                href={demoHref}
                clarityEventOnClick={`demo_${demoId}_cta_clicked`}
                className="inline-flex min-h-10 items-center font-semibold text-[var(--accent-ink)] underline-offset-4 hover:underline"
              >
                {t.demoCta}
              </ClarityTrackedLink>
            </p>
          </section>
        )}
      </div>

      <div className="relative mx-auto mt-16 max-w-5xl px-4 pb-14 sm:px-6 sm:pb-20 lg:grid lg:grid-cols-[12.5rem_minmax(0,1fr)] lg:gap-12">
        {/* Índice fijo + CTA (escritorio). En móvil, el CTA fijo inferior. */}
        <aside className="hidden lg:block" aria-label={t.indexTitle}>
          <div className="sticky top-24 border-t border-[var(--border)] pt-8">
            <Eyebrow size="sm" tone="muted" tracking="label">{t.indexTitle}</Eyebrow>
            <ol className="mt-4 space-y-0.5 text-sm">
              {index.map((it, i) => (
                <li key={it.id}>
                  {it.act && it.act !== index[i - 1]?.act && (
                    <p className={`mb-1 text-eyebrow font-bold uppercase tracking-label text-[var(--accent-ink)] ${i === 0 ? "" : "mt-5"}`}>
                      {t.acts[it.act]}
                    </p>
                  )}
                  <a
                    href={`#${it.id}`}
                    className="block rounded-md py-1 text-[var(--muted)] transition hover:text-[var(--fg)]"
                  >
                    {it.title}
                  </a>
                </li>
              ))}
            </ol>
            <div className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="text-sm font-semibold leading-snug">{t.asideTitle}</p>
              <ClarityTrackedLink
                href={requestHref}
                clarityEventOnClick="case_cta_request_clicked"
                clarityTags={{ ...caseTags, cta_position: "aside" }}
                className="mt-3 inline-flex w-full items-center justify-center rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-bold text-[var(--accent-fg)] transition hover:brightness-110"
              >
                {t.asideCta}
              </ClarityTrackedLink>
              {caseBooking && (
                <ClarityTrackedAnchor
                  href={caseBooking}
                  target="_blank"
                  rel="noopener noreferrer"
                  clarityEventOnClick="booking_clicked"
                  clarityTags={{ booking_surface: "case", case_slug: project.slug }}
                  className="mt-2 inline-flex w-full items-center justify-center rounded-full px-4 py-2 text-sm font-semibold text-[var(--muted)] transition hover:text-[var(--fg)]"
                >
                  {t.ctaBooking}
                </ClarityTrackedAnchor>
              )}
            </div>
          </div>
        </aside>

        <div className="min-w-0 space-y-14 border-t border-[var(--border)] pt-14">
          {sections.map((s, i) => (
            <div key={s.id} className="space-y-14">
              <section id={s.id} className="scroll-mt-24" aria-labelledby={`${s.id}-title`}>
                {s.act !== sections[i - 1]?.act && <Eyebrow size="sm" weight="bold">{t.acts[s.act]}</Eyebrow>}
                <h2 id={`${s.id}-title`} className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold tracking-tight sm:text-2xl">
                  {s.title}
                </h2>
                <div className="mt-4 max-w-3xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">{s.body}</div>
              </section>

              {/* CTA a mitad de página, justo después de los resultados: es el
                  momento de mayor intención (auditoría 2026-12, A3). */}
              {s.id === "outcomes" && (
                <aside className="flex flex-col gap-3 rounded-2xl border border-[var(--accent)]/30 bg-[var(--accent)]/5 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm font-semibold text-[var(--fg)]">{t.midCtaTitle}</p>
                  <ClarityTrackedLink
                    href={requestHref}
                    clarityEventOnClick="case_cta_request_clicked"
                    clarityTags={{ ...caseTags, cta_position: "mid" }}
                    className="inline-flex min-h-11 w-fit shrink-0 items-center text-sm font-bold text-[var(--accent-ink)] underline-offset-4 hover:underline"
                  >
                    {t.midCtaLink}
                  </ClarityTrackedLink>
                </aside>
              )}
            </div>
          ))}

          {project.gallery && project.gallery.length > 0 && (
            <section id="gallery" className="scroll-mt-24" aria-labelledby="gallery-title">
              <h2 id="gallery-title" className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight sm:text-2xl">
                {ts.gallery}
              </h2>
              {/* Escritorio a todo el ancho; celulares en fila, todos al mismo alto. */}
              <div className="mt-6 space-y-6">
                {project.gallery
                  .filter((img) => img.width > img.height)
                  .map((img) => (
                    <CaseImageFrame key={img.src} image={img} sizes="(min-width: 1024px) 760px, 100vw" className="w-full" />
                  ))}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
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
          <section id="stack" className="scroll-mt-24" aria-labelledby="stack-title">
            <h2 id="stack-title" className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight sm:text-2xl">
              {ts.stack}
            </h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {project.stack.map((s) => (
                <li key={s} className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium">
                  {s}
                </li>
              ))}
            </ul>
          </section>

          {related.length > 0 && (
            <aside className="border-t border-[var(--border)] pt-12">
              <Eyebrow tone="muted">{t.related}</Eyebrow>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {related.map((r) => (
                  <li key={r.slug}>
                    <ClarityTrackedLink
                      href={localizePath(lang, `/projects/${r.slug}`)}
                      clarityEventOnClick="case_related_clicked"
                      clarityTags={{ case_slug: project.slug, related_slug: r.slug }}
                      className="group block h-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:border-[var(--accent)]/50"
                    >
                      <Eyebrow size="sm" tracking="label">{r.category ?? r.kind}</Eyebrow>
                      <p className="mt-2 font-[family-name:var(--font-display)] text-lg font-bold group-hover:text-[var(--accent-ink)]">{r.title}</p>
                      <p className="mt-2 line-clamp-2 text-sm text-[var(--muted)]">{r.description}</p>
                    </ClarityTrackedLink>
                  </li>
                ))}
              </ul>
            </aside>
          )}

          <section id="case-cta" className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8" aria-labelledby="case-cta-title">
            <h2 id="case-cta-title" className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-tight">
              {t.ctaTitle}
            </h2>
            <p className="mt-2 text-[var(--muted)]">{t.ctaBody}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ClarityTrackedLink
                href={requestHref}
                clarityEventOnClick="case_cta_request_clicked"
                clarityTags={{ ...caseTags, cta_position: "end" }}
                className="inline-flex min-h-11 items-center rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-bold text-[var(--accent-fg)] hover:brightness-110"
              >
                {t.ctaRequest}
              </ClarityTrackedLink>
              {caseBooking && (
                <ClarityTrackedAnchor
                  href={caseBooking}
                  target="_blank"
                  rel="noopener noreferrer"
                  clarityEventOnClick="booking_clicked"
                  clarityTags={{ booking_surface: "case", case_slug: project.slug }}
                  className="inline-flex min-h-11 items-center rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-semibold hover:border-[var(--accent)]"
                >
                  {t.ctaBooking}
                </ClarityTrackedAnchor>
              )}
              <Link href={localizePath(lang, "/services")} className="inline-flex min-h-11 items-center px-2 text-sm font-semibold text-[var(--muted)] hover:text-[var(--fg)]">
                {t.ctaServices}
              </Link>
            </div>
          </section>
        </div>
      </div>

      <StickyCta
        href={localizePath(lang, requestPath.replace("ref=case_", "ref=case_sticky_"))}
        label={t.stickyCta}
        surface="case"
        hideWhenVisibleId="case-cta"
      />
    </article>
  );
}
