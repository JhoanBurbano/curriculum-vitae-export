/**
 * Agenda embebida de Cal.com: datos puros, sin DOM, para poder probarlos.
 *
 * Los botones de agenda siguen siendo enlaces normales a `cal.com/...` (sin JS
 * o si el script de Cal.com no carga, abren la página de reservas). Con el
 * embed listo, `CalEmbed` intercepta el clic y abre la misma agenda en un
 * modal dentro del sitio, con las mismas UTM.
 */

export const CAL_ORIGIN = "https://app.cal.com";
export const CAL_EMBED_SRC = `${CAL_ORIGIN}/embed/embed.js`;

/** Hosts de las páginas públicas de reserva que se abren en el modal. */
const CAL_HOSTS = new Set(["cal.com", "www.cal.com", "app.cal.com"]);

export type CalModalTarget = {
  /** `usuario/evento`, como lo pide `Cal("modal", { calLink })`. */
  calLink: string;
  /** Parámetros de la URL (UTM incluidas). Cal.com los pasa a la reserva. */
  config: Record<string, string>;
};

/** Convierte un enlace de reserva en lo que necesita el modal, o `null` si no es de Cal.com. */
export function calModalTarget(href: string): CalModalTarget | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || !CAL_HOSTS.has(url.hostname)) return null;
  const calLink = url.pathname.replace(/^\/+|\/+$/g, "");
  // Sin `usuario/evento` no hay a qué reservar (p. ej. la home de cal.com).
  if (calLink.split("/").length < 2) return null;
  const config: Record<string, string> = {};
  url.searchParams.forEach((value, key) => {
    config[key] = value;
  });
  return { calLink, config };
}

/** UTM que viajan a `/booking-confirmed` para que `booking_completed` las registre. */
export function bookingConfirmedQuery(config: Record<string, string>): string {
  const params = new URLSearchParams();
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content"]) {
    const value = config[key];
    if (value) params.set(key, value);
  }
  const query = params.toString();
  return query ? `?${query}` : "";
}
