import { ClarityTrackedLink } from "@/components/clarity-tracked-link";
import { Eyebrow } from "@/components/ui/eyebrow";
import { fmt, getDictionary, localizePath, type Locale } from "@/lib/i18n";

/**
 * Franja de marcas (prueba social, 2026-12).
 *
 * Dos grupos honestos en lugar de un "confían en mí" genérico: las empresas
 * fueron empleos, no clientes, y mezclarlas sugeriría una contratación que no
 * existió. Van como nombre en texto monocromo, sin logos: usar el logo de una
 * marca puede leerse como respaldo, y la UI de Cheaf y Aplazo ya se trata como
 * confidencial en las portadas. Un logo real entra solo con permiso del dueño.
 *
 * Cada nombre con caso enlaza a él y dispara `brand_clicked` con `brand_id`
 * y la superficie, para ver en Clarity si la franja empuja a los casos.
 */
type Brand = { id: string; name: string; caseSlug?: string };

const BUILT_FOR: Brand[] = [
  { id: "cheaf", name: "Cheaf", caseSlug: "cheaf-marketplace-mobile" },
  { id: "aplazo", name: "Aplazo", caseSlug: "checkout-riesgo-aplazo" },
  { id: "teamcore", name: "Teamcore", caseSlug: "operaciones-data-driven" },
  { id: "somos-inmobiliarios", name: "Somos Inmobiliarios" },
  { id: "lingoquesto", name: "LingoQuesto", caseSlug: "lingoquesto-case" },
];

const FREELANCE: Brand[] = [
  { id: "donde-blanca", name: "Donde Blanca", caseSlug: "mesa-lista" },
  { id: "caucana", name: "Academia Caucana de Taekwondo", caseSlug: "caucana-taekwondo" },
  { id: "nacional-itf", name: "Campeonato Nacional ITF 2026", caseSlug: "tatami-pass" },
];

const NAME =
  "font-[family-name:var(--font-display)] text-base font-bold tracking-tight text-[var(--muted)] sm:text-lg";

function BrandList({ brands, lang, surface }: { brands: Brand[]; lang: Locale; surface: string }) {
  const t = getDictionary(lang).brands;
  return (
    <ul className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-3">
      {brands.map((b) => (
        <li key={b.id}>
          {b.caseSlug ? (
            <ClarityTrackedLink
              href={localizePath(lang, `/projects/${b.caseSlug}`)}
              clarityEventOnClick="brand_clicked"
              clarityTags={{ brand_id: b.id, brand_surface: surface }}
              aria-label={fmt(t.viewCase, { name: b.name })}
              className={`${NAME} transition hover:text-[var(--fg)]`}
            >
              {b.name}
            </ClarityTrackedLink>
          ) : (
            <span className={NAME}>{b.name}</span>
          )}
        </li>
      ))}
    </ul>
  );
}

export function BrandStrip({ lang, surface }: { lang: Locale; surface: "home" | "services" }) {
  const t = getDictionary(lang).brands;
  return (
    <section aria-label={t.builtFor} className="border-y border-[var(--border)] bg-[var(--surface)]/40">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[3fr_2fr] lg:gap-12">
        <div>
          <Eyebrow tone="muted">{t.builtFor}</Eyebrow>
          <BrandList brands={BUILT_FOR} lang={lang} surface={surface} />
        </div>
        <div className="lg:border-l lg:border-[var(--border)] lg:pl-12">
          <Eyebrow tone="muted">{t.freelanceClients}</Eyebrow>
          <BrandList brands={FREELANCE} lang={lang} surface={surface} />
        </div>
      </div>
    </section>
  );
}
