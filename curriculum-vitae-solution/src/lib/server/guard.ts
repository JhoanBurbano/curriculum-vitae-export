/**
 * Defensas mínimas de los endpoints públicos (formulario y suscripción).
 *
 * No sustituyen a un WAF, pero cortan el spam automatizado típico, que es el
 * que llena el correo y gasta la cuota de Resend:
 *
 *   - Honeypot: un campo `website` invisible para personas. Si llega relleno,
 *     es un bot. Se responde 200 para no darle señal de que fue detectado.
 *   - Tiempo mínimo: un envío a menos de 3 s de pintarse el formulario se
 *     rechaza con 429 (no en silencio: ver `isTooFast`).
 *   - Rate limit por IP en memoria. En Fluid Compute las instancias se reutilizan,
 *     así que frena ráfagas; no es un límite global entre instancias. Si algún
 *     día hace falta uno global, se cambia esta función por Upstash/Redis sin
 *     tocar las rutas.
 */

export const HONEYPOT_FIELD = "website";
export const MIN_FILL_MS = 3_000;

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return fwd?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

/** `true` si la petición entra en el cupo; `false` si hay que rechazarla. */
export function rateLimit(key: string, limit = 5, windowMs = 10 * 60_000, now = Date.now()): boolean {
  const b = buckets.get(key);
  if (!b || b.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    // Limpieza oportunista para que el mapa no crezca sin fin.
    if (buckets.size > 5_000) {
      for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
    }
    return true;
  }
  if (b.count >= limit) return false;
  b.count += 1;
  return true;
}

/** Solo para tests. */
export function resetRateLimit() {
  buckets.clear();
}

/** Honeypot relleno: es un bot. Se le responde 200 sin entregar nada. */
export function isHoneypotFilled(body: Record<string, unknown>): boolean {
  const trap = body[HONEYPOT_FIELD];
  return typeof trap === "string" && trap.trim() !== "";
}

/**
 * Enviado más rápido de lo que escribe una persona. A diferencia del honeypot,
 * esto NO se descarta en silencio: el autocompletado puede hacer que una persona
 * real envíe muy rápido, y perder ese lead sin avisar sería peor que el spam.
 * La ruta responde 429 `too_fast` y el formulario ofrece reintentar o el mailto.
 */
export function isTooFast(body: Record<string, unknown>, now = Date.now()): boolean {
  const startedAt = body.startedAt;
  return typeof startedAt === "number" && startedAt > 0 && now - startedAt < MIN_FILL_MS;
}

/** `fetch` con timeout: un proveedor colgado no debe dejar la función esperando. */
export function fetchWithTimeout(url: string, init: RequestInit, ms = 8_000): Promise<Response> {
  return fetch(url, { ...init, signal: AbortSignal.timeout(ms) });
}
