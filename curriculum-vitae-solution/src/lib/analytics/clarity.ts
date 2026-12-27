import Clarity from "@microsoft/clarity";
import { isInternal } from "@/lib/analytics/internal";
import { posthogCapture } from "@/lib/analytics/posthog";

let initializedProjectId: string | null = null;

/* --- Consentimiento ------------------------------------------------------- */

export type Consent = "granted" | "denied";
const CONSENT_KEY = "jsb-analytics-consent";
/** Evento para reabrir el banner desde el footer. */
export const CONSENT_REOPEN_EVENT = "jsb:consent-reopen";

export function readConsent(): Consent | null {
  if (typeof window === "undefined") return null;
  try {
    const v = window.localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function writeConsent(value: Consent): void {
  try {
    window.localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* modo privado: la elección dura lo que la pestaña */
  }
  if (value === "denied" && initializedProjectId) {
    // Clarity ya cargado: se le retira el consentimiento y deja de usar cookies.
    try {
      Clarity.consentV2({ analytics_Storage: "denied", ad_Storage: "denied" });
    } catch {
      /* noop */
    }
  }
}

/** Desarrollo o preview local: nunca se graba en el proyecto real. */
export function isLocalHost(hostname: string): boolean {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]" || hostname.endsWith(".localhost");
}

/**
 * Inicializa Clarity una vez por pestaña si hay `projectId`.
 *
 * Solo se llama tras consentimiento explícito (ver `ClarityProvider`): Clarity
 * graba sesiones y usa cookies, y GDPR / Ley 1581 piden permiso antes.
 */
export function initClarityIfNeeded(projectId: string | undefined): void {
  if (typeof window === "undefined" || !projectId?.trim()) return;
  // Las pruebas locales ensuciaban el proyecto real ("http://localhost/" en
  // Páginas principales). En desarrollo o preview local no se graba nada.
  if (isLocalHost(window.location.hostname)) return;
  // Visitas del dueño del sitio (`?interno=1`): no se graban.
  if (isInternal()) return;
  const id = projectId.trim();
  if (initializedProjectId === id) return;
  Clarity.init(id);
  try {
    Clarity.consentV2({ analytics_Storage: "granted", ad_Storage: "denied" });
  } catch {
    try {
      Clarity.consent(true);
    } catch {
      /* noop */
    }
  }
  initializedProjectId = id;
}

function sendClarityEvent(eventName: string): void {
  if (typeof window === "undefined" || !initializedProjectId) return;
  try {
    Clarity.event(eventName);
  } catch {
    /* noop */
  }
}

/** Evento sin etiquetas. Va a Clarity (con consentimiento) y a PostHog (sin cookies). */
export function clarityEvent(eventName: string): void {
  trackEvent(eventName);
}

/**
 * Evento con etiquetas. Nombre fijo en snake_case y la variable en etiquetas
 * (auditoría 2026-12, §D): Clarity no agrupa por prefijo, así que
 * `pack_cta_<id>` fragmentaba el embudo y `pack_cta_clicked` + `service_id` no.
 *
 * Cada evento va a dos sitios: a Clarity, solo si la visita aceptó cookies, y
 * a PostHog en modo sin cookies, para toda visita (ver `posthog.ts`).
 */
export function trackEvent(eventName: string, tags?: Record<string, string>): void {
  if (tags) for (const [k, v] of Object.entries(tags)) claritySetTag(k, v);
  sendClarityEvent(eventName);
  posthogCapture(eventName, tags);
}

export function claritySetTag(key: string, value: string | string[]): void {
  if (typeof window === "undefined" || !initializedProjectId) return;
  try {
    Clarity.setTag(key, value);
  } catch {
    /* noop */
  }
}

export function clarityUpgrade(reason: string): void {
  if (typeof window === "undefined" || !initializedProjectId) return;
  try {
    Clarity.upgrade(reason);
  } catch {
    /* noop */
  }
}
