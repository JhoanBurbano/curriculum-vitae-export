"use client";

import { useState } from "react";
import {
  DemoFrame,
  DemoSwitch,
  demoPrimary,
  demoSecondary,
  useDemoTracking,
  type DemoLang,
} from "@/components/demos/demo-frame";

type Status = "new" | "cooking" | "ready";
type Order = {
  id: number;
  table: number;
  items: string[];
  status: Status;
  synced: boolean;
  minute: number;
};

const T = {
  es: {
    title: "Mesa Lista · prueba el flujo",
    note: "Simulación en tu navegador con datos de ejemplo. En el local esto corre en la tablet, los celulares del equipo y la TV de cocina.",
    waiter: "Celular del mesero",
    kitchen: "TV de cocina (KDS)",
    table: "Mesa",
    menu: "Menú del día",
    send: "Enviar a cocina",
    clear: "Limpiar",
    empty: "Elige una mesa y toca platos para armar el pedido.",
    online: "Internet",
    offlineBanner:
      "Sin internet: el pedido llega igual a cocina por la red del local. Queda en cola para la nube y se sincroniza al volver.",
    pending: "por sincronizar",
    synced: "sincronizado",
    columns: { new: "Nuevos", cooking: "En preparación", ready: "Listos" } as Record<Status, string>,
    advance: { new: "Empezar", cooking: "Marcar listo", ready: "Entregar" } as Record<Status, string>,
    noOrders: "Sin pedidos",
    min: "min",
    syncedToast: (n: number) => `${n} pedido(s) sincronizado(s) con la nube`,
    stats: (d: number, p: number) => `${d} entregados · ${p} en cola para la nube`,
  },
  en: {
    title: "Mesa Lista · try the flow",
    note: "A simulation in your browser with sample data. In the restaurant this runs on the tablet, the staff's phones and the kitchen TV.",
    waiter: "Waiter's phone",
    kitchen: "Kitchen TV (KDS)",
    table: "Table",
    menu: "Today's menu",
    send: "Send to kitchen",
    clear: "Clear",
    empty: "Pick a table and tap dishes to build the order.",
    online: "Internet",
    offlineBanner:
      "Offline: the order still reaches the kitchen over the restaurant's local network. It is queued for the cloud and syncs when the connection is back.",
    pending: "pending sync",
    synced: "synced",
    columns: { new: "New", cooking: "Cooking", ready: "Ready" } as Record<Status, string>,
    advance: { new: "Start", cooking: "Mark ready", ready: "Serve" } as Record<Status, string>,
    noOrders: "No orders",
    min: "min",
    syncedToast: (n: number) => `${n} order(s) synced to the cloud`,
    stats: (d: number, p: number) => `${d} served · ${p} queued for the cloud`,
  },
};

const MENU: Record<DemoLang, string[]> = {
  es: ["Bandeja con pollo", "Bandeja con res", "Sopa del día", "Jugo de mora", "Limonada", "Porción de arroz"],
  en: ["Chicken lunch plate", "Beef lunch plate", "Soup of the day", "Blackberry juice", "Lemonade", "Side of rice"],
};

const NEXT: Record<Status, Status | null> = { new: "cooking", cooking: "ready", ready: null };

export function MesaListaDemo({ lang = "es" }: { lang?: DemoLang }) {
  const t = T[lang];
  const { track } = useDemoTracking("mesa_lista");
  const [table, setTable] = useState(3);
  const [draft, setDraft] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [online, setOnline] = useState(true);
  const [served, setServed] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [clock, setClock] = useState(0);

  const pending = orders.filter((o) => !o.synced).length;

  function addItem(item: string) {
    track("item_added");
    setDraft((d) => [...d, item]);
  }

  function send() {
    if (draft.length === 0) return;
    track(online ? "order_sent" : "order_sent_offline");
    setOrders((o) => [
      ...o,
      { id: Date.now(), table, items: draft, status: "new", synced: online, minute: clock + 2 },
    ]);
    setDraft([]);
    setClock((c) => c + 2);
    setToast(null);
  }

  function advance(order: Order) {
    track(`kds_${order.status}`);
    const next = NEXT[order.status];
    setClock((c) => c + 3);
    if (next === null) {
      setOrders((o) => o.filter((x) => x.id !== order.id));
      setServed((s) => s + 1);
      return;
    }
    setOrders((o) => o.map((x) => (x.id === order.id ? { ...x, status: next } : x)));
  }

  function toggleOnline(next: boolean) {
    track(next ? "back_online" : "went_offline");
    setOnline(next);
    if (next && pending > 0) {
      setOrders((o) => o.map((x) => ({ ...x, synced: true })));
      setToast(t.syncedToast(pending));
    }
  }

  return (
    <DemoFrame
      title={t.title}
      note={t.note}
      toolbar={<DemoSwitch checked={online} onChange={toggleOnline} label={t.online} />}
    >
      {!online && (
        <p
          role="status"
          className="mb-4 rounded-xl border border-[var(--warning-border)] bg-[var(--warning-bg)] px-3 py-2 text-xs text-[var(--warning-ink)]"
        >
          {t.offlineBanner}
        </p>
      )}
      {toast && (
        <p role="status" className="mb-4 rounded-xl border border-[var(--border)] px-3 py-2 text-xs text-[var(--accent-ink)]">
          ✓ {toast}
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        {/* Celular del mesero */}
        <section aria-label={t.waiter} className="rounded-xl border border-[var(--border)] p-4">
          <h4 className="text-xs font-semibold uppercase tracking-label text-[var(--muted)]">{t.waiter}</h4>
          <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label={t.table}>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={table === n}
                onClick={() => {
                  track("table_selected");
                  setTable(n);
                }}
                className={`h-9 w-9 rounded-lg border text-sm font-semibold transition ${
                  table === n
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]"
                    : "border-[var(--border)] hover:border-[var(--accent)]"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
          <p className="mt-4 text-xs font-semibold text-[var(--muted)]">{t.menu}</p>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {MENU[lang].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => addItem(item)}
                className="rounded-lg border border-[var(--border)] px-2 py-2 text-left text-xs transition hover:border-[var(--accent)]"
              >
                + {item}
              </button>
            ))}
          </div>
          <div className="mt-4 min-h-16 rounded-lg bg-[var(--bg)] p-3 text-xs">
            {draft.length === 0 ? (
              <span className="text-[var(--muted)]">{t.empty}</span>
            ) : (
              <>
                <p className="font-semibold">
                  {t.table} {table}
                </p>
                <ul className="mt-1 list-inside list-disc text-[var(--muted)]">
                  {draft.map((d, i) => (
                    <li key={`${d}-${i}`}>{d}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
          <div className="mt-3 flex gap-2">
            <button type="button" className={demoPrimary} disabled={draft.length === 0} onClick={send}>
              {t.send}
            </button>
            <button type="button" className={demoSecondary} disabled={draft.length === 0} onClick={() => setDraft([])}>
              {t.clear}
            </button>
          </div>
        </section>

        {/* KDS */}
        <section aria-label={t.kitchen} className="rounded-xl border border-[var(--border)] p-4">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-semibold uppercase tracking-label text-[var(--muted)]">{t.kitchen}</h4>
            <span className="text-xs text-[var(--muted)]">{t.stats(served, pending)}</span>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {(["new", "cooking", "ready"] as Status[]).map((col) => {
              const list = orders.filter((o) => o.status === col);
              return (
                <div key={col} className="rounded-lg bg-[var(--bg)] p-2">
                  <p className="px-1 text-xs font-semibold">
                    {t.columns[col]} <span className="text-[var(--muted)]">({list.length})</span>
                  </p>
                  <ul className="mt-2 space-y-2" aria-live="polite">
                    {list.length === 0 && <li className="px-1 text-xs text-[var(--muted)]">{t.noOrders}</li>}
                    {list.map((o) => (
                      <li key={o.id} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2 text-xs">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-semibold">
                            {t.table} {o.table}
                          </span>
                          <span className="text-[var(--muted)]">
                            {Math.max(0, clock - o.minute)} {t.min}
                          </span>
                        </div>
                        <ul className="mt-1 text-[var(--muted)]">
                          {o.items.map((it, i) => (
                            <li key={`${it}-${i}`}>· {it}</li>
                          ))}
                        </ul>
                        <p className={`mt-1 ${o.synced ? "text-[var(--muted)]" : "text-[var(--warning-ink)]"}`}>
                          {o.synced ? `☁ ${t.synced}` : `⏳ ${t.pending}`}
                        </p>
                        <button
                          type="button"
                          onClick={() => advance(o)}
                          className="mt-2 w-full rounded-md border border-[var(--border)] py-1 font-semibold transition hover:border-[var(--accent)]"
                        >
                          {t.advance[o.status]}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </DemoFrame>
  );
}
