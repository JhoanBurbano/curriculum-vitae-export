import type { CvCopy } from "@/types/cv";
import { getAllProjects } from "@/lib/projects";
import { Eyebrow } from "@/components/ui/eyebrow";
import { getDictionary, type Locale } from "@/lib/i18n";

/**
 * Production Proof (§5).
 *
 * Auditoría 2026-12: "11 equipos" y "4 productos con dominio" eran cifras de
 * inventario que no le importan a un comprador. Dos de las cuatro pasan a ser
 * resultados de cliente ya publicados en los casos.
 *
 * Todas se **calculan desde `cv-copy.json`**, no se escriben a mano. Dos razones:
 * no pueden quedar desactualizadas cuando cambie el CV, y sobre todo no pueden
 * ser inventadas — cada número de aquí es verificable recorriendo los datos del
 * propio sitio.
 *
 * Las cifras de resultado salen del campo `impact` de cada caso (ya publicado
 * con su fuente): aquí no se escribe ningún número a mano.
 */

/** Pasarelas de pago integradas, leídas de coreSkills → Fintech. */
function countGateways(cv: CvCopy): number {
  const KNOWN = ["stripe", "mercadopago", "wompi", "payu", "kushki", "payvalida", "payválida", "conekta", "adyen", "openpay"];
  const items = cv.coreSkills.flatMap((g) => g.items).concat(cv.tools.flatMap((g) => g.items));
  const found = new Set(
    items
      .map((i) => i.toLowerCase().trim())
      .filter((i) => KNOWN.includes(i))
      .map((i) => i.replace("payválida", "payvalida")),
  );
  return found.size;
}

/** Años de experiencia, leídos del resumen profesional ("8+ years"). */
function parseYears(summary: string): number | null {
  const m = summary.match(/(\d+)\s*\+/);
  return m ? parseInt(m[1], 10) : null;
}

/** Primera cifra de `impact` de un caso: solo existe si el caso tiene números reales. */
function firstImpact(cv: CvCopy, slug: string): string | null {
  return getAllProjects(cv).find((p) => p.slug === slug)?.impact?.[0]?.value ?? null;
}

export function CareerStats({ cv, lang }: { cv: CvCopy; lang: Locale }) {
  const t = getDictionary(lang).stats;
  // Dos cifras de inventario (pasarelas, años) y dos de resultado de cliente,
  // tomadas del `impact` publicado de cada caso. Si un caso pierde su cifra, su
  // bloque desaparece en lugar de mostrar un número viejo.
  const years = parseYears(cv.professionalSummary);
  const credentials = firstImpact(cv, "tatami-pass");
  const orders = firstImpact(cv, "mesa-lista");
  const stats = [
    { value: String(countGateways(cv)), label: t.gateways },
    credentials && { value: credentials, label: t.credentials },
    orders && { value: orders, label: t.orders },
    years && { value: `${years}+`, label: t.years },
  ].filter((s): s is { value: string; label: string } => Boolean(s));

  return (
    <section className="border-b border-[var(--border)] bg-[var(--surface)]/40">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14">
        <Eyebrow tone="muted">{t.eyebrow}</Eyebrow>
        <dl className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label}>
              <dd className="font-[family-name:var(--font-display)] whitespace-nowrap text-4xl font-extrabold leading-none text-[var(--accent-ink)] sm:text-5xl">
                {s.value}
              </dd>
              <dt className="mt-3 text-xs leading-snug text-[var(--muted)]">{s.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
