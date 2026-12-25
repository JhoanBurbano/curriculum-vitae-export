"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { ProjectWithKind } from "@/lib/projects";
import { DUR_BASE, EASE_OUT_EXPO, SHIFT, SPRING, STAGGER } from "@/lib/motion";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Chip } from "@/components/ui/chip";
import { Badge } from "@/components/ui/badge";
import { CaseImageFrame } from "@/components/case-image";
import { formatPeriod } from "@/lib/format";
import { localizePath } from "@/lib/i18n";
import { trackEvent } from "@/lib/analytics/clarity";
import { useDictionary, useLocale } from "@/providers/locale-provider";

type FilterId = "all" | "featured" | "web" | "mobile" | "saas";

const filters: FilterId[] = ["all", "featured", "saas", "web", "mobile"];

const ease = EASE_OUT_EXPO;

/** Spotlight que sigue al cursor sobre la card. El 600px es el radio del efecto —
 *  geometría propia de este gradiente, no espaciado, y el design system no define
 *  un token para radios de gradiente. Vive en una constante nombrada, no suelto en
 *  un style inline, que es justo lo que pide la regla de adherencia. */
const SPOTLIGHT_GRADIENT = "radial-gradient(600px circle at var(--mx, 50%) var(--my, 0%), color-mix(in oklab, var(--accent) 18%, transparent), transparent 45%)";

function matchesFilter(p: ProjectWithKind, filter: FilterId): boolean {
  if (filter === "all") return true;
  if (filter === "featured") return Boolean(p.featured);
  if (filter === "saas") return p.category === "SaaS" || p.slug === "academy-manager";
  if (filter === "web") return p.kind === "web";
  if (filter === "mobile") return p.kind === "mobile";
  return true;
}

function ProjectShowcaseCard({ project, index }: { project: ProjectWithKind; index: number }) {
  const locale = useLocale();
  const t = useDictionary().projects;
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: SHIFT }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: DUR_BASE, delay: Math.min(index * STAGGER, 0.35), ease }}
      className={`group relative flex flex-col overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] transition-[translate,box-shadow,border-color] duration-450 ease-out-expo hover:-translate-y-1 hover:border-[var(--accent)]/30 hover:shadow-pack motion-reduce:hover:translate-y-0 ${
        project.featured && index === 0 ? "sm:col-span-2" : ""
      }`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition duration-450 ease-out-expo group-hover:opacity-100"
        style={{ background: SPOTLIGHT_GRADIENT }}
        aria-hidden
      />
      <span
        className="pointer-events-none absolute inset-x-10 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[var(--accent)] to-transparent opacity-0 transition duration-450 ease-out-expo group-hover:opacity-70"
        aria-hidden
      />
      <Link
        href={localizePath(locale, `/projects/${project.slug}`)}
        className="relative flex flex-1 flex-col p-6 sm:p-8"
        onClick={() => trackEvent("project_opened", { case_slug: project.slug, project_surface: "projects" })}
        onMouseMove={(e) => {
          const el = e.currentTarget.parentElement;
          if (!el) return;
          const r = el.getBoundingClientRect();
          el.style.setProperty("--mx", `${e.clientX - r.left}px`);
          el.style.setProperty("--my", `${e.clientY - r.top}px`);
        }}
      >
        {project.cover && (
          <CaseImageFrame
            variant="cover"
            transitionName={`cover-${project.slug}`}
            image={project.cover}
            sizes={project.featured && index === 0 ? "(min-width: 1280px) 1200px, 100vw" : "(min-width: 1280px) 600px, (min-width: 640px) 50vw, 100vw"}
            videoSize={project.featured && index === 0 ? "large" : "small"}
            className="-mx-6 -mt-6 mb-7 border-b border-[var(--border)] sm:-mx-8 sm:-mt-8"
          />
        )}
        <div className="flex flex-wrap items-center gap-2">
          {(project.category || project.kind) && (
            <Badge>
              {project.category ?? project.kind}
            </Badge>
          )}
          <span className="ml-auto text-xs text-[var(--muted)]">{formatPeriod(project.year, locale)}</span>
        </div>

        <h3
          className={`mt-4 font-[family-name:var(--font-display)] font-bold tracking-tight text-[var(--fg)] transition group-hover:text-[var(--accent-ink)] ${
            project.featured && index === 0 ? "text-2xl sm:text-3xl" : "text-xl sm:text-2xl"
          }`}
        >
          {project.title}
        </h3>

        {project.role && <p className="mt-2 text-xs font-medium text-[var(--accent-ink)]">{project.role}</p>}
        <p className={`mt-3 text-[var(--muted)] leading-relaxed ${project.featured && index === 0 ? "max-w-2xl text-base" : "text-sm"}`}>
          {project.description}
        </p>

        {project.problem && project.featured && index === 0 && (
          <p className="mt-4 max-w-2xl border-l-2 border-[var(--accent)]/50 pl-3 text-sm leading-relaxed text-[var(--muted)]">
            <span className="font-semibold text-[var(--fg)]">{t.problem}</span>
            {project.problem}
          </p>
        )}

        <ul className="mt-5 flex flex-wrap gap-2">
          {project.stack.slice(0, project.featured && index === 0 ? 6 : 4).map((s) => (
            <Chip key={s} className="bg-[var(--bg)]/80">
              {s}
            </Chip>
          ))}
        </ul>

        <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-[var(--fg)]">
          <span className="underline-offset-4 group-hover:underline">{t.viewCase}</span>
          <span
            aria-hidden
            className="inline-block transition-transform duration-250 ease-out-expo group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0"
          >
            →
          </span>
        </div>
      </Link>
    </motion.article>
  );
}

export function ProjectsShowcase({ projects }: { projects: ProjectWithKind[] }) {
  const [filter, setFilter] = useState<FilterId>("all");
  const t = useDictionary().projects;

  const visible = useMemo(() => {
    const list = projects.filter((p) => matchesFilter(p, filter));
    return [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [projects, filter]);

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            {t.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[var(--muted)] sm:text-lg">
            {t.introBefore}
            <span className="text-[var(--fg)]">{t.introHighlight}</span>
            {t.introAfter}
          </p>
        </div>
      </div>

      {/* Botones con aria-pressed, no tablist: no hay tabpanel ni navegación con
          flechas, así que el rol tab prometía un patrón que no existía. */}
      <div className="flex flex-wrap gap-2" role="group" aria-label={t.filterAria}>
        {filters.map((id) => {
          const f = { id, label: t.filters[id] };
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setFilter(f.id);
                trackEvent("projects_filter_changed", { filter_id: f.id });
              }}
              className={`relative inline-flex min-h-10 items-center rounded-full px-4 py-2 text-sm font-semibold transition ${
                active ? "text-[var(--accent-fg)]" : "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--accent)]/40 hover:text-[var(--fg)]"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="projects-filter-pill"
                  className="absolute inset-0 -z-10 rounded-full bg-[var(--accent)]"
                  transition={SPRING}
                />
              )}
              {f.label}
            </button>
          );
        })}
      </div>

      <h2 className="sr-only">{t.featuredTitle}</h2>
      <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-2">
        {/* initial={false}: las tarjetas llegan visibles en el HTML; solo animan
            al cambiar de filtro (antes las 9 arrancaban en opacity:0). */}
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((p, i) => (
            <ProjectShowcaseCard key={p.slug} project={p} index={i} />
          ))}
        </AnimatePresence>
      </motion.div>

      {visible.length === 0 && (
        <p className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-10 text-center text-[var(--muted)]">
          {t.empty}
        </p>
      )}
    </div>
  );
}
