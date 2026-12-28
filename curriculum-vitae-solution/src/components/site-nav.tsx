"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { clarityEvent } from "@/lib/analytics/clarity";
import { DUR_BASE, DUR_FAST, EASE_INOUT_QUINT, EASE_OUT_EXPO, SHIFT, SPRING, STAGGER } from "@/lib/motion";
import { Eyebrow } from "@/components/ui/eyebrow";
import { IconButton } from "@/components/ui/icon-button";
import { LanguageSwitcher } from "@/components/language-switcher";
import { localizePath } from "@/lib/i18n";
import { useDictionary, useLocale, useUnlocalizedPathname } from "@/providers/locale-provider";
import { SoundToggle } from "@/components/ui-sounds";

function navClarityEvent(href: string) {
  const suffix = href === "/" ? "home" : href.slice(1).replace(/\//g, "_");
  clarityEvent(`nav_click_${suffix}`);
}

/**
 * Navegación (§7).
 *
 * Cinco secciones y un CTA. "Solicitar" sale de la lista y pasa a ser el botón:
 * un enlace de navegación con la misma jerarquía que "Blog" no comunica que es
 * el final del embudo.
 *
 * El conflicto que antes llevó a sacar el CV de aquí —un comprador leyendo
 * "busco empleo"— lo resuelve ahora la doble ruta Contrátame / Construyamos algo
 * de la home (§6), no la ausencia del enlace. El CV es primera señal para un
 * reclutador y vive en el hero y en /experience.
 */
const links = [
  { href: "/projects", key: "projects" },
  { href: "/services", key: "services" },
  { href: "/blog", key: "blog" },
  { href: "/about", key: "about" },
  { href: "/experience", key: "experience" },
] as const;

export function SiteNav() {
  // Ruta sin prefijo de idioma: el pill activo y los eventos de Clarity son los
  // mismos en /services y en /en/services.
  const pathname = useUnlocalizedPathname();
  const locale = useLocale();
  const t = useDictionary();
  const [open, setOpen] = useState(false);

  function onNavigate(href: string) {
    setOpen(false);
    navClarityEvent(href);
  }

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    // El fondo translúcido y el desenfoque van en el wrapper interno, NO en el
    // `<header>`. Un `backdrop-filter` convierte al elemento en bloque contenedor
    // de sus descendientes `position: fixed`, así que con el blur aquí arriba el
    // panel del menú resolvía su `inset-0` contra la barra de 56px en vez de
    // contra el viewport: quedaba como una tira de 72px y el hero se veía por
    // debajo. El wrapper es full-width, así que la banda esmerilada no cambia.
    <header className="no-print sticky top-0 z-50 border-b border-[var(--border)]">
      <div className="bg-[var(--bg)]/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:h-16 sm:px-6">
          <Link
            href={localizePath(locale, "/")}
            onClick={(e) => {
              onNavigate("/");
              // Ya en la home, Next no navega y el clic no hacía nada: sube al inicio.
              if (pathname === "/") {
                e.preventDefault();
                window.scrollTo({ top: 0 });
              }
            }}
            className="group inline-flex items-center gap-2 rounded-lg outline-none ring-[var(--accent-ink)] ring-offset-2 ring-offset-[var(--bg)] focus-visible:ring-2"
          >
            <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg bg-black shadow-sm ring-1 ring-white/15 transition group-hover:ring-[var(--accent-ink)]/50 sm:h-10 sm:w-10">
              <Image src="/js-isotype.png" alt={t.nav.homeAlt} fill className="object-contain p-1" sizes="40px" priority />
            </span>
            <span className="font-[family-name:var(--font-display)] text-sm font-bold lowercase tracking-tight text-[var(--fg)] sm:text-base">jsburbano</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {links.map((l) => {
              // Las secciones con detalle (/blog/[slug], /projects/[slug]) mantienen su pill activo.
              // Ya no hay entrada "/" en el nav —el logo es el enlace a la home—, así que
              // no hace falta el caso especial que evitaba que la raíz activara todo.
              const active = pathname === l.href || pathname.startsWith(`${l.href}/`);
              return (
                <Link
                  key={l.href}
                  href={localizePath(locale, l.href)}
                  onClick={() => onNavigate(l.href)}
                  className="relative px-3 py-2 text-sm font-medium text-[var(--muted)] transition hover:text-[var(--fg)]"
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 -z-10 rounded-full bg-[var(--surface)] ring-1 ring-[var(--border)]"
                      transition={SPRING}
                    />
                  )}
                  <motion.span whileHover={{ y: -1 }} className="inline-block">
                    {t.nav.links[l.key]}
                  </motion.span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSwitcher className="hidden md:inline-flex" />
            <Link
              href={localizePath(locale, "/request-service")}
              onClick={() => onNavigate("/request-service")}
              className="group shine hidden overflow-hidden rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-fg)] transition hover:brightness-110 md:inline-flex"
            >
              {t.nav.cta} <span aria-hidden>→</span>
            </Link>
            <SoundToggle />
            <ThemeToggle />
            <IconButton
              shape="square"
              label={open ? t.nav.closeMenu : t.nav.openMenu}
              aria-expanded={open}
              data-sound={open ? "close" : "open"}
              className="flex-col gap-1.5 md:hidden"
              onClick={() => setOpen((v) => !v)}
            >
              <motion.span animate={{ rotate: open ? 45 : 0, y: open ? 6 : 0 }} className="h-0.5 w-5 bg-[var(--fg)]" />
              <motion.span animate={{ opacity: open ? 0 : 1 }} className="h-0.5 w-5 bg-[var(--fg)]" />
              <motion.span animate={{ rotate: open ? -45 : 0, y: open ? -6 : 0 }} className="h-0.5 w-5 bg-[var(--fg)]" />
            </IconButton>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, clipPath: "circle(0% at 100% 0%)" }}
            animate={{ opacity: 1, clipPath: "circle(150% at 100% 0%)" }}
            exit={{ opacity: 0, clipPath: "circle(0% at 100% 0%)" }}
            transition={{ duration: DUR_BASE, ease: EASE_INOUT_QUINT }}
            /* `top` sigue a la altura de la barra (h-14 / sm:h-16); fijo en 14
               dejaba 8px de hero asomando entre 640 y 768px. */
            className="fixed inset-0 top-14 z-40 flex flex-col bg-[var(--bg)] px-6 pb-10 pt-8 sm:top-16 md:hidden"
          >
            <nav className="flex flex-1 flex-col justify-center gap-2">
              {links.map((l, i) => (
                <motion.div
                  key={l.href}
                  initial={{ opacity: 0, x: SHIFT }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: STAGGER * i, duration: DUR_FAST, ease: EASE_OUT_EXPO }}
                >
                  <Link
                    href={localizePath(locale, l.href)}
                    onClick={() => onNavigate(l.href)}
                    className="block font-[family-name:var(--font-display)] text-4xl font-bold leading-tight tracking-tight text-[var(--fg)] transition hover:text-[var(--accent-ink)]"
                  >
                    {t.nav.links[l.key]}
                  </Link>
                </motion.div>
              ))}
            </nav>
            {/* El CTA también en móvil: es donde llega el tráfico de LinkedIn. */}
            <LanguageSwitcher className="mb-6 flex text-base" onSwitch={() => setOpen(false)} />
            <Link
              href={localizePath(locale, "/request-service")}
              onClick={() => onNavigate("/request-service")}
              className="mb-6 inline-flex w-full items-center justify-center rounded-full bg-[var(--accent)] px-5 py-3.5 text-base font-bold text-[var(--accent-fg)]"
            >
              {t.nav.cta} <span aria-hidden>&nbsp;→</span>
            </Link>
            <Eyebrow tone="muted">{t.nav.navigation}</Eyebrow>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
