import { describe, expect, it } from "vitest";
import { applyWebhook, emptyPayState, processPayment } from "@/components/demos/checkout-demo";

describe("checkout demo · idempotencia", () => {
  it("con la misma clave, el doble tap devuelve la misma orden y cobra una vez", () => {
    const first = processPayment(emptyPayState(), { key: "idem_cart1", amount: 100 });
    const second = processPayment(first.state, { key: "idem_cart1", amount: 100 });
    expect(second.replayed).toBe(true);
    expect(second.order.id).toBe(first.order.id);
    expect(second.state.orders).toHaveLength(1);
    expect(second.state.charges).toBe(1);
  });

  it("sin clave, el doble tap crea dos órdenes y dos cobros", () => {
    const first = processPayment(emptyPayState(), { key: null, amount: 100 });
    const second = processPayment(first.state, { key: null, amount: 100 });
    expect(second.replayed).toBe(false);
    expect(second.order.id).not.toBe(first.order.id);
    expect(second.state.orders).toHaveLength(2);
    expect(second.state.charges).toBe(2);
  });

  it("claves distintas son pagos distintos", () => {
    const a = processPayment(emptyPayState(), { key: "k1", amount: 100 });
    const b = processPayment(a.state, { key: "k2", amount: 100 });
    expect(b.state.orders).toHaveLength(2);
  });

  it("timeout deja la orden pendiente y el webhook la confirma", () => {
    const r = processPayment(emptyPayState(), { key: "k", amount: 100, timeout: true });
    expect(r.order.status).toBe("pending");
    expect(r.state.charges).toBe(1);
    const retry = processPayment(r.state, { key: "k", amount: 100 });
    expect(retry.replayed).toBe(true);
    expect(retry.state.charges).toBe(1);
    const hook = applyWebhook(r.state, { eventId: "evt_1", orderId: r.order.id }, true);
    expect(hook.state.orders[0].status).toBe("paid");
    expect(hook.state.orders[0].fulfilled).toBe(1);
  });

  it("webhook duplicado: con dedupe se ignora, sin dedupe despacha dos veces", () => {
    const r = processPayment(emptyPayState(), { key: null, amount: 100, timeout: true });
    const once = applyWebhook(r.state, { eventId: "evt_1", orderId: r.order.id }, true);
    const dupSafe = applyWebhook(once.state, { eventId: "evt_1", orderId: r.order.id }, true);
    expect(dupSafe.duplicate).toBe(true);
    expect(dupSafe.state.orders[0].fulfilled).toBe(1);
    const dupRaw = applyWebhook(once.state, { eventId: "evt_1", orderId: r.order.id }, false);
    expect(dupRaw.duplicate).toBe(true);
    expect(dupRaw.state.orders[0].fulfilled).toBe(2);
  });
});
