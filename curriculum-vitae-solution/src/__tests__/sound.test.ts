import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** Navegador mínimo: localStorage, eventos y un AudioContext falso que cuenta notas. */
function fakeBrowser() {
  const store = new Map<string, string>();
  const started: number[] = [];
  class FakeAudioContext {
    state = "running";
    currentTime = 0;
    destination = {};
    resume = vi.fn();
    createGain() {
      return { gain: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: (n: unknown) => n };
    }
    createOscillator() {
      return {
        type: "sine",
        frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
        connect: (n: unknown) => n,
        start: (t: number) => started.push(t),
        stop() {},
      };
    }
  }
  vi.stubGlobal("window", {
    localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) },
    addEventListener() {},
    removeEventListener() {},
    AudioContext: FakeAudioContext,
  });
  vi.stubGlobal("document", { hidden: false });
  let now = 0;
  vi.stubGlobal("performance", { now: () => (now += 100) });
  return { started };
}

describe("sonidos de interfaz", () => {
  let browser: ReturnType<typeof fakeBrowser>;
  beforeEach(() => {
    vi.resetModules();
    browser = fakeBrowser();
  });
  afterEach(() => vi.unstubAllGlobals());

  it("están activados por defecto y suenan", async () => {
    const { isSoundEnabled, playSound } = await import("@/lib/sound");
    expect(isSoundEnabled()).toBe(true);
    playSound("success");
    expect(browser.started).toHaveLength(3);
  });

  it("silenciados no suenan, salvo con force al reactivarlos", async () => {
    const { isSoundEnabled, playSound, setSoundEnabled } = await import("@/lib/sound");
    setSoundEnabled(false);
    expect(isSoundEnabled()).toBe(false);
    playSound("tap");
    expect(browser.started).toHaveLength(0);
    playSound("toggle-on", { force: true });
    expect(browser.started).toHaveLength(2);
  });

  it("no suenan con la pestaña oculta", async () => {
    const { playSound } = await import("@/lib/sound");
    vi.stubGlobal("document", { hidden: true });
    playSound("tap");
    expect(browser.started).toHaveLength(0);
  });
});
