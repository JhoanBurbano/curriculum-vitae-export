import Link from "next/link";
import { Eyebrow } from "@/components/ui/eyebrow";
import { getDictionary, localizePath, type Locale } from "@/lib/i18n";

/**
 * 404 (§28).
 *
 * El 404 por defecto de Next es una pantalla en blanco con el layout del sitio
 * encima. Este devuelve al visitante a las cuatro rutas que importan en lugar de
 * dejarlo en una vía muerta — una URL rota suele llegar desde un enlace antiguo,
 * y quien lo siguió venía buscando algo concreto.
 *
 * Lo usan `[lang]/not-found.tsx` y `global-not-found.tsx`.
 */
export function NotFoundContent({ lang }: { lang: Locale }) {
  const t = getDictionary(lang).notFound;
  const routes = [
    { href: localizePath(lang, "/projects"), ...t.routes.projects },
    { href: localizePath(lang, "/experience"), ...t.routes.experience },
    { href: localizePath(lang, "/cv"), ...t.routes.cv },
    { href: localizePath(lang, "/request-service"), ...t.routes.request },
  ];

  return (
    <div className="mx-auto flex max-w-6xl flex-1 flex-col justify-center px-4 py-20 sm:px-6 sm:py-28">
      <Eyebrow>404</Eyebrow>
      <h1 className="mt-3 max-w-2xl font-[family-name:var(--font-display)] text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
        {t.title}
      </h1>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--muted)]">{t.body}</p>

      <ul className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--border)] sm:grid-cols-2">
        {routes.map((r) => (
          <li key={r.href}>
            <Link href={r.href} className="group flex h-full flex-col bg-[var(--bg)] p-6 transition hover:bg-[var(--surface)]">
              <span className="font-[family-name:var(--font-display)] text-lg font-bold transition group-hover:text-[var(--accent-ink)]">
                {r.label}
              </span>
              <span className="mt-1 text-sm text-[var(--muted)]">{r.note}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
