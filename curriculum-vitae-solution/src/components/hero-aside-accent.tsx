"use client";

/* eslint-disable no-restricted-syntax --
 * Excepción de adherencia justificada: en tema oscuro este chip pinta su propio
 * shell casi negro (gradiente #0f2418 → #060a07 → #020302). En claro usa
 * --surface y --accent-ink, para no ser un parche oscuro (auditoría 2026-12, §26). Los hex lima
 * (#c8f090, #ecfccb) y el uso de --accent como texto son correctos aquí: van sobre
 * ese fondo fijo, no sobre --bg, y dan >16:1 en ambos temas. Tokenizarlos exigiría
 * tokens que solo aplican a este componente. Ver el design system JSB, guidelines/hero.
 */

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { DUR_BASE, DUR_FAST, DUR_SHORT, EASE_OUT_EXPO, STAGGER } from "@/lib/motion";

/** El chip entra después del hero (6 pasos del escalonado). */
const CHIP_ENTER = { delay: 6 * STAGGER, duration: DUR_FAST, ease: EASE_OUT_EXPO };
import type { HeroAsideConfig } from "@/types/cv";
import { fmt } from "@/lib/i18n";
import { useDictionary } from "@/providers/locale-provider";

function parseExperienceYears(summary: string): number {
  const plus = summary.match(/(\d+)\s*\+\s*(years|años)/i) ?? summary.match(/(\d+)\s*\+/);
  if (plus) {
    const n = parseInt(plus[1], 10);
    if (!Number.isNaN(n) && n > 0 && n < 50) return n;
  }
  return 8;
}

/**
 * Chip hero: base casi negra + brillo verde arriba (radial), borde neón único,
 * sombra profunda. Un poco más ancho para líneas tipo "Fintech & pagos".
 */
const shellClass =
  "absolute -bottom-4 -right-4 z-10 hidden min-h-[7rem] w-[7.35rem] max-w-[9.5rem] flex-col items-center justify-center gap-1 rounded-2xl px-2.5 py-2 text-center sm:flex " +
  "border border-[var(--accent-ink)]/40 bg-[var(--surface)] shadow-[0_14px_32px_-14px_rgba(0,0,0,0.22)] dark:border-[var(--accent)] " +
  "dark:bg-[radial-gradient(ellipse_95%_80%_at_50%_-35%,rgba(74,222,128,0.2),transparent_52%),linear-gradient(168deg,#0f2418_0%,#060a07_52%,#020302_100%)] " +
  "dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.07),inset_0_-18px_28px_rgba(0,0,0,0.42),0_0_0_1px_rgba(204,255,0,0.1),0_14px_40px_rgba(0,0,0,0.55),0_0_36px_-8px_rgba(204,255,0,0.18)]";

function YearsBlock({ professionalSummary }: { professionalSummary: string }) {
  const target = parseExperienceYears(professionalSummary);
  const t = useDictionary().hero;
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (target <= 0) return;
    if (reduce) return; // se muestra el número final sin contar
    let cancelled = false;
    let raf = 0;
    const duration = DUR_BASE * 1000;
    const t0 = performance.now();
    const step = (now: number) => {
      if (cancelled) return;
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - (1 - p) ** 3;
      setDisplay(Math.round(eased * target));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [target, reduce]);

  return (
    <motion.aside
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={CHIP_ENTER}
      aria-label={fmt(t.yearsAria, { n: target })}
      className={shellClass}
    >
      <div aria-hidden className="flex flex-col items-center justify-center">
        <span className="font-[family-name:var(--font-display)] text-2xl font-extrabold leading-none tracking-tight text-[var(--accent-ink)] tabular-nums dark:[text-shadow:0_2px_18px_rgba(0,0,0,0.55)]">
          {reduce ? target : display}+
        </span>
        <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-[var(--muted)] dark:text-[#c8f090]/90">{t.years}</span>
      </div>
    </motion.aside>
  );
}

function StatBlock({ primary, secondary }: { primary: string; secondary: string }) {
  return (
    <motion.aside
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={CHIP_ENTER}
      aria-label={`${primary}, ${secondary}`}
      className={shellClass}
    >
      <div aria-hidden className="flex max-w-full flex-col items-center justify-center gap-0.5">
        <span className="max-w-full truncate font-[family-name:var(--font-display)] text-lg font-extrabold leading-none tracking-tight text-[var(--accent-ink)] dark:[text-shadow:0_2px_14px_rgba(0,0,0,0.5)]">
          {primary}
        </span>
        <span className="max-w-full text-[9px] font-semibold uppercase leading-tight tracking-[0.18em] text-[var(--muted)] dark:text-[#c8f090]/90">{secondary}</span>
      </div>
    </motion.aside>
  );
}

function RotateBlock({ lines, intervalMs }: { lines: string[]; intervalMs: number }) {
  const safe = lines.filter(Boolean);
  const reduce = useReducedMotion();
  const [idx, setIdx] = useState(0);

  // Con "reducir movimiento" el texto no rota: queda la primera línea.
  useEffect(() => {
    if (safe.length < 2 || reduce) return;
    const t = window.setInterval(() => setIdx((i) => (i + 1) % safe.length), intervalMs);
    return () => window.clearInterval(t);
  }, [safe.length, intervalMs, reduce]);

  if (safe.length === 0) return null;
  const line = safe[Math.min(idx, safe.length - 1)];

  return (
    <motion.aside
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={CHIP_ENTER}
      aria-live="polite"
      aria-label={line}
      className={shellClass}
    >
      <div className="relative flex min-h-[3.25rem] w-full items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={line}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: DUR_SHORT, ease: EASE_OUT_EXPO }}
            className="line-clamp-2 max-h-[3.4rem] px-0.5 text-[11px] font-semibold leading-[1.25] tracking-tight text-[var(--fg)] dark:text-[#ecfccb] dark:[text-shadow:0_1px_14px_rgba(0,0,0,0.75)]"
          >
            {line}
          </motion.p>
        </AnimatePresence>
      </div>
      {safe.length > 1 && (
        <div className="flex gap-1" aria-hidden>
          {safe.map((_, i) => (
            <span
              key={i}
              className={`h-1 w-1 rounded-full ${i === idx % safe.length ? "bg-[var(--accent)] shadow-[0_0_10px_rgba(204,255,0,0.55)]" : "bg-[var(--border)] dark:bg-white/18"}`}
            />
          ))}
        </div>
      )}
    </motion.aside>
  );
}

function ProjectsBlock({ count }: { count: number }) {
  const t = useDictionary().hero;
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (count <= 0) return;
    let cancelled = false;
    let raf = 0;
    const duration = 700;
    const t0 = performance.now();
    const step = (now: number) => {
      if (cancelled) return;
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - (1 - p) ** 3;
      setDisplay(Math.round(eased * count));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [count]);

  return (
    <motion.aside
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={CHIP_ENTER}
      aria-label={fmt(t.projectsAria, { n: count })}
      className={shellClass}
    >
      <span className="font-[family-name:var(--font-display)] text-2xl font-extrabold leading-none text-[var(--accent-ink)] tabular-nums dark:[text-shadow:0_2px_18px_rgba(0,0,0,0.55)]">{display}</span>
      <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-[var(--muted)] dark:text-[#c8f090]/90">{t.cases}</span>
    </motion.aside>
  );
}

export function HeroAsideAccent({
  heroAside,
  professionalSummary,
  projectCount,
}: {
  heroAside?: HeroAsideConfig;
  professionalSummary: string;
  projectCount: number;
}) {
  const variant = heroAside?.variant ?? "years";

  if (variant === "stat" && heroAside?.statPrimary && heroAside?.statSecondary) {
    return <StatBlock primary={heroAside.statPrimary} secondary={heroAside.statSecondary} />;
  }

  if (variant === "rotate" && heroAside?.rotateLines && heroAside.rotateLines.length > 0) {
    return <RotateBlock lines={heroAside.rotateLines} intervalMs={heroAside.rotateIntervalMs ?? 3200} />;
  }

  if (variant === "projects") {
    return <ProjectsBlock count={projectCount} />;
  }

  return <YearsBlock professionalSummary={professionalSummary} />;
}
