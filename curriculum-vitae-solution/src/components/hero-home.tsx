"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import type { CvCopy } from "@/types/cv";
import { HeroAsideAccent } from "@/components/hero-aside-accent";
import { clarityEvent } from "@/lib/analytics/clarity";
import { localizePath } from "@/lib/i18n";
import { useDictionary, useLocale } from "@/providers/locale-provider";

/**
 * Hero (§4).
 *
 * El primer viewport vende **la promesa**, no el cargo. Auditoría 2026-12: el H1
 * era "AI Product Engineer", un rol que no le dice nada a un visitante frío ni a
 * Google; ahora el H1 es la frase de marca y el rol baja a eyebrow junto al
 * nombre. Dos CTAs (proyecto y casos): el CV vive en la ruta "Contrátame", en el
 * footer y en /experience, y ya no compite con la oferta freelance.
 *
 * Recibe solo los campos que usa: antes recibía todo `cv-copy.json` y lo
 * serializaba entero en el payload RSC de la home.
 */
export type HeroHomeData = {
  header: Pick<CvCopy["header"], "nameLine1" | "nameLine2" | "role" | "promise" | "subtitle" | "proofLine" | "image">;
  heroAside: CvCopy["heroAside"];
  professionalSummary: string;
  projectCount: number;
};

export function HeroHome({ data }: { data: HeroHomeData }) {
  const h = data.header;
  const role = h.role ?? "AI Product Engineer";
  const locale = useLocale();
  const t = useDictionary().hero;

  return (
    <section className="relative overflow-hidden border-b border-[var(--border)]">
      <div className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-[var(--accent)]/15 blur-3xl" />
      {/* El índigo solo en oscuro: en claro ensuciaba el fondo. */}
      <div className="pointer-events-none absolute -left-32 bottom-0 hidden h-72 w-72 rounded-full bg-[var(--accent-2)]/20 blur-3xl dark:block" />

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:grid-cols-[1.1fr_0.9fr] sm:items-center sm:gap-12 sm:px-6 sm:py-24">
        <div>
          <motion.p
            initial={{ y: 8 }}
            animate={{ y: 0 }}
            transition={{ delay: 0.05 }}
            className="font-[family-name:var(--font-display)] text-sm font-bold uppercase tracking-label text-[var(--muted)]"
          >
            <span className="text-[var(--accent-ink)]">{role}</span>
            <span aria-hidden> · </span>
            {h.nameLine1} {h.nameLine2}
          </motion.p>

          {/* El h1 es el LCP: entra solo con desplazamiento, nunca desde opacity 0,
              para que se pinte con el HTML y no espere a hidratar. */}
          <motion.h1
            initial={{ y: 16 }}
            animate={{ y: 0 }}
            transition={{ delay: 0.1, duration: 0.45 }}
            className="mt-4 text-balance font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.02] tracking-tight text-[var(--fg)] sm:text-5xl md:text-6xl"
          >
            {h.promise ?? role}
          </motion.h1>

          <motion.p
            initial={false}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.24 }}
            className="mt-6 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg"
          >
            {h.subtitle}
          </motion.p>

          <motion.div
            initial={{ y: 8 }}
            animate={{ y: 0 }}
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
          </motion.div>

          {h.proofLine && (
            <motion.p
              initial={false}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.34 }}
              className="mt-6 text-xs font-semibold uppercase tracking-field text-[var(--muted)]"
            >
              {h.proofLine}
            </motion.p>
          )}
        </div>

        <motion.div
          initial={{ scale: 0.97 }}
          animate={{ scale: 1 }}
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
            projectCount={data.projectCount}
          />
        </motion.div>
      </div>
    </section>
  );
}
