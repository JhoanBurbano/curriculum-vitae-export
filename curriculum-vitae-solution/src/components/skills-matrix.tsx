import type { CvCopy } from "@/types/cv";
import { getDictionary, type Locale } from "@/lib/i18n";

/**
 * Capacidades y herramientas (§20).
 *
 * Las dos columnas no pesan igual a propósito: las capacidades ocupan la columna
 * ancha y se leen como texto; las herramientas quedan reducidas a etiquetas. Una
 * lista de marcas con el mismo tamaño que «Domain modeling» comunica que el
 * valor está en conocer productos, y ese no es el posicionamiento.
 */
export function SkillsMatrix({ coreSkills, tools, lang }: Pick<CvCopy, "coreSkills" | "tools"> & { lang: Locale }) {
  const t = getDictionary(lang).experience;
  return (
    <div className="grid gap-12 lg:grid-cols-[1.35fr_0.65fr]">
      <div>
        <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">{t.skillsCapabilities}</h3>
        <ul className="mt-6 space-y-7">
          {coreSkills.map((g) => (
            <li key={g.category}>
              <p className="text-sm font-bold text-[var(--accent-ink)]">{g.category}</p>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{g.items.join(" · ")}</p>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">{t.skillsTools}</h3>
        <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
          {t.skillsToolsBody}
        </p>
        <ul className="mt-6 space-y-5">
          {tools.map((g) => (
            <li key={g.category}>
              <p className="text-xs font-semibold uppercase tracking-field text-[var(--muted)]">{g.category}</p>
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {g.items.map((i) => (
                  <li
                    key={i}
                    className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 text-xs text-[var(--muted)]"
                  >
                    {i}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
