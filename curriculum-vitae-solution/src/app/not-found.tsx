import type { Metadata } from "next";
import Link from "next/link";
import { Eyebrow } from "@/components/ui/eyebrow";

export const metadata: Metadata = {
  title: "Página no encontrada",
  robots: { index: false, follow: true },
};

/**
 * 404 (§28).
 *
 * El 404 por defecto de Next es una pantalla en blanco con el layout del sitio
 * encima. Este devuelve al visitante a las cuatro rutas que importan en lugar de
 * dejarlo en una vía muerta — una URL rota suele llegar desde un enlace antiguo,
 * y quien lo siguió venía buscando algo concreto.
 */
export default function NotFound() {
  const routes = [
    { href: "/projects", label: "Trabajo", note: "Los casos y lo que demuestran" },
    { href: "/experience", label: "Experiencia", note: "Ocho años de trayectoria" },
    { href: "/cv", label: "CV", note: "En pantalla y en PDF" },
    { href: "/request-service", label: "Hablemos", note: "Cuéntame tu producto" },
  ];

  return (
    <div className="mx-auto flex max-w-6xl flex-1 flex-col justify-center px-4 py-20 sm:px-6 sm:py-28">
      <Eyebrow>404</Eyebrow>
      <h1 className="mt-3 max-w-2xl font-[family-name:var(--font-display)] text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
        Esta página no existe
      </h1>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--muted)]">
        Puede que el enlace sea antiguo o que la dirección tenga una errata. Estos son los
        sitios a los que probablemente ibas.
      </p>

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
