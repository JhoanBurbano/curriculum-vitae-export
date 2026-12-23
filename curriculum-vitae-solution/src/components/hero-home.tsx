"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import type { CvCopy } from "@/types/cv";
import { HeroAsideAccent } from "@/components/hero-aside-accent";
import { getAllProjects } from "@/lib/projects";
import { clarityEvent } from "@/lib/analytics/clarity";
import { localizePath } from "@/lib/i18n";
import { useDictionary, useLocale } from "@/providers/locale-provider";

/**
 * Hero (§4).
 *
 * El primer viewport vende **posición profesional**, no stack. El orden es
 * deliberado: nombre pequeño, rol grande, promesa, qué haces, evidencia, y solo
 * entonces los tres CTAs. Antes el H1 era el nombre —que no le dice nada a
 * alguien que no lo conoce— y el rol iba en una línea de etiquetas separadas por
 * barras donde cuatro identidades competían entre sí.
 */
export function HeroHome({ data }: { data: CvCopy }) {
  const h = data.header;
  const role = h.role ?? "AI Product Engineer";
  const locale = useLocale();
  const t = useDictionary().hero;

  return (
    <section className="relative overflow-hidden border-b border-[var(--border)]">
      <div className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-[var(--accent)]/15 blur-3xl" />
      <div className="pointer-events-none absolute -left-32 bottom-0 h-72 w-72 rounded-full bg-[var(--accent-2)]/20 blur-3xl" />

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:grid-cols-[1.1fr_0.9fr] sm:items-center sm:gap-12 sm:px-6 sm:py-24">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="font-[family-name:var(--font-display)] text-sm font-bold uppercase tracking-label text-[var(--muted)]"
          >
            {h.nameLine1} {h.nameLine2}
          </motion.p>

          {/* El h1 es el LCP: entra solo con desplazamiento, nunca desde opacity 0,
              para que se pinte con el HTML y no espere a hidratar. */}
          <motion.h1
            initial={{ y: 16 }}
            animate={{ y: 0 }}
            transition={{ delay: 0.1, duration: 0.45 }}
            className="mt-3 font-[family-name:var(--font-display)] text-5xl font-bold uppercase leading-[0.95] tracking-tight text-[var(--fg)] sm:text-6xl md:text-7xl"
          >
            {role}
          </motion.h1>

          {h.specialties && h.specialties.length > 0 && (
            <motion.ul
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.16 }}
              className="mt-5 flex flex-wrap gap-x-2 gap-y-2"
            >
              {h.specialties.map((s) => (
                <li
                  key={s}
                  className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-semibold text-[var(--muted)]"
                >
                  {s}
                </li>
              ))}
            </motion.ul>
          )}

          {h.promise && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="mt-7 max-w-xl text-lg font-medium leading-snug text-[var(--fg)] sm:text-xl"
            >
              {h.promise}
            </motion.p>
          )}

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.24 }}
            className="mt-4 max-w-xl text-base leading-relaxed text-[var(--muted)]"
          >
            {h.subtitle}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28 }}
            className="mt-8 flex flex-wrap gap-3"
          >
            {/* La marca habla primero a clientes freelance (docs/BRAND.md): el CTA
                principal es empezar un proyecto; los casos son la prueba. */}
            <Link
              href={localizePath(locale, "/request-service")}
              onClick={() => clarityEvent("hero_work_with_me_clicked")}
              className="inline-flex items-center justify-center rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-[var(--accent-fg)] transition hover:brightness-110"
            >
              {t.workWithMe}
            </Link>
            <Link
              href={localizePath(locale, "/projects")}
              onClick={() => clarityEvent("hero_view_work_clicked")}
              className="inline-flex items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] px-6 py-3 text-sm font-semibold transition hover:border-[var(--accent)]"
            >
              {t.viewWork}
            </Link>
            {/* Tercer CTA del §4. El CV vuelve al primer viewport: un reclutador que
                aterriza desde LinkedIn no debería tener que buscarlo en el footer. */}
            <Link
              href={localizePath(locale, "/cv")}
              onClick={() => clarityEvent("hero_cv_clicked")}
              className="inline-flex items-center justify-center rounded-full border border-[var(--accent)]/40 px-6 py-3 text-sm font-semibold transition hover:border-[var(--accent)] hover:text-[var(--accent-ink)]"
            >
              {t.viewCv}
            </Link>
          </motion.div>

          {h.proofLine && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.34 }}
              className="mt-6 text-xs font-semibold uppercase tracking-field text-[var(--muted)]"
            >
              {h.proofLine}
            </motion.p>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15, duration: 0.5 }}
          className="relative mx-auto w-full max-w-sm"
        >
          <div className="relative aspect-square overflow-hidden rounded-3xl ring-1 ring-[var(--border)] ring-offset-4 ring-offset-[var(--bg)]">
            <Image
              src={h.image}
              alt={`${h.nameLine1} ${h.nameLine2}, ${role}`}
              fill
              className="object-cover object-[50%_22%]"
              priority
              sizes="(max-width: 768px) 100vw, 400px"
              unoptimized={h.image.endsWith(".svg")}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--bg)]/60 to-transparent" />
          </div>
          <HeroAsideAccent
            heroAside={data.heroAside}
            professionalSummary={data.professionalSummary}
            projectCount={getAllProjects(data).length}
          />
        </motion.div>
      </div>
    </section>
  );
}
