import "./globals.css";
import type { Metadata } from "next";
import { fontVariables } from "./fonts";
import { GlobalNotFoundBody } from "@/components/global-not-found-body";
import { getDictionary } from "@/lib/i18n";

export const metadata: Metadata = {
  title: `${getDictionary("es").notFound.metaTitle} · jsburbano`,
  robots: { index: false, follow: true },
};

/**
 * 404 de las URLs que no coinciden con ninguna ruta (`/fr`, `/projects/nada`).
 *
 * Hace falta porque el layout raíz es `app/[lang]/layout.tsx`: con el layout raíz
 * bajo un segmento dinámico no hay un layout único con el que componer el 404, y
 * sin este archivo Next devolvía un documento de error sin HTML (el contenido solo
 * aparecía al hidratar). Va sin nav ni footer: es una página fuera del layout.
 */
export default function GlobalNotFound() {
  return (
    <html lang="es" className={`${fontVariables} h-full`}>
      <body className="flex min-h-full flex-col antialiased">
        <main className="flex flex-1 flex-col">
          <GlobalNotFoundBody />
        </main>
      </body>
    </html>
  );
}
