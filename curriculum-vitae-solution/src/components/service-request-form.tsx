"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { clarityEvent, claritySetTag, clarityUpgrade } from "@/lib/analytics/clarity";
import type { CvService } from "@/types/cv";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Message } from "@/components/ui/message";
import { Honeypot } from "@/components/ui/honeypot";

const initial = { name: "", email: "", company: "", budget: "", timeline: "", message: "" };

/** Rangos de presupuesto. Calificar aquí evita una ronda de correos por cada lead. */
const BUDGETS = ["Menos de USD 3k", "USD 3k – 8k", "USD 8k – 20k", "Más de USD 20k", "Todavía no lo sé"];
const TIMELINES = ["Lo antes posible", "Este mes", "Próximo trimestre", "Solo explorando"];

const messagePlaceholder = `Ej.: Objetivo del proyecto, fecha deseada, presupuesto orientativo, enlaces (Figma, web actual), integraciones necesarias (CRM, pagos, analytics)…`;

/** Compone un mailto con la solicitud ya redactada: la red de seguridad del funnel. */
function buildMailto(d: {
  name: string; email: string; company: string; budget: string; timeline: string; message: string; serviceLabel: string; contactEmail: string;
}): string {
  const body = [
    `Servicio: ${d.serviceLabel}`,
    `Nombre: ${d.name}`,
    `Email: ${d.email}`,
    d.company ? `Empresa: ${d.company}` : "",
    d.budget ? `Presupuesto: ${d.budget}` : "",
    d.timeline ? `Plazo: ${d.timeline}` : "",
    "",
    d.message,
  ].filter(Boolean).join("\n");
  return `mailto:${d.contactEmail}?subject=${encodeURIComponent(`Solicitud: ${d.serviceLabel}`)}&body=${encodeURIComponent(body)}`;
}

export function ServiceRequestForm({ services, contactEmail }: { services: CvService[]; contactEmail: string }) {
  const searchParams = useSearchParams();
  const defaultService = searchParams.get("service") ?? "";
  const [serviceId, setServiceId] = useState(defaultService && services.some((s) => s.id === defaultService) ? defaultService : services[0]?.id ?? "");
  const [form, setForm] = useState(initial);
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">("idle");
  const [errMsg, setErrMsg] = useState("");
  const [fallbackHref, setFallbackHref] = useState("");
  const [trap, setTrap] = useState("");
  const startedAt = useRef(0);
  const interacted = useRef(false);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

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
    clarityEvent("service_request_submitted");
    claritySetTag("service_request_service_id", serviceId);
    if (form.budget) claritySetTag("service_request_budget", form.budget);
    if (form.timeline) claritySetTag("service_request_timeline", form.timeline);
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
          website: trap,
          startedAt: startedAt.current,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; code?: string };
      if (!res.ok) {
        setStatus("err");
        setErrMsg(
          data.code === "unconfigured"
            ? "El envío automático no está disponible ahora mismo."
            : data.error ?? "No se pudo enviar. Intenta de nuevo.",
        );
        // Nunca dejar caer la solicitud: se ofrece el mismo contenido por correo.
        setFallbackHref(buildMailto({ ...form, serviceLabel: selected?.title ?? serviceId, contactEmail }));
        clarityEvent("service_request_error");
        claritySetTag("service_request_last_error", String(res.status));
        clarityUpgrade("service_request_http_error");
        return;
      }
      setStatus("ok");
      setForm(initial);
      clarityEvent("service_request_success");
      // Nombre canónico del plan (§41): el embudo se mide con este.
      clarityEvent("contact_submitted");
      claritySetTag("last_service_id", serviceId);
    } catch {
      setStatus("err");
      setErrMsg("Error de red.");
      setFallbackHref(buildMailto({ ...form, serviceLabel: selected?.title ?? serviceId, contactEmail }));
      clarityEvent("service_request_error");
      clarityUpgrade("service_request_network_error");
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      onFocusCapture={markStarted}
      className="relative rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-form sm:p-9 lg:p-10"
    >
      <div className="border-b border-[var(--border)] pb-6">
        <h2 className="font-[family-name:var(--font-display)] text-xl font-bold sm:text-2xl">Tu solicitud</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">Campos mínimos para responderte con una propuesta o preguntas concretas.</p>
      </div>

      <Honeypot value={trap} onChange={setTrap} />

      <div className="mt-8 space-y-6">
        <fieldset>
          <Eyebrow as="legend" tracking="field">Tipo de trabajo</Eyebrow>
          <label htmlFor="service" className="sr-only">
            Servicio o pack
          </label>
          <select
            id="service"
            name="service"
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
            className="mt-3 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm font-medium outline-none ring-[var(--accent)] focus:ring-2"
          >
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
          {selected && <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">{selected.description}</p>}
        </fieldset>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className="text-sm font-semibold text-[var(--fg)]">
              Nombre completo
            </label>
            <input
              id="name"
              name="name"
              required
              autoComplete="name"
              data-clarity-mask="true"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none ring-[var(--accent)] focus:ring-2"
            />
          </div>
          <div>
            <label htmlFor="email" className="text-sm font-semibold text-[var(--fg)]">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              data-clarity-mask="true"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none ring-[var(--accent)] focus:ring-2"
            />
          </div>
        </div>

        <div>
          <label htmlFor="company" className="text-sm font-semibold text-[var(--fg)]">
            Empresa / proyecto <span className="font-normal text-[var(--muted)]">(opcional)</span>
          </label>
          <input
            id="company"
            name="company"
            autoComplete="organization"
            data-clarity-mask="true"
            value={form.company}
            onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
            className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none ring-[var(--accent)] focus:ring-2"
          />
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="budget" className="text-sm font-semibold text-[var(--fg)]">
              Presupuesto aproximado
            </label>
            <select
              id="budget"
              name="budget"
              value={form.budget}
              onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}
              className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none ring-[var(--accent)] focus:ring-2"
            >
              <option value="">Prefiero no decirlo</option>
              {BUDGETS.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="timeline" className="text-sm font-semibold text-[var(--fg)]">
              ¿Para cuándo?
            </label>
            <select
              id="timeline"
              name="timeline"
              value={form.timeline}
              onChange={(e) => setForm((f) => ({ ...f, timeline: e.target.value }))}
              className="mt-2 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none ring-[var(--accent)] focus:ring-2"
            >
              <option value="">Sin fecha definida</option>
              {TIMELINES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="message" className="text-sm font-semibold text-[var(--fg)]">
            Mensaje
          </label>
          <textarea
            id="message"
            name="message"
            required
            rows={6}
            data-clarity-mask="true"
            placeholder={messagePlaceholder}
            value={form.message}
            onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
            className="mt-2 w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm leading-relaxed outline-none ring-[var(--accent)] placeholder:text-[var(--muted)]/70 focus:ring-2"
          />
        </div>

        {status === "ok" && (
          <Message>Listo, recibí tu solicitud. Te envié una confirmación a tu correo (si no la ves en unos minutos, revisa spam) y te respondo personalmente con una propuesta o preguntas concretas.</Message>
        )}
        {status === "err" && (
          <Message tone="error">
            {errMsg}{" "}
            {fallbackHref && (
              <>
                Tu solicitud no se perdió:{" "}
                <a href={fallbackHref} className="font-semibold underline underline-offset-4" onClick={() => clarityEvent("service_request_mailto_fallback")}>
                  envíala por correo con un clic
                </a>
                . Se abre con todo el contenido ya redactado.
              </>
            )}
          </Message>
        )}

        <div className="flex flex-col gap-3 border-t border-[var(--border)] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-[var(--muted)]">Al enviar aceptas ser contactado/a en relación con esta solicitud.</p>
          <button
            type="submit"
            disabled={status === "loading"}
            className="inline-flex min-w-[200px] items-center justify-center rounded-full bg-[var(--accent)] px-8 py-3.5 text-sm font-bold text-[var(--accent-fg)] transition hover:brightness-110 disabled:opacity-60 sm:ml-auto"
          >
            {status === "loading" ? "Enviando…" : "Enviar solicitud"}
          </button>
        </div>
      </div>
    </form>
  );
}
