import { NextResponse, type NextRequest } from "next/server";

/**
 * Enrutado por idioma.
 *
 * Todas las páginas viven en `app/[lang]`, pero el español es el idioma canónico
 * y sus URLs públicas no llevan prefijo:
 *
 *   /services       → rewrite a /es/services (la URL del navegador no cambia)
 *   /en/services    → pasa tal cual
 *   /es/services    → 308 a /services: `/es` no debe existir como URL pública,
 *                     o habría dos URLs con el mismo contenido
 *
 * No hay redirección por `Accept-Language`: el español es la versión por defecto
 * y el cambio de idioma es explícito, con el selector del nav.
 */

/** Imágenes de metadatos generadas bajo `/es/...`: se sirven sin redirigir. */
const METADATA_IMAGE = /\/(opengraph-image|twitter-image|icon|apple-icon)(-[\w-]+)?$/;

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/en" || pathname.startsWith("/en/")) return NextResponse.next();

  if (pathname === "/es" || pathname.startsWith("/es/")) {
    if (METADATA_IMAGE.test(pathname)) return NextResponse.next();
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  const url = request.nextUrl.clone();
  url.pathname = `/es${pathname === "/" ? "" : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: [
    // Fuera: API, internos de Next y Vercel, y cualquier archivo con extensión
    // (robots.txt, sitemap.xml, /blog/rss.xml, el PDF del CV, imágenes de public/).
    "/((?!api|_next|_vercel|.*\\..*).*)",
  ],
};
