"use client";

import Link from "next/link";
import { claritySetTag, clarityEvent } from "@/lib/analytics/clarity";
import { fmt, localizePath, locales, type Locale } from "@/lib/i18n";
import { useDictionary, useLocale, useUnlocalizedPathname } from "@/providers/locale-provider";

const NAMES: Record<Locale, string> = { es: "Español", en: "English" };

/**
 * Selector "ES / EN": lleva a la misma página en el otro idioma.
 *
 * El `href` se calcula con la ruta (igual en servidor y cliente); al hacer clic se
 * le suma la query actual, para que `/request-service?service=…` no pierda el
 * servicio preseleccionado al cambiar de idioma.
 *
 * Es una navegación completa a propósito. `[lang]` es el layout raíz: cambiar de
 * idioma con el router monta un `<html>` nuevo sin la clase `.dark`, y el sitio
 * se veía claro hasta que next-themes la volvía a poner. Con una carga completa,
 * el script de next-themes pone el tema antes del primer pintado.
 */
export function LanguageSwitcher({ className = "", onSwitch }: { className?: string; onSwitch?: () => void }) {
  const locale = useLocale();
  const t = useDictionary();
  const path = useUnlocalizedPathname();

  return (
    <div role="group" aria-label={t.nav.langSwitcher} className={`items-center text-xs font-semibold ${className}`}>
      {locales.map((l, i) => {
        const active = l === locale;
        const href = localizePath(l, path);
        return (
          <span key={l} className="inline-flex items-center">
            {i > 0 && (
              <span aria-hidden className="px-1 text-[var(--muted)]">
                /
              </span>
            )}
            {active ? (
              <span aria-current="true" className="inline-flex min-h-10 min-w-8 items-center justify-center px-1 text-[var(--fg)]">
                {l.toUpperCase()}
              </span>
            ) : (
              <Link
                href={href}
                hrefLang={l}
                lang={l}
                aria-label={fmt(t.nav.switchTo, { lang: NAMES[l] })}
                onClick={(e) => {
                  clarityEvent("lang_switched");
                  claritySetTag("lang", l);
                  onSwitch?.();
                  e.preventDefault();
                  window.location.assign(`${href}${window.location.search}${window.location.hash}`);
                }}
                className="inline-flex min-h-10 min-w-8 items-center justify-center px-1 text-[var(--muted)] transition hover:text-[var(--accent-ink)]"
              >
                {l.toUpperCase()}
              </Link>
            )}
          </span>
        );
      })}
    </div>
  );
}
