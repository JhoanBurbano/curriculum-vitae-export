/**
 * Enlace a la agenda (Cal.com) con la superficie en `utm_content`.
 *
 * La agenda no devuelve la conversión al sitio, así que la única forma de saber
 * qué botón trajo una reserva es que la superficie viaje en la URL (auditoría
 * 2026-12, §E "Reserva"). El resto de UTM ya va en `header.bookingUrl`.
 */
export type BookingSurface =
  | "services_hero"
  | "route_build"
  | "final_cta"
  | "post"
  | "case"
  | "case_sticky"
  | "about"
  | "request_page"
  | "success"
  | "footer"
  | "sticky";

export function bookingHref(url: string, surface: BookingSurface): string {
  try {
    const u = new URL(url);
    u.searchParams.set("utm_content", surface);
    return u.toString();
  } catch {
    return url;
  }
}
