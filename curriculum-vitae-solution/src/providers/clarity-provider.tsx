"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  CONSENT_REOPEN_EVENT,
  clarityEvent,
  trackEvent,
  claritySetTag,
  initClarityIfNeeded,
  readConsent,
  writeConsent,
  type Consent,
} from "@/lib/analytics/clarity";
import { ConsentBanner } from "@/components/consent-banner";
import { useLocale, useUnlocalizedPathname } from "@/providers/locale-provider";

const projectId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID;
const CONSENT_CHANGED_EVENT = "jsb:consent-changed";

/** El consentimiento vive en localStorage; cambia en esta pestaña o en otra. */
function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CONSENT_CHANGED_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CONSENT_CHANGED_EVENT, onChange);
  };
}

/**
 * Carga Clarity solo con consentimiento y etiqueta la ruta actual.
 *
 * Sin `NEXT_PUBLIC_CLARITY_PROJECT_ID` no hay nada que consentir: no se muestra
 * banner. `undefined` = render de servidor, sin acceso a localStorage: no se
 * pinta el banner para no hacerlo parpadear al hidratar.
 */
export function ClarityProvider({ children }: { children: React.ReactNode }) {
  // Ruta sin prefijo de idioma: /services y /en/services son la misma pantalla;
  // el idioma va en su propia etiqueta.
  const pathname = useUnlocalizedPathname();
  const locale = useLocale();
  const stored = useSyncExternalStore(subscribe, readConsent, () => undefined);
  const [reopened, setReopened] = useState(false);
  const consent = reopened ? null : stored;

  useEffect(() => {
    const reopen = () => setReopened(true);
    window.addEventListener(CONSENT_REOPEN_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_REOPEN_EVENT, reopen);
  }, []);

  useEffect(() => {
    if (consent === "granted") initClarityIfNeeded(projectId);
  }, [consent]);

  useEffect(() => {
    if (!pathname || consent !== "granted") return;
    claritySetTag("route", pathname);
    claritySetTag("screen", pathname === "/" ? "home" : pathname.replace(/^\//, "").replace(/\//g, "_") || "home");
    claritySetTag("lang", locale);
  }, [pathname, consent, locale]);

  function choose(value: Consent) {
    writeConsent(value);
    // Proporción de visitas que aceptan: sirve para escalar lo que ve Clarity
    // frente al total. Clarity solo ve el «sí»; PostHog (sin cookies) ve
    // también el «no», con `consent_decided`.
    if (value === "granted") {
      initClarityIfNeeded(projectId);
      clarityEvent("consent_granted");
    }
    trackEvent("consent_decided", { consent_choice: value });
    setReopened(false);
    window.dispatchEvent(new Event(CONSENT_CHANGED_EVENT));
  }

  return (
    <>
      {children}
      {projectId && consent === null && <ConsentBanner onChoose={choose} />}
    </>
  );
}
