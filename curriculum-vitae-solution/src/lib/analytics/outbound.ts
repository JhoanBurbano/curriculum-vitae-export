/**
 * Destino legible de un enlace externo: el dominio sin `www.`, o el esquema
 * para `mailto:` y `tel:`. Devuelve null para enlaces internos o de ancla.
 */
export function outboundDestination(href: string, currentHost: string): string | null {
  let url: URL;
  try {
    url = new URL(href, `https://${currentHost}`);
  } catch {
    return null;
  }
  if (url.protocol === "mailto:" || url.protocol === "tel:") return url.protocol.slice(0, -1);
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  if (url.host === currentHost) return null;
  return url.hostname.replace(/^www\./, "");
}
