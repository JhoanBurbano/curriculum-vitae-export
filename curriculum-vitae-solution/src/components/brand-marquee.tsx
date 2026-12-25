"use client";

import { useState, type CSSProperties } from "react";
import { ClarityTrackedLink } from "@/components/clarity-tracked-link";
import { Eyebrow } from "@/components/ui/eyebrow";
import { fmt, localizePath, type Locale } from "@/lib/i18n";

export type Brand = {
  id: string;
  name: string;
  caseSlug?: string;
  /** SVG de una sola tinta; se pinta con `currentColor` vía máscara. */
  logo?: { src: string; ratio: number };
};

type Row = { id: string; title: string; brands: Brand[]; seconds: number; reverse?: boolean };

/**
 * Carrusel de marcas en bucle, horizontal y lento.
 *
 * - La pista tiene dos mitades idénticas y se desplaza -50 %, así el bucle no
 *   salta. Cada mitad repite la lista hasta llenar el ancho; la segunda mitad
 *   y las repeticiones son decorativas (`aria-hidden`, sin foco).
 * - Se pausa al pasar el mouse, al enfocar con teclado y con el botón de
 *   pausa (WCAG 2.2.2: lo que se mueve solo más de 5 s debe poder pararse).
 * - Con `prefers-reduced-motion` no se mueve: queda una sola copia fija.
 */
const REPEATS = 2;

const NAME =
  "font-[family-name:var(--font-display)] text-base font-bold tracking-tight whitespace-nowrap sm:text-lg";

function BrandItem({
  brand,
  lang,
  surface,
  viewCase,
  decorative,
}: {
  brand: Brand;
  lang: Locale;
  surface: string;
  viewCase: string;
  decorative: boolean;
}) {
  const body = (
    <span className="inline-flex items-center gap-2.5">
      {brand.logo ? (
        <span
          aria-hidden
          className="inline-block h-6 shrink-0 bg-current"
          style={
            {
              width: `${1.5 * brand.logo.ratio}rem`,
              WebkitMaskImage: `url(${brand.logo.src})`,
              maskImage: `url(${brand.logo.src})`,
              WebkitMaskSize: "contain",
              maskSize: "contain",
              WebkitMaskRepeat: "no-repeat",
              maskRepeat: "no-repeat",
              WebkitMaskPosition: "center",
              maskPosition: "center",
            } as CSSProperties
          }
        />
      ) : null}
      <span className={NAME}>{brand.name}</span>
    </span>
  );

  const tone = "text-[var(--muted)] transition-colors duration-300";

  if (!brand.caseSlug) return <span className={tone}>{body}</span>;

  return (
    <ClarityTrackedLink
      href={localizePath(lang, `/projects/${brand.caseSlug}`)}
      clarityEventOnClick="brand_clicked"
      clarityTags={{ brand_id: brand.id, brand_surface: surface }}
      aria-label={fmt(viewCase, { name: brand.name })}
      tabIndex={decorative ? -1 : undefined}
      className={`${tone} rounded-md hover:text-[var(--fg)] focus-visible:text-[var(--fg)]`}
    >
      {body}
    </ClarityTrackedLink>
  );
}

function Half({
  row,
  lang,
  surface,
  viewCase,
  decorative,
}: {
  row: Row;
  lang: Locale;
  surface: string;
  viewCase: string;
  decorative: boolean;
}) {
  const items = Array.from({ length: REPEATS }, (_, r) =>
    row.brands.map((b) => ({ b, key: `${r}-${b.id}`, hidden: decorative || r > 0 })),
  ).flat();
  return (
    <ul className="marquee-half" aria-hidden={decorative || undefined}>
      {items.map(({ b, key, hidden }) => (
        <li key={key} className="marquee-item" data-dup={hidden || undefined} aria-hidden={hidden || undefined}>
          <BrandItem brand={b} lang={lang} surface={surface} viewCase={viewCase} decorative={hidden} />
        </li>
      ))}
    </ul>
  );
}

export function BrandMarquee({
  rows,
  lang,
  surface,
  labels,
}: {
  rows: Row[];
  lang: Locale;
  surface: string;
  labels: { viewCase: string; pause: string; play: string };
}) {
  const [paused, setPaused] = useState(false);

  return (
    <div className="marquee mx-auto max-w-6xl px-4 py-8 sm:px-6" data-paused={paused || undefined}>
      <div className="grid gap-6">
        {rows.map((row) => (
          <div key={row.id} className="grid items-center gap-3 lg:grid-cols-[13rem_1fr] lg:gap-8">
            <Eyebrow tone="muted">{row.title}</Eyebrow>
            <div className="marquee-viewport">
              <div
                className="marquee-track"
                data-reverse={row.reverse || undefined}
                style={{ "--marquee-duration": `${row.seconds}s` } as CSSProperties}
              >
                <Half row={row} lang={lang} surface={surface} viewCase={labels.viewCase} decorative={false} />
                <Half row={row} lang={lang} surface={surface} viewCase={labels.viewCase} decorative />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="marquee-control mt-2 flex justify-end">
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? labels.play : labels.pause}
          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border)] text-[var(--muted)] transition hover:text-[var(--fg)]"
        >
          {paused ? (
            <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden>
              <path d="M3 1.5v9l7-4.5z" fill="currentColor" />
            </svg>
          ) : (
            <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden>
              <path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" fill="currentColor" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
