"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { clarityEvent, claritySetTag, clarityUpgrade, trackEvent } from "@/lib/analytics/clarity";
import { bookingHref } from "@/lib/booking";
import { localizePath } from "@/lib/i18n";
import type { CvService } from "@/types/cv";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Message } from "@/components/ui/message";
import { Honeypot } from "@/components/ui/honeypot";
import type { Dictionary } from "@/lib/i18n";
import { useDictionary, useLocale } from "@/providers/locale-provider";
import { playSound } from "@/lib/sound";

const initial = { name: "", email: "", company: "", budget: "", timeline: "", message: "", source: "" };

export const NOT_SURE_ID = "not-sure";

/*
 * Los textos (fuentes de atribución, rangos de presupuesto, plazos, errores por
 * campo) viven en el diccionario (`form.*`). Las fuentes son atribución declarada:
 * funcionan aunque el visitante rechace Clarity; los rangos de presupuesto
 * califican el lead sin gastar una ronda de correos.
 */

type FieldErrors = Partial<Record<"name" | "email" | "message", string>>;

/** Compone un mailto con la solicitud ya redactada: la red de seguridad del funnel. */
function buildMailto(d: {
  name: string; email: string; company: string; budget: string; timeline: string; message: string; serviceLabel: string; contactEmail: string;
}, m: Dictionary["form"]["mailto"]): string {
  const body = [
    `${m.service}: ${d.serviceLabel}`,
    `${m.name}: ${d.name}`,
    `${m.email}: ${d.email}`,
    d.company ? `${m.company}: ${d.company}` : "",
    d.budget ? `${m.budget}: ${d.budget}` : "",
    d.timeline ? `${m.timeline}: ${d.timeline}` : "",
    "",
    d.message,
  ].filter(Boolean).join("\n");
  return `mailto:${d.contactEmail}?subject=${encodeURIComponent(`${m.subject}: ${d.serviceLabel}`)}&body=${encodeURIComponent(body)}`;
}

export function ServiceRequestForm({
  services,
  contactEmail,
  defaultService = "",
  leadRef = "",
  packIds = [],
  bookingUrl,
}: {
  services: CvService[];
  contactEmail: string;
  /** `?service=` leído en el servidor: el formulario llega completo en el HTML. */
  defaultService?: string;
  /** `?ref=`: superficie que trajo al lead (caso, demo, post…). */
  leadRef?: string;
  packIds?: string[];
  bookingUrl?: string;
}) {
  const locale = useLocale();
  const t = useDictionary().form;
  const [serviceId, setServiceId] = useState(
    defaultService && services.some((s) => s.id === defaultService) ? defaultService : NOT_SURE_ID,
  );
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const successRef = useRef<HTMLDivElement>(null);
  const coreServices = services.filter((s) => !packIds.includes(s.id));
  const packServices = services.filter((s) => packIds.includes(s.id));
  const [form, setForm] = useState(initial);
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">("idle");
  const [errMsg, setErrMsg] = useState("");
  const [fallbackHref, setFallbackHref] = useState("");
  const [trap, setTrap] = useState("");
  const startedAt = useRef(0);
  const interacted = useRef(false);
  useEffect(() => {
    startedAt.current = Date.now();
    if (leadRef) claritySetTag("lead_source", leadRef);
  }, [leadRef]);

  useEffect(() => {
    if (status === "ok") successRef.current?.focus();
  }, [status]);

  /**
   * Primer contacto con cualquier campo: abre el embudo
   * vista de /request-service → started → submitted → success | error.
   * Sin este paso no se distingue "no le interesó" de "empezó y se rindió".
   */
  function markStarted() {
    if (interacted.current) return;
    interacted.current = true;
    clarityEvent("service_request_started");
  }

  const selected = useMemo(() => services.find((s) => s.id === serviceId), [services, serviceId]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrMsg("");
    setFieldErrors({});
    clarityEvent("service_request_submitted");
    claritySetTag("service_request_service_id", serviceId);
    if (form.budget) claritySetTag("service_request_budget", form.budget);
    if (form.timeline) claritySetTag("service_request_timeline", form.timeline);
    if (form.source) claritySetTag("service_request_source", form.source);
    try {
      const res = await fetch("/api/service-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId,
          name: form.name.trim(),
          email: form.email.trim(),
          company: form.company.trim(),
          budget: form.budget,
          timeline: form.timeline,
          message: form.message.trim(),
          source: form.source || undefined,
          ref: leadRef || undefined,
          lang: locale,
          website: trap,
          startedAt: startedAt.current,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        code?: string;
        details?: { fieldErrors?: Record<string, string[]> };
      };
      // 422 = datos a corregir, no un fallo de entrega: errores por campo y sin mailto.
      if (res.status === 422 && data.details?.fieldErrors) {
        const errs: FieldErrors = {};
        for (const k of Object.keys(data.details.fieldErrors) as (keyof FieldErrors)[]) {
          if (k in t.fieldErrors) errs[k] = t.fieldErrors[k];
        }
        setFieldErrors(errs);
        setStatus("idle");
        const first = Object.keys(errs)[0];
        if (first) document.getElementById(first)?.focus();
        playSound("error");
        clarityEvent("service_request_invalid");
        return;
      }
      if (!res.ok) {
        setStatus("err");
        setErrMsg(
          data.code === "unconfigured"
            ? t.unconfigured
            : // La API responde en español; en inglés se muestra el texto genérico.
              (locale === "es" ? data.error : undefined) ?? t.sendFailed,
        );
        // Nunca dejar caer la solicitud: se ofrece el mismo contenido por correo.
        setFallbackHref(buildMailto({ ...form, serviceLabel: selected?.title ?? serviceId, contactEmail }, t.mailto));
        playSound("error");
        clarityEvent("service_request_error");
        claritySetTag("service_request_last_error", String(res.status));
        clarityUpgrade("service_request_http_error");
        return;
      }
      setStatus("ok");
      setForm(initial);
      playSound("success");
      clarityEvent("service_request_success");
      // Nombre canónico del plan (§41): el embudo se mide con este.
      clarityEvent("contact_submitted");
      claritySetTag("last_service_id", serviceId);
    } catch {
      setStatus("err");
      setErrMsg(t.networkError);
      setFallbackHref(buildMailto({ ...form, serviceLabel: selected?.title ?? serviceId, contactEmail }, t.mailto));
      playSound("error");
      clarityEvent("service_request_error");
      clarityUpgrade("service_request_network_error");
    }
  }

  if (status === "ok") {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="rounded-3xl border border-[var(--accent)] bg-[var(--surface)] p-6 shadow-form outline-none sm:p-9 lg:p-10"
      >
        <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold">{t.successTitle}</h2>
        <p className="mt-3 leading-relaxed text-[var(--muted)]">
          {t.successBody}
        </p>
        {bookingUrl && (
          <>
            <p className="mt-6 text-sm font-semibold">{t.successTalk}</p>
            <a
              href={bookingHref(bookingUrl, "success")}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                clarityEvent("success_booking_clicked");
                trackEvent("booking_clicked", { booking_surface: "success" });
              }}
              className="mt-3 inline-flex rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-bold text-[var(--accent-fg)] hover:brightness-110"
            >
              {t.successBooking}
            </a>
          </>
        )}
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      onFocusCapture={markStarted}
      onInvalidCapture={(e) => {
        const name = (e.target as HTMLInputElement).name;
        playSound("error");
        clarityEvent("service_request_invalid");
        if (name) claritySetTag("invalid_field", name);
      }}
      className="relative rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-form sm:p-9 lg:p-10"
    >
      <div className="border-b border-[var(--border)] pb-6">
        <h2 className="font-[family-name:var(--font-display)] text-xl font-bold sm:text-2xl">{t.title}</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">{t.subtitle}</p>
      </div>

      <Honeypot value={trap} onChange={setTrap} />

      <div className="mt-8 space-y-6">
        <fieldset>
          <Eyebrow as="legend" tracking="field">{t.workType}</Eyebrow>
          <label htmlFor="service" className="sr-only">
            {t.serviceLabel}
          </label>
          <select
            id="service"
            name="service"
            value={serviceId}
            onChange={(e) => {
              clarityEvent("service_request_service_changed");
              setServiceId(e.target.value);
            }}
            className="mt-3 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm font-medium outline-none ring-[var(--accent-ink)] focus:ring-2"
          >
            <option value={NOT_SURE_ID}>{t.notSure}</option>
            <optgroup label={t.servicesGroup}>
              {coreServices.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </optgroup>
            {packServices.length > 0 && (
              <optgroup label={t.packsGroup}>
                {packServices.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </optgroup>
            )}
          </select>
          {selected && <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{selected.description}</p>}
        </fieldset>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="text-sm font-semibold text-[var(--fg)]">
              {t.name}
            </label>
            <input
              id="name"
              name="name"
              required
              minLength={2}
              aria-invalid={fieldErrors.name ? true : undefined}
              aria-describedby={fieldErrors.name ? "name-error" : undefined}
              autoComplete="name"
              data-clarity-mask="true"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none ring-[var(--accent-ink)] focus:ring-2"
            />
            {fieldErrors.name && (
              <p id="name-error" className="mt-1.5 text-xs text-[var(--danger-ink)]">
                {fieldErrors.name}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="email" className="text-sm font-semibold text-[var(--fg)]">
              {t.email}
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              aria-invalid={fieldErrors.email ? true : undefined}
              aria-describedby={fieldErrors.email ? "email-error" : undefined}
              autoComplete="email"
              data-clarity-mask="true"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none ring-[var(--accent-ink)] focus:ring-2"
            />
            {fieldErrors.email && (
              <p id="email-error" className="mt-1.5 text-xs text-[var(--danger-ink)]">
                {fieldErrors.email}
              </p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="company" className="text-sm font-semibold text-[var(--fg)]">
            {t.company} <span className="font-normal text-[var(--muted)]">{t.optional}</span>
          </label>
          <input
            id="company"
            name="company"
            autoComplete="organization"
            data-clarity-mask="true"
            value={form.company}
            onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
            className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none ring-[var(--accent-ink)] focus:ring-2"
          />
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="budget" className="text-sm font-semibold text-[var(--fg)]">
              {t.budget}
            </label>
            <select
              id="budget"
              name="budget"
              value={form.budget}
              onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}
              className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none ring-[var(--accent-ink)] focus:ring-2"
            >
              <option value="">{t.select}</option>
              {t.budgets.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="timeline" className="text-sm font-semibold text-[var(--fg)]">
              {t.timeline}
            </label>
            <select
              id="timeline"
              name="timeline"
              value={form.timeline}
              onChange={(e) => setForm((f) => ({ ...f, timeline: e.target.value }))}
              className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none ring-[var(--accent-ink)] focus:ring-2"
            >
              <option value="">{t.noDate}</option>
              {t.timelines.map((tl) => (
                <option key={tl} value={tl}>{tl}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="message" className="text-sm font-semibold text-[var(--fg)]">
            {t.message}
          </label>
          <textarea
            id="message"
            name="message"
            required
            minLength={10}
            aria-invalid={fieldErrors.message ? true : undefined}
            aria-describedby={fieldErrors.message ? "message-error" : undefined}
            rows={6}
            data-clarity-mask="true"
            placeholder={t.messagePlaceholder}
            value={form.message}
            onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
            className="mt-2 w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm leading-relaxed outline-none ring-[var(--accent-ink)] placeholder:text-[var(--muted)]/70 focus:ring-2"
          />
          {fieldErrors.message && (
            <p id="message-error" className="mt-1.5 text-xs text-[var(--danger-ink)]">
              {fieldErrors.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="source" className="text-sm font-semibold text-[var(--fg)]">
            {t.source} <span className="font-normal text-[var(--muted)]">{t.optional}</span>
          </label>
          <select
            id="source"
            name="source"
            value={form.source}
            onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))}
            className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none ring-[var(--accent-ink)] focus:ring-2"
          >
            <option value="">{t.select}</option>
            {t.sources.map((o) => (
              <option key={o} value={o}>{o}</option>
            ))}
          </select>
        </div>

        {status === "err" && (
          <Message tone="error">
            {errMsg}{" "}
            {fallbackHref && (
              <>
                {t.fallbackLead}{" "}
                <a href={fallbackHref} className="font-semibold underline underline-offset-4" onClick={() => clarityEvent("service_request_mailto_fallback")}>
                  {t.fallbackLink}
                </a>
                {t.fallbackAfter}
              </>
            )}
          </Message>
        )}

        <div className="flex flex-col gap-3 border-t border-[var(--border)] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[var(--muted)]">
            {t.consent}{" "}
            <a
              href={localizePath(locale, "/privacy")}
              target="_blank"
              rel="noopener"
              className="font-semibold text-[var(--fg)] underline underline-offset-4 hover:text-[var(--accent-ink)]"
            >
              {t.privacyLink}
            </a>
          </p>
          <button
            type="submit"
            data-sound="none"
            disabled={status === "loading"}
            className="inline-flex min-w-[200px] items-center justify-center rounded-full bg-[var(--accent)] px-8 py-3.5 text-sm font-bold text-[var(--accent-fg)] transition hover:brightness-110 disabled:opacity-60 sm:ml-auto"
          >
            {status === "loading" ? t.sending : t.submit}
          </button>
        </div>
      </div>
    </form>
  );
}
