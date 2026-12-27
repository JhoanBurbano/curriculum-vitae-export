import posthog from "posthog-js";
import { isInternal } from "@/lib/analytics/internal";

/**
 * PostHog en modo sin cookies: mide los eventos de todas las visitas, también
 * las de quien rechaza o ignora el aviso de cookies.
 *
 * Clarity solo se carga con consentimiento, así que las conversiones (lead,
 * agendar, CV) de quien no acepta no se veían en ningún lado, y Vercel Web
 * Analytics solo cuenta visitas en el plan Hobby. `cookieless_mode: "always"`
 * no guarda nada en el navegador (ni cookies ni localStorage): la identidad es
 * un hash diario que calcula PostHog en su servidor. Sin grabaciones, sin
 * autocapture y sin perfiles de persona: solo los eventos que el sitio envía.
 *
 * Sin `NEXT_PUBLIC_POSTHOG_KEY` no se carga nada. El proyecto de PostHog tiene
 * que tener activado el modo sin cookies en sus ajustes, o descarta los eventos.
 */
const key = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim();
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim() || "https://us.i.posthog.com";

let started = false;

function isLocalHost(hostname: string): boolean {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]" || hostname.endsWith(".localhost");
}

export function initPostHog(): void {
  if (started || !key || typeof window === "undefined") return;
  if (isLocalHost(window.location.hostname) || isInternal()) return;
  posthog.init(key, {
    api_host: host,
    ui_host: host.includes("eu.") ? "https://eu.posthog.com" : "https://us.posthog.com",
    cookieless_mode: "always",
    person_profiles: "never",
    capture_pageview: "history_change",
    capture_pageleave: false,
    autocapture: false,
    capture_heatmaps: false,
    capture_dead_clicks: false,
    capture_exceptions: false,
    disable_session_recording: true,
    disable_surveys: true,
    advanced_disable_flags: true,
  });
  started = true;
}

export function posthogCapture(eventName: string, props?: Record<string, string>): void {
  if (!started) return;
  try {
    posthog.capture(eventName, props);
  } catch {
    /* noop */
  }
}
