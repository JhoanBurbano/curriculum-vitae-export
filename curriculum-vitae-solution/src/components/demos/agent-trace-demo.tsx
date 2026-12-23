"use client";

import { useEffect, useRef, useState } from "react";
import { DemoFrame, demoPrimary, demoSecondary, useDemoTracking, type DemoLang } from "@/components/demos/demo-frame";

type Role = "orchestrator" | "product" | "design" | "architecture" | "code" | "qa";
type StepStatus = "ok" | "skipped" | "fail" | "retry";
type Step = { role: Role; status: StepStatus; summary: Record<DemoLang, string>; output?: Record<string, unknown> };
export type ScenarioId = "magic_link" | "double_charge" | "copy";

const ROLES: Role[] = ["product", "design", "architecture", "code", "qa"];

/**
 * Guion determinista por petición (sin LLM). Cada paso es lo que un rol
 * devolvería como salida estructurada; los roles saltados no corren.
 */
export const SCRIPTS: Record<ScenarioId, Step[]> = {
  magic_link: [
    {
      role: "orchestrator",
      status: "ok",
      summary: { es: "Clasifica: feature mediana con auth → todos los roles.", en: "Classifies: medium feature touching auth → every role." },
      output: { size: "M", risk: "auth", route: ["product", "design", "architecture", "code", "qa"] },
    },
    {
      role: "product",
      status: "ok",
      summary: { es: "Escribe la spec y los criterios de aceptación.", en: "Writes the spec and acceptance criteria." },
      output: { story: "login_without_password", acceptance: ["link expires in 15 min", "single use", "rate limited"] },
    },
    {
      role: "design",
      status: "ok",
      summary: { es: "Define pantallas y estados: enviado, expirado, error.", en: "Defines screens and states: sent, expired, error." },
      output: { screens: ["email_input", "check_inbox", "link_expired"], states: 3 },
    },
    {
      role: "architecture",
      status: "ok",
      summary: { es: "Decide token firmado de un solo uso y dónde vive.", en: "Decides on a signed single-use token and where it lives." },
      output: { token: "signed, single_use", storage: "hashed in db", ttl_min: 15, adr: "ADR-012" },
    },
    {
      role: "code",
      status: "ok",
      summary: { es: "Implementa endpoint, correo y pantallas en una rama.", en: "Implements endpoint, email and screens on a branch." },
      output: { branch: "feat/magic-link", files_changed: 9, tests_added: 6 },
    },
    {
      role: "qa",
      status: "ok",
      summary: { es: "Corre los criterios: expiración, reuso y límite.", en: "Runs the criteria: expiry, reuse and rate limit." },
      output: { passed: 6, failed: 0, checks: ["expired_link", "reused_link", "rate_limit"] },
    },
  ],
  double_charge: [
    {
      role: "orchestrator",
      status: "ok",
      summary: { es: "Clasifica: bug de pagos, sin cambio de UI → salta diseño.", en: "Classifies: payments bug, no UI change → skips design." },
      output: { size: "S", risk: "payments", route: ["product", "architecture", "code", "qa"] },
    },
    {
      role: "product",
      status: "ok",
      summary: { es: "Acota el bug: doble tap crea dos cobros.", en: "Scopes the bug: a double tap creates two charges." },
      output: { bug: "duplicate_charge_on_double_tap", acceptance: ["one charge per checkout", "retry returns same order"] },
    },
    {
      role: "design",
      status: "skipped",
      summary: { es: "Saltado: la petición no toca pantallas.", en: "Skipped: the request does not touch any screen." },
    },
    {
      role: "architecture",
      status: "ok",
      summary: { es: "Propone clave de idempotencia y dedupe de webhooks.", en: "Proposes an idempotency key and webhook dedupe." },
      output: { fix: "idempotency_key per checkout", webhooks: "dedupe by event_id" },
    },
    {
      role: "code",
      status: "ok",
      summary: { es: "Implementa la clave en el cliente y el servidor.", en: "Implements the key on client and server." },
      output: { branch: "fix/double-charge", files_changed: 4, tests_added: 3 },
    },
    {
      role: "qa",
      status: "fail",
      summary: { es: "Falla: un webhook duplicado aún despacha dos veces.", en: "Fails: a duplicated webhook still ships twice." },
      output: { passed: 2, failed: 1, failing: "duplicate_webhook_ships_twice", attempt: "1/2" },
    },
    {
      role: "code",
      status: "retry",
      summary: { es: "Reintento acotado (1 de máx. 2): dedupe por id de evento.", en: "Bounded retry (1 of max 2): dedupe by event id." },
      output: { retry: "1/2", change: "store processed event_id", files_changed: 1 },
    },
    {
      role: "qa",
      status: "ok",
      summary: { es: "Pasa en el reintento: un cobro, un despacho.", en: "Passes on retry: one charge, one shipment." },
      output: { passed: 3, failed: 0, attempt: "2/2" },
    },
  ],
  copy: [
    {
      role: "orchestrator",
      status: "ok",
      summary: { es: "Clasifica: cambio de texto → solo código y QA.", en: "Classifies: copy change → code and QA only." },
      output: { size: "XS", risk: "none", route: ["code", "qa"] },
    },
    { role: "product", status: "skipped", summary: { es: "Saltado: no hay decisión de producto.", en: "Skipped: no product decision." } },
    { role: "design", status: "skipped", summary: { es: "Saltado: el layout no cambia.", en: "Skipped: the layout does not change." } },
    { role: "architecture", status: "skipped", summary: { es: "Saltado: nada estructural.", en: "Skipped: nothing structural." } },
    {
      role: "code",
      status: "ok",
      summary: { es: "Cambia el texto en ES y EN.", en: "Changes the copy in ES and EN." },
      output: { branch: "chore/copy-cta", files_changed: 2 },
    },
    {
      role: "qa",
      status: "ok",
      summary: { es: "Verifica que ambos idiomas tengan la clave.", en: "Checks both languages have the key." },
      output: { passed: 1, failed: 0, checks: ["i18n_keys_match"] },
    },
  ],
};

/** Roles de especialista que sí corrieron en un guion. */
export function rolesRun(id: ScenarioId) {
  return new Set(SCRIPTS[id].filter((s) => s.role !== "orchestrator" && s.status !== "skipped").map((s) => s.role)).size;
}

const T = {
  es: {
    title: "De la spec al PR · traza de agentes",
    note: "Guion determinista en tu navegador: no hay un LLM corriendo. Ilustra cómo se orquestan los roles, no mide un proyecto real.",
    pick: "Elige una petición",
    scenarios: {
      magic_link: "Añadir login con magic link",
      double_charge: "Arreglar un doble cobro",
      copy: "Cambiar un texto",
    } as Record<ScenarioId, string>,
    next: "Siguiente paso",
    play: "Reproducir",
    pause: "Pausar",
    restart: "Reiniciar",
    roles: {
      orchestrator: "Orquestador",
      product: "Producto",
      design: "Diseño",
      architecture: "Arquitectura",
      code: "Código",
      qa: "QA",
    } as Record<Role, string>,
    status: { ok: "ok", skipped: "saltado", fail: "falla", retry: "reintento" } as Record<StepStatus, string>,
    showJson: "Ver salida JSON",
    hideJson: "Ocultar JSON",
    idle: "Toca «Siguiente paso» o «Reproducir» para ver la traza.",
    ran: (n: number) => `Roles ejecutados: ${n} de ${ROLES.length}. Una petición pequeña no paga el coste de todos.`,
    gate: "Gate humano: nada llega a producción sin tu aprobación.",
    approve: "Aprobar a producción",
    reject: "Rechazar con comentario",
    approved: "Aprobado. El PR se fusiona y sale a producción (simulado).",
    rejected: "Rechazado. El comentario vuelve al orquestador, que replanifica desde el rol que corresponda.",
    comment: "Comentario",
    commentDefault: "Falta el caso de enlace abierto en otro dispositivo.",
  },
  en: {
    title: "From spec to PR · agent trace",
    note: "A deterministic script in your browser: no LLM is running. It illustrates how roles are orchestrated, not a real project's numbers.",
    pick: "Pick a request",
    scenarios: {
      magic_link: "Add magic-link login",
      double_charge: "Fix a double charge",
      copy: "Change a piece of copy",
    } as Record<ScenarioId, string>,
    next: "Next step",
    play: "Play",
    pause: "Pause",
    restart: "Restart",
    roles: {
      orchestrator: "Orchestrator",
      product: "Product",
      design: "Design",
      architecture: "Architecture",
      code: "Code",
      qa: "QA",
    } as Record<Role, string>,
    status: { ok: "ok", skipped: "skipped", fail: "fail", retry: "retry" } as Record<StepStatus, string>,
    showJson: "Show JSON output",
    hideJson: "Hide JSON",
    idle: "Tap “Next step” or “Play” to see the trace.",
    ran: (n: number) => `Roles run: ${n} of ${ROLES.length}. A small request does not pay for all of them.`,
    gate: "Human gate: nothing reaches production without your approval.",
    approve: "Approve to production",
    reject: "Reject with comment",
    approved: "Approved. The PR is merged and shipped to production (simulated).",
    rejected: "Rejected. The comment goes back to the orchestrator, which replans from the right role.",
    comment: "Comment",
    commentDefault: "Missing the case of opening the link on another device.",
  },
};

const STATUS_CLASS: Record<StepStatus, string> = {
  ok: "bg-[var(--accent)] text-[var(--accent-fg)]",
  skipped: "border border-[var(--border)] text-[var(--muted)]",
  fail: "border border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-ink)]",
  retry: "border border-[var(--warning-border)] bg-[var(--warning-bg)] text-[var(--warning-ink)]",
};

const touch = "min-h-10";

export function AgentTraceDemo({ lang = "es" }: { lang?: DemoLang }) {
  const t = T[lang];
  const { start, track } = useDemoTracking("agent_trace");
  const [scenario, setScenario] = useState<ScenarioId>("magic_link");
  const [shown, setShown] = useState(0);
  const [playRequested, setPlaying] = useState(false);
  const [open, setOpen] = useState<Record<number, boolean>>({});
  const [gate, setGate] = useState<"approved" | "rejected" | null>(null);
  const [comment, setComment] = useState(t.commentDefault);
  const retryTracked = useRef(false);

  const steps = SCRIPTS[scenario];
  const done = shown >= steps.length;
  const playing = playRequested && !done;

  // El hito de reintento se dispara cuando el paso aparece, venga de "Siguiente" o de "Reproducir".
  useEffect(() => {
    if (retryTracked.current) return;
    if (steps.slice(0, shown).some((s) => s.status === "retry")) {
      retryTracked.current = true;
      track("retry_shown");
    }
  }, [shown, steps, track]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => setShown((n) => n + 1), 900);
    return () => window.clearTimeout(id);
  }, [playing, shown]);

  function choose(id: ScenarioId) {
    track(`scenario_${id}`);
    setScenario(id);
    restart();
  }

  function restart() {
    setShown(0);
    setPlaying(false);
    setOpen({});
    setGate(null);
    retryTracked.current = false;
  }

  function toggle(i: number) {
    if (!open[i]) track("output_expanded");
    setOpen((o) => ({ ...o, [i]: !o[i] }));
  }

  return (
    <DemoFrame title={t.title} note={t.note}>
      <p className="text-xs font-semibold text-[var(--muted)]">{t.pick}</p>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={t.pick}>
        {(Object.keys(SCRIPTS) as ScenarioId[]).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={scenario === id}
            onClick={() => choose(id)}
            className={`min-h-10 rounded-full border px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)] ${
              scenario === id
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                : "border-[var(--border)] hover:border-[var(--accent)]"
            }`}
          >
            {t.scenarios[id]}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className={`${demoPrimary} ${touch}`}
          disabled={done}
          onClick={() => {
            start();
            setPlaying(false);
            setShown((n) => Math.min(steps.length, n + 1));
          }}
        >
          {t.next}
        </button>
        <button
          type="button"
          className={`${demoSecondary} ${touch}`}
          disabled={done}
          onClick={() => {
            start();
            setPlaying((p) => !p);
          }}
        >
          {playing ? t.pause : t.play}
        </button>
        <button type="button" className={`${demoSecondary} ${touch}`} disabled={shown === 0} onClick={restart}>
          {t.restart}
        </button>
      </div>

      {/* Roles: cuáles corren y cuáles se saltan en esta petición */}
      <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={t.ran(rolesRun(scenario))}>
        {ROLES.map((r) => {
          const skipped = steps.some((s) => s.role === r && s.status === "skipped");
          return (
            <li
              key={r}
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                skipped ? "border border-dashed border-[var(--border)] text-[var(--muted)] line-through" : "border border-[var(--accent)]"
              }`}
            >
              {t.roles[r]}
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-xs text-[var(--muted)]">{t.ran(rolesRun(scenario))}</p>

      <ol className="mt-4 space-y-2" aria-live="polite">
        {shown === 0 && <li className="rounded-xl bg-[var(--bg)] p-3 text-xs text-[var(--muted)]">{t.idle}</li>}
        {steps.slice(0, shown).map((s, i) => (
          <li
            key={`${scenario}-${i}`}
            className={`rounded-xl border p-3 text-xs ${s.status === "skipped" ? "border-dashed border-[var(--border)] opacity-70" : "border-[var(--border)] bg-[var(--surface)]"}`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[var(--muted)]">{String(i + 1).padStart(2, "0")}</span>
              <span className="font-semibold">{t.roles[s.role]}</span>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${STATUS_CLASS[s.status]}`}>
                {t.status[s.status]}
              </span>
            </div>
            <p className="mt-1 text-[var(--muted)]">{s.summary[lang]}</p>
            {s.output && (
              <>
                <button
                  type="button"
                  aria-expanded={!!open[i]}
                  onClick={() => toggle(i)}
                  className="mt-1 min-h-10 font-semibold text-[var(--accent-ink)] underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
                >
                  {open[i] ? t.hideJson : t.showJson}
                </button>
                {open[i] && (
                  <pre className="overflow-x-auto rounded-lg bg-[var(--bg)] p-2 font-mono text-[11px] leading-relaxed">
                    {JSON.stringify({ role: s.role, status: s.status, ...s.output }, null, 2)}
                  </pre>
                )}
              </>
            )}
          </li>
        ))}
      </ol>

      {done && (
        <section className="mt-4 rounded-xl border border-[var(--accent)] p-4" aria-label={t.gate}>
          <p className="text-sm font-semibold">{t.gate}</p>
          {gate === null && (
            <>
              <label className="mt-3 block text-xs text-[var(--muted)]">
                {t.comment}
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={2}
                  className="mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-2 text-sm text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
                />
              </label>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  className={`${demoPrimary} ${touch}`}
                  onClick={() => {
                    track("gate_approved");
                    setGate("approved");
                  }}
                >
                  {t.approve}
                </button>
                <button
                  type="button"
                  className={`${demoSecondary} ${touch}`}
                  onClick={() => {
                    track("gate_rejected");
                    setGate("rejected");
                  }}
                >
                  {t.reject}
                </button>
              </div>
            </>
          )}
          {gate === "approved" && <p role="status" className="mt-2 text-xs font-semibold text-[var(--accent-ink)]">✓ {t.approved}</p>}
          {gate === "rejected" && (
            <div role="status" className="mt-2 text-xs">
              <p className="font-semibold text-[var(--warning-ink)]">↺ {t.rejected}</p>
              {comment.trim() && <p className="mt-1 italic text-[var(--muted)]">“{comment.trim()}”</p>}
            </div>
          )}
        </section>
      )}
    </DemoFrame>
  );
}
