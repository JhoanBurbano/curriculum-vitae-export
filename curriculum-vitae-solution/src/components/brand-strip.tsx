import { BrandMarquee, type Brand } from "@/components/brand-marquee";
import { getDictionary, type Locale } from "@/lib/i18n";

/**
 * Franja de marcas (prueba social, 2026-12).
 *
 * Dos grupos honestos en lugar de un "confían en mí" genérico: las empresas
 * fueron empleos, no clientes, y mezclarlas sugeriría una contratación que no
 * existió. Cada grupo es un carrusel horizontal lento (ver `BrandMarquee`).
 *
 * Logos: solo en monocromo y solo donde se puede. Cheaf (empleo actual) y
 * Aplazo (caso confidencial) van como nombre en texto; los clientes freelance
 * también, hasta que den permiso. Para añadir uno, deja un SVG de una sola
 * tinta en `public/brands/<id>.svg` y ponle `logo` a la marca: se pinta con
 * el color del texto mediante máscara, así que no hace falta tocar colores.
 *
 * Cada marca con caso enlaza a él y dispara `brand_clicked` con `brand_id`
 * y la superficie, para ver en Clarity si la franja empuja a los casos.
 */
const BUILT_FOR: Brand[] = [
  { id: "cheaf", name: "Cheaf", caseSlug: "cheaf-marketplace-mobile" },
  { id: "aplazo", name: "Aplazo", caseSlug: "checkout-riesgo-aplazo" },
  { id: "teamcore", name: "Teamcore", caseSlug: "operaciones-data-driven" },
  { id: "somos-inmobiliarios", name: "Somos Inmobiliarios" },
  {
    id: "lingoquesto",
    name: "LingoQuesto",
    caseSlug: "lingoquesto-case",
    logo: { src: "/brands/lingoquesto.svg", ratio: 151 / 122 },
  },
];

const FREELANCE: Brand[] = [
  { id: "donde-blanca", name: "Donde Blanca", caseSlug: "mesa-lista" },
  { id: "caucana", name: "Academia Caucana de Taekwondo", caseSlug: "caucana-taekwondo" },
  { id: "nacional-itf", name: "Campeonato Nacional ITF 2026", caseSlug: "tatami-pass" },
];

export function BrandStrip({ lang, surface }: { lang: Locale; surface: "home" | "services" }) {
  const t = getDictionary(lang).brands;
  return (
    <section aria-label={t.builtFor} className="border-y border-[var(--border)] bg-[var(--surface)]/40">
      <BrandMarquee
        lang={lang}
        surface={surface}
        labels={{ viewCase: t.viewCase, pause: t.pause, play: t.play }}
        rows={[
          { id: "built-for", title: t.builtFor, brands: BUILT_FOR, seconds: 44 },
          { id: "freelance", title: t.freelanceClients, brands: FREELANCE, seconds: 36, reverse: true },
        ]}
      />
    </section>
  );
}
