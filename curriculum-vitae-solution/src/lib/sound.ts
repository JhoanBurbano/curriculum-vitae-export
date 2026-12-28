/**
 * Sonidos de interfaz: cortos, suaves y sintetizados con Web Audio.
 *
 * No hay archivos de audio: cada sonido son uno o dos osciladores de menos de
 * 200 ms con una envolvente rápida, así que no pesan nada ni se descargan. El
 * volumen es bajo a propósito: acompañan la acción, no la anuncian.
 *
 * Reglas:
 * - Solo suenan como respuesta a una acción de la persona (el navegador tampoco
 *   permite audio antes de un gesto). Nunca al cargar ni al hacer scroll.
 * - Se silencian con el botón del nav y la preferencia queda en localStorage.
 * - Si la pestaña está oculta o el navegador no tiene Web Audio, no hacen nada.
 */

export type UiSound = "tap" | "toggle-on" | "toggle-off" | "open" | "close" | "success" | "error" | "rise";

const STORAGE_KEY = "jsb.sound";
const MASTER_GAIN = 0.5;
const MIN_GAP_MS = 45;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let lastPlay = 0;
const listeners = new Set<() => void>();

/** Nota corta con envolvente: ataque de 6 ms y caída exponencial. */
type Note = { freq: number; to?: number; at?: number; dur: number; gain: number; type?: OscillatorType };

const SOUNDS: Record<UiSound, Note[]> = {
  // Clic: un toque breve y apagado, como una tecla blanda.
  tap: [{ freq: 1250, to: 950, dur: 0.045, gain: 0.05, type: "sine" }],
  // Tema: dos notas que suben (claro) o bajan (oscuro).
  "toggle-on": [
    { freq: 660, dur: 0.07, gain: 0.05, type: "triangle" },
    { freq: 990, at: 0.06, dur: 0.09, gain: 0.045, type: "triangle" },
  ],
  "toggle-off": [
    { freq: 990, dur: 0.07, gain: 0.045, type: "triangle" },
    { freq: 660, at: 0.06, dur: 0.09, gain: 0.05, type: "triangle" },
  ],
  // Abrir y cerrar (FAQ, menú): un barrido corto hacia arriba o hacia abajo.
  open: [{ freq: 520, to: 820, dur: 0.08, gain: 0.045, type: "sine" }],
  close: [{ freq: 820, to: 520, dur: 0.08, gain: 0.04, type: "sine" }],
  // Envío correcto: arpegio de tres notas (do, mi, sol).
  success: [
    { freq: 523.25, dur: 0.12, gain: 0.05, type: "triangle" },
    { freq: 659.25, at: 0.08, dur: 0.12, gain: 0.05, type: "triangle" },
    { freq: 783.99, at: 0.16, dur: 0.22, gain: 0.055, type: "triangle" },
  ],
  // Error: dos notas graves, suaves, sin estridencia.
  error: [
    { freq: 330, dur: 0.1, gain: 0.05, type: "sine" },
    { freq: 262, at: 0.09, dur: 0.16, gain: 0.05, type: "sine" },
  ],
  // Volver arriba: un barrido ascendente más largo.
  rise: [{ freq: 380, to: 1150, dur: 0.2, gain: 0.04, type: "sine" }],
};

export function isSoundEnabled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? "on" : "off");
  } catch {
    // Sin localStorage (modo privado estricto) la preferencia dura la sesión.
  }
  listeners.forEach((fn) => fn());
}

export function subscribeSound(fn: () => void): () => void {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => e.key === STORAGE_KEY && fn();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

function audio(): AudioContext | null {
  if (ctx) return ctx;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  ctx = new Ctor();
  master = ctx.createGain();
  master.gain.value = MASTER_GAIN;
  master.connect(ctx.destination);
  return ctx;
}

/** Toca un sonido. `force` lo hace sonar aunque estén silenciados (al reactivarlos). */
export function playSound(name: UiSound, { force = false }: { force?: boolean } = {}): void {
  if (typeof window === "undefined" || document.hidden) return;
  if (!force && !isSoundEnabled()) return;
  const now = performance.now();
  if (now - lastPlay < MIN_GAP_MS) return;
  lastPlay = now;

  const ac = audio();
  if (!ac || !master) return;
  if (ac.state === "suspended") void ac.resume();

  const t0 = ac.currentTime + 0.005;
  for (const n of SOUNDS[name]) {
    const start = t0 + (n.at ?? 0);
    const end = start + n.dur;
    const osc = ac.createOscillator();
    const env = ac.createGain();
    osc.type = n.type ?? "sine";
    osc.frequency.setValueAtTime(n.freq, start);
    if (n.to) osc.frequency.exponentialRampToValueAtTime(n.to, end);
    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(n.gain, start + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, end);
    osc.connect(env).connect(master);
    osc.start(start);
    osc.stop(end + 0.02);
  }
}
