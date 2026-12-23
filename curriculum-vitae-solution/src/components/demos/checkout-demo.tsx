"use client";

import { useRef, useState } from "react";
import {
  DemoFrame,
  DemoSwitch,
  demoPrimary,
  demoSecondary,
  useDemoTracking,
  type DemoLang,
} from "@/components/demos/demo-frame";

/* ───────────────────────── Lógica pura (testeable) ───────────────────────── */

export type OrderStatus = "paid" | "pending";
export type PayOrder = { id: string; amount: number; status: OrderStatus; eventId: string | null; fulfilled: number };
export type PayState = {
  orders: PayOrder[];
  /** Cobros que la pasarela hizo a la tarjeta del cliente. */
  charges: number;
  /** Clave de idempotencia → id de la orden que creó. */
  keys: Record<string, string>;
  /** Ids de eventos de webhook ya procesados. */
  seenEvents: string[];
  seq: number;
};
export type PayRequest = {
  /** Clave de idempotencia; `null` = el cliente no manda ninguna. */
  key: string | null;
  amount: number;
  /** La pasarela cobra pero la respuesta se pierde (timeout). */
  timeout?: boolean;
};
export type PayResult = { state: PayState; order: PayOrder; replayed: boolean };

export const emptyPayState = (): PayState => ({ orders: [], charges: 0, keys: {}, seenEvents: [], seq: 0 });

/**
 * Procesa un "Pagar". Con clave ya vista devuelve la misma orden sin volver a
 * cobrar; sin clave, cada petición es una orden y un cobro nuevos.
 */
export function processPayment(state: PayState, req: PayRequest): PayResult {
  if (req.key && state.keys[req.key]) {
    const order = state.orders.find((o) => o.id === state.keys[req.key as string]);
    if (order) return { state, order, replayed: true };
  }
  const seq = state.seq + 1;
  const order: PayOrder = {
    id: `ord_${String(seq).padStart(3, "0")}`,
    amount: req.amount,
    status: req.timeout ? "pending" : "paid",
    eventId: null,
    fulfilled: req.timeout ? 0 : 1,
  };
  return {
    order,
    replayed: false,
    state: {
      ...state,
      seq,
      orders: [...state.orders, order],
      charges: state.charges + 1,
      keys: req.key ? { ...state.keys, [req.key]: order.id } : state.keys,
    },
  };
}

/**
 * Webhook de la pasarela ("pago confirmado"). Con `dedupe` ignora un id de
 * evento ya visto; sin él, cada entrega vuelve a despachar el pedido.
 */
export function applyWebhook(
  state: PayState,
  event: { eventId: string; orderId: string },
  dedupe: boolean,
): { state: PayState; duplicate: boolean } {
  const seen = state.seenEvents.includes(event.eventId);
  if (seen && dedupe) return { state, duplicate: true };
  return {
    duplicate: seen,
    state: {
      ...state,
      seenEvents: seen ? state.seenEvents : [...state.seenEvents, event.eventId],
      orders: state.orders.map((o) =>
        o.id === event.orderId ? { ...o, status: "paid", eventId: event.eventId, fulfilled: o.fulfilled + 1 } : o,
      ),
    },
  };
}

/* ───────────────────────────────── UI ───────────────────────────────── */

type Lane = "naive" | "safe";
type LogLine = { n: number; lane: Lane; text: string; key: string | null; tone: "ok" | "warn" | "bad" };

const T = {
  es: {
    title: "Checkout · doble tap, dos órdenes",
    note: "Simulación en tu navegador con datos ficticios: no hay pasarela real ni se cobra nada. Ilustra el patrón, no métricas de un cliente.",
    lanes: { naive: "Sin idempotencia", safe: "Con idempotencia" } as Record<Lane, string>,
    pay: "Pagar",
    doubleTap: "Simular doble tap",
    timeout: "Timeout de la pasarela",
    timeoutBanner:
      "Timeout activo: la pasarela cobra pero la respuesta no llega. La orden queda «pendiente de confirmar» hasta que entre el webhook.",
    reset: "Reiniciar",
    orders: "Órdenes",
    charges: "Cobros",
    shipped: "Despachos",
    empty: "Toca Pagar (o dos veces rápido).",
    status: { paid: "Pagada", pending: "Pendiente de confirmar" } as Record<OrderStatus, string>,
    webhook: "Entregar webhook",
    resend: "Webhook duplicado",
    log: "Log de peticiones",
    emptyLog: "Sin peticiones todavía.",
    noKey: "sin clave",
    created: (id: string) => `POST /pay → 201 ${id} (cobro nuevo)`,
    createdPending: (id: string) => `POST /pay → timeout · ${id} cobrado, respuesta perdida`,
    replayed: (id: string) => `POST /pay → 200 ${id} (misma orden, sin cobrar)`,
    hook: (e: string, id: string) => `webhook ${e} → ${id} pagada`,
    hookDup: (e: string) => `webhook ${e} repetido → ignorado`,
    hookDupBad: (e: string, id: string) => `webhook ${e} repetido → ${id} despachado otra vez`,
    verdictBad: "El cliente ve dos cobros.",
    verdictOk: "Un solo cobro: la segunda petición devolvió la misma orden.",
    cart: "Carrito",
    key: "Clave",
  },
  en: {
    title: "Checkout · double tap, two orders",
    note: "A simulation in your browser with fictional data: there is no real gateway and nothing is charged. It illustrates the pattern, not client metrics.",
    lanes: { naive: "Without idempotency", safe: "With idempotency" } as Record<Lane, string>,
    pay: "Pay",
    doubleTap: "Simulate double tap",
    timeout: "Gateway timeout",
    timeoutBanner:
      "Timeout on: the gateway charges but the response never arrives. The order stays “pending confirmation” until the webhook comes in.",
    reset: "Reset",
    orders: "Orders",
    charges: "Charges",
    shipped: "Shipments",
    empty: "Tap Pay (or twice, fast).",
    status: { paid: "Paid", pending: "Pending confirmation" } as Record<OrderStatus, string>,
    webhook: "Deliver webhook",
    resend: "Duplicate webhook",
    log: "Request log",
    emptyLog: "No requests yet.",
    noKey: "no key",
    created: (id: string) => `POST /pay → 201 ${id} (new charge)`,
    createdPending: (id: string) => `POST /pay → timeout · ${id} charged, response lost`,
    replayed: (id: string) => `POST /pay → 200 ${id} (same order, no charge)`,
    hook: (e: string, id: string) => `webhook ${e} → ${id} paid`,
    hookDup: (e: string) => `webhook ${e} repeated → ignored`,
    hookDupBad: (e: string, id: string) => `webhook ${e} repeated → ${id} shipped again`,
    verdictBad: "The customer sees two charges.",
    verdictOk: "One charge: the second request returned the same order.",
    cart: "Cart",
    key: "Key",
  },
};

const AMOUNT: Record<DemoLang, { value: number; locale: string; currency: string }> = {
  es: { value: 189_900, locale: "es-CO", currency: "COP" },
  en: { value: 49, locale: "en-US", currency: "USD" },
};

const touch = "min-h-10";

export function CheckoutDemo({ lang = "es" }: { lang?: DemoLang }) {
  const t = T[lang];
  const a = AMOUNT[lang];
  const { start, track } = useDemoTracking("checkout");
  const [lanes, setLanes] = useState<Record<Lane, PayState>>({ naive: emptyPayState(), safe: emptyPayState() });
  const [cart, setCart] = useState(1);
  const [timeout, setTimeoutOn] = useState(false);
  const [log, setLog] = useState<LogLine[]>([]);
  const lastTap = useRef<Record<Lane, number>>({ naive: 0, safe: 0 });
  const eventSeq = useRef(0);
  const logSeq = useRef(0);
  // Estado "vivo" para que dos taps seguidos vean el resultado del primero.
  const live = useRef(lanes);

  const idemKey = `idem_cart${cart}`;
  const fmt = (n: number) =>
    new Intl.NumberFormat(a.locale, { style: "currency", currency: a.currency, maximumFractionDigits: 0 }).format(n);

  function commit(next: Record<Lane, PayState>, lines: Omit<LogLine, "n">[]) {
    live.current = next;
    setLanes(next);
    setLog((l) => [...lines.map((x) => ({ ...x, n: ++logSeq.current })).reverse(), ...l].slice(0, 10));
  }

  function payOnce(state: Record<Lane, PayState>, lane: Lane) {
    const key = lane === "safe" ? idemKey : null;
    const r = processPayment(state[lane], { key, amount: a.value, timeout });
    const line: Omit<LogLine, "n"> = {
      lane,
      key,
      text: r.replayed ? t.replayed(r.order.id) : timeout ? t.createdPending(r.order.id) : t.created(r.order.id),
      tone: r.replayed ? "ok" : r.state.charges > 1 ? "bad" : timeout ? "warn" : "ok",
    };
    return { next: { ...state, [lane]: r.state }, line };
  }

  function pay(lane: Lane, now: number) {
    start();
    if (now - lastTap.current[lane] < 700) track("double_tap");
    lastTap.current[lane] = now;
    const { next, line } = payOnce(live.current, lane);
    commit(next, [line]);
  }

  function simulateDoubleTap() {
    track("double_tap");
    let s = live.current;
    const lines: Omit<LogLine, "n">[] = [];
    for (const lane of ["naive", "safe"] as Lane[]) {
      for (let i = 0; i < 2; i++) {
        const r = payOnce(s, lane);
        s = r.next;
        lines.push(r.line);
      }
    }
    commit(s, lines);
  }

  function webhook(lane: Lane, order: PayOrder) {
    start();
    const duplicate = order.eventId !== null;
    if (duplicate) track("webhook_duplicated");
    const eventId = order.eventId ?? `evt_${String(++eventSeq.current).padStart(3, "0")}`;
    const r = applyWebhook(live.current[lane], { eventId, orderId: order.id }, lane === "safe");
    const text = !r.duplicate ? t.hook(eventId, order.id) : lane === "safe" ? t.hookDup(eventId) : t.hookDupBad(eventId, order.id);
    commit({ ...live.current, [lane]: r.state }, [
      { lane, key: null, text, tone: r.duplicate && lane === "naive" ? "bad" : "ok" },
    ]);
  }

  function toggleTimeout(next: boolean) {
    if (next) track("timeout_injected");
    else start();
    setTimeoutOn(next);
  }

  function reset() {
    track("reset");
    const fresh = { naive: emptyPayState(), safe: emptyPayState() };
    live.current = fresh;
    setLanes(fresh);
    setLog([]);
    setCart((c) => c + 1);
    setTimeoutOn(false);
    lastTap.current = { naive: 0, safe: 0 };
  }

  return (
    <DemoFrame
      title={t.title}
      note={t.note}
      toolbar={
        <button type="button" onClick={reset} className={`${demoSecondary} ${touch}`}>
          {t.reset}
        </button>
      }
    >
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={simulateDoubleTap} className={`${demoPrimary} ${touch}`}>
          {t.doubleTap}
        </button>
        <span className="[&>button]:min-h-10">
          <DemoSwitch checked={timeout} onChange={toggleTimeout} label={t.timeout} />
        </span>
        <span className="text-xs text-[var(--muted)]">
          {t.cart} #{cart} · {fmt(a.value)}
        </span>
      </div>

      {timeout && (
        <p
          role="status"
          className="mt-4 rounded-xl border border-[var(--warning-border)] bg-[var(--warning-bg)] px-3 py-2 text-xs text-[var(--warning-ink)]"
        >
          {t.timeoutBanner}
        </p>
      )}

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {(["naive", "safe"] as Lane[]).map((lane) => {
          const s = lanes[lane];
          const shipped = s.orders.reduce((n, o) => n + o.fulfilled, 0);
          const bad = s.charges > 1 || shipped > s.orders.length;
          return (
            <section
              key={lane}
              aria-label={t.lanes[lane]}
              className={`rounded-xl border p-4 ${lane === "safe" ? "border-[var(--accent)]" : "border-[var(--border)]"}`}
            >
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-semibold uppercase tracking-label text-[var(--muted)]">{t.lanes[lane]}</h4>
                <button type="button" onClick={(e) => pay(lane, e.timeStamp)} className={`${demoPrimary} ${touch}`}>
                  {t.pay}
                </button>
              </div>
              <p className="mt-2 font-mono text-[11px] text-[var(--muted)]">
                {t.key}: {lane === "safe" ? idemKey : t.noKey}
              </p>

              <dl className="mt-3 grid grid-cols-3 gap-2 text-center" aria-live="polite">
                {[
                  [t.orders, s.orders.length],
                  [t.charges, s.charges],
                  [t.shipped, shipped],
                ].map(([label, n]) => (
                  <div key={label} className="rounded-lg bg-[var(--bg)] px-2 py-2">
                    <dt className="text-[11px] text-[var(--muted)]">{label}</dt>
                    <dd
                      className={`font-[family-name:var(--font-display)] text-2xl font-extrabold tabular-nums ${
                        Number(n) > 1 && bad ? "text-[var(--danger-ink)]" : ""
                      }`}
                    >
                      {n}
                    </dd>
                  </div>
                ))}
              </dl>

              {s.charges > 0 && (
                <p
                  className={`mt-3 text-xs font-semibold ${bad ? "text-[var(--danger-ink)]" : "text-[var(--accent-ink)]"}`}
                >
                  {bad ? `✕ ${t.verdictBad}` : `✓ ${t.verdictOk}`}
                </p>
              )}

              <ul className="mt-3 space-y-2">
                {s.orders.length === 0 && <li className="text-xs text-[var(--muted)]">{t.empty}</li>}
                {s.orders.map((o) => (
                  <li
                    key={o.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2 text-xs"
                  >
                    <span>
                      <span className="font-mono font-semibold">{o.id}</span>{" "}
                      <span className={o.status === "pending" ? "text-[var(--warning-ink)]" : "text-[var(--muted)]"}>
                        · {t.status[o.status]}
                      </span>
                    </span>
                    {(o.status === "pending" || o.eventId) && (
                      <button
                        type="button"
                        onClick={() => webhook(lane, o)}
                        className="min-h-10 rounded-md border border-[var(--border)] px-3 font-semibold transition hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
                      >
                        {o.eventId ? t.resend : t.webhook}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <div className="mt-5 rounded-xl bg-[var(--bg)] p-3">
        <p className="text-xs font-semibold text-[var(--muted)]">{t.log}</p>
        <ol className="mt-2 space-y-1 font-mono text-[11px]" aria-live="polite">
          {log.length === 0 && <li className="text-[var(--muted)]">{t.emptyLog}</li>}
          {log.map((l) => (
            <li
              key={l.n}
              className={
                l.tone === "bad"
                  ? "text-[var(--danger-ink)]"
                  : l.tone === "warn"
                    ? "text-[var(--warning-ink)]"
                    : "text-[var(--fg)]"
              }
            >
              <span className="text-[var(--muted)]">
                [{lane2short(l.lane)}] {l.key ?? "—"}
              </span>{" "}
              {l.text}
            </li>
          ))}
        </ol>
      </div>
    </DemoFrame>
  );
}

function lane2short(l: Lane) {
  return l === "safe" ? "idem" : "raw ";
}
