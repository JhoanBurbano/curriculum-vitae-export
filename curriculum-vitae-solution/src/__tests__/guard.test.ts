import { beforeEach, describe, expect, it } from "vitest";
import { isHoneypotFilled, isTooFast, rateLimit, resetRateLimit, MIN_FILL_MS } from "@/lib/server/guard";

describe("rateLimit", () => {
  beforeEach(() => resetRateLimit());

  it("deja pasar hasta el límite y luego corta", () => {
    const now = 1_000;
    for (let i = 0; i < 3; i++) expect(rateLimit("ip", 3, 60_000, now)).toBe(true);
    expect(rateLimit("ip", 3, 60_000, now)).toBe(false);
  });

  it("reabre la ventana cuando expira", () => {
    expect(rateLimit("ip", 1, 1_000, 0)).toBe(true);
    expect(rateLimit("ip", 1, 1_000, 500)).toBe(false);
    expect(rateLimit("ip", 1, 1_000, 1_001)).toBe(true);
  });

  it("cuenta cada clave por separado", () => {
    expect(rateLimit("a", 1, 1_000, 0)).toBe(true);
    expect(rateLimit("b", 1, 1_000, 0)).toBe(true);
  });
});

describe("detección de bots", () => {
  it("marca el honeypot relleno", () => {
    expect(isHoneypotFilled({ website: "http://spam" })).toBe(true);
    expect(isHoneypotFilled({ website: "" })).toBe(false);
  });
  it("marca un envío más rápido que una persona", () => {
    expect(isTooFast({ startedAt: 10_000 }, 10_000 + MIN_FILL_MS - 1)).toBe(true);
  });
  it("deja pasar un envío normal o sin marca de tiempo", () => {
    expect(isTooFast({ startedAt: 10_000 }, 10_000 + MIN_FILL_MS + 1)).toBe(false);
    expect(isTooFast({ startedAt: 0 })).toBe(false);
    expect(isTooFast({})).toBe(false);
  });
});
