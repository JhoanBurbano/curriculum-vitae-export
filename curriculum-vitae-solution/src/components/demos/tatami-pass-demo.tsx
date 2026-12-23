"use client";

import { useEffect, useRef, useState } from "react";
import { DemoFrame, demoSecondary, useDemoTracking, type DemoLang } from "@/components/demos/demo-frame";

type Verdict = "valid" | "passback" | "revoked" | "forged";
type Credential = {
  id: string;
  name: string;
  role: string;
  payload: string;
  signature: Uint8Array | null;
  tampered?: boolean;
};
type LogEntry = { n: number; who: string; verdict: Verdict | "exit"; hash: string };

const T = {
  es: {
    title: "Tatami Pass · valida en la puerta",
    note: "Firmas Ed25519 reales generadas en tu navegador. El scanner solo tiene la clave pública: valida sin red. Personas y datos de ejemplo.",
    credentials: "Credenciales impresas",
    gate: "Scanner de la puerta (sin red)",
    scan: "Escanear",
    exit: "Registrar salida",
    idle: "Escanea una credencial para validarla.",
    log: "Registro append-only (encadenado por hash)",
    emptyLog: "Sin escaneos todavía.",
    inside: (n: number) => `${n} adentro`,
    verdict: {
      valid: ["Entrada permitida", "Firma válida y primera entrada."],
      passback: ["Rechazada: ya está adentro", "Anti-passback: la misma credencial no entra dos veces sin salir."],
      revoked: ["Rechazada: revocada", "Está en la lista de revocación que el host sincronizó a la puerta."],
      forged: ["Rechazada: firma inválida", "Alguien editó el nombre después de firmar. La firma ya no cuadra."],
    } as Record<Verdict, [string, string]>,
    tag: { revoked: "revocada", forged: "alterada" },
    roles: ["Competidora", "Entrenador", "Juez", "Competidor"],
    unsupported: "Tu navegador no soporta Ed25519 en WebCrypto; la demo simula la verificación.",
  },
  en: {
    title: "Tatami Pass · validate at the gate",
    note: "Real Ed25519 signatures generated in your browser. The scanner only holds the public key, so it validates with no network. Sample people and data.",
    credentials: "Printed credentials",
    gate: "Gate scanner (offline)",
    scan: "Scan",
    exit: "Log exit",
    idle: "Scan a credential to validate it.",
    log: "Append-only log (hash-chained)",
    emptyLog: "No scans yet.",
    inside: (n: number) => `${n} inside`,
    verdict: {
      valid: ["Entry allowed", "Valid signature and first entry."],
      passback: ["Rejected: already inside", "Anti-passback: the same credential cannot enter twice without exiting."],
      revoked: ["Rejected: revoked", "It is on the revocation list the host synced to the gate."],
      forged: ["Rejected: invalid signature", "Someone edited the name after signing. The signature no longer matches."],
    } as Record<Verdict, [string, string]>,
    tag: { revoked: "revoked", forged: "tampered" },
    roles: ["Competitor", "Coach", "Judge", "Competitor"],
    unsupported: "Your browser does not support Ed25519 in WebCrypto; the demo simulates verification.",
  },
};

const PEOPLE = ["Laura M.", "Andrés R.", "Camila T.", "Juan P."];
const REVOKED = new Set(["TP-0103"]);

const enc = new TextEncoder();
const hex = (buf: ArrayBuffer) =>
  Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

export function TatamiPassDemo({ lang = "es" }: { lang?: DemoLang }) {
  const t = T[lang];
  const { track } = useDemoTracking("tatami_pass");
  const keyRef = useRef<CryptoKeyPair | null>(null);
  const [creds, setCreds] = useState<Credential[]>([]);
  const [supported, setSupported] = useState(true);
  const [inside, setInside] = useState<Set<string>>(new Set());
  const [result, setResult] = useState<{ who: string; verdict: Verdict } | null>(null);
  const [log, setLog] = useState<LogEntry[]>([]);
  const lastHash = useRef("0".repeat(64));

  // Emisión: el host firma cada credencial con la clave privada una sola vez.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const base = PEOPLE.map((name, i) => {
        const id = `TP-010${i + 1}`;
        return { id, name, role: t.roles[i], payload: JSON.stringify({ id, name, event: "CN-ITF-2026" }) };
      });
      try {
        const kp = (await crypto.subtle.generateKey({ name: "Ed25519" }, false, ["sign", "verify"])) as CryptoKeyPair;
        keyRef.current = kp;
        const signed: Credential[] = await Promise.all(
          base.map(async (c) => ({
            ...c,
            signature: new Uint8Array(await crypto.subtle.sign({ name: "Ed25519" }, kp.privateKey, enc.encode(c.payload))),
          })),
        );
        // La cuarta credencial se altera DESPUÉS de firmar: cambia el nombre impreso.
        signed[3] = {
          ...signed[3],
          name: "Juan P. (VIP)",
          payload: signed[3].payload.replace("Juan P.", "Juan P. (VIP)"),
          tampered: true,
        };
        if (!cancelled) setCreds(signed);
      } catch {
        if (cancelled) return;
        setSupported(false);
        setCreds(base.map((c, i) => ({ ...c, signature: null, tampered: i === 3 })));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [t.roles]);

  async function verify(c: Credential): Promise<boolean> {
    if (!keyRef.current || !c.signature) return !c.tampered;
    return crypto.subtle.verify(
      { name: "Ed25519" },
      keyRef.current.publicKey,
      c.signature as BufferSource,
      enc.encode(c.payload),
    );
  }

  async function append(who: string, verdict: Verdict | "exit") {
    const digest = await crypto.subtle.digest("SHA-256", enc.encode(`${lastHash.current}|${who}|${verdict}|${log.length}`));
    lastHash.current = hex(digest);
    setLog((l) => [{ n: l.length + 1, who, verdict, hash: lastHash.current.slice(0, 10) }, ...l].slice(0, 8));
  }

  async function scan(c: Credential) {
    let verdict: Verdict;
    if (!(await verify(c))) verdict = "forged";
    else if (REVOKED.has(c.id)) verdict = "revoked";
    else if (inside.has(c.id)) verdict = "passback";
    else verdict = "valid";
    track(`scan_${verdict}`);
    if (verdict === "valid") setInside((s) => new Set(s).add(c.id));
    setResult({ who: c.name, verdict });
    await append(c.id, verdict);
  }

  function exit(c: Credential) {
    track("exit");
    setInside((s) => {
      const n = new Set(s);
      n.delete(c.id);
      return n;
    });
    void append(c.id, "exit");
  }

  const ok = result?.verdict === "valid";

  return (
    <DemoFrame title={t.title} note={t.note} toolbar={<span className="text-xs text-[var(--muted)]">{t.inside(inside.size)}</span>}>
      {!supported && <p className="mb-3 text-xs text-[var(--muted)]">{t.unsupported}</p>}
      <div className="grid gap-5 lg:grid-cols-2">
        <section aria-label={t.credentials}>
          <h4 className="text-xs font-semibold uppercase tracking-label text-[var(--muted)]">{t.credentials}</h4>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {creds.map((c) => (
              <li key={c.id} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs">
                <div className="flex items-start gap-3">
                  <QrGlyph seed={c.id} />
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{c.name}</p>
                    <p className="text-[var(--muted)]">{c.role}</p>
                    <p className="font-mono text-[var(--muted)]">{c.id}</p>
                    {REVOKED.has(c.id) && <p className="text-[var(--danger-ink)]">{t.tag.revoked}</p>}
                    {c.tampered && <p className="text-[var(--danger-ink)]">{t.tag.forged}</p>}
                  </div>
                </div>
                <div className="mt-2 flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => void scan(c)}
                    className="flex-1 rounded-md bg-[var(--accent)] py-1 font-semibold text-[var(--accent-fg)] transition hover:brightness-110"
                  >
                    {t.scan}
                  </button>
                  {inside.has(c.id) && (
                    <button type="button" onClick={() => exit(c)} className={`${demoSecondary} !px-2 !py-1 !text-xs`}>
                      {t.exit}
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-label={t.gate} className="flex flex-col gap-3">
          <h4 className="text-xs font-semibold uppercase tracking-label text-[var(--muted)]">{t.gate}</h4>
          <div
            role="status"
            aria-live="polite"
            className={`rounded-xl border p-4 ${
              !result
                ? "border-[var(--border)]"
                : ok
                  ? "border-[var(--accent)] bg-[var(--bg)]"
                  : "border-[var(--danger-border)] bg-[var(--danger-bg)]"
            }`}
          >
            {!result ? (
              <p className="text-sm text-[var(--muted)]">{t.idle}</p>
            ) : (
              <>
                <p className={`text-lg font-bold ${ok ? "text-[var(--accent-ink)]" : "text-[var(--danger-ink)]"}`}>
                  {ok ? "✓" : "✕"} {t.verdict[result.verdict][0]}
                </p>
                <p className="mt-1 text-sm">{result.who}</p>
                <p className="mt-1 text-xs text-[var(--muted)]">{t.verdict[result.verdict][1]}</p>
              </>
            )}
          </div>
          <div className="rounded-xl border border-[var(--border)] p-3">
            <p className="text-xs font-semibold">{t.log}</p>
            <ol className="mt-2 space-y-1 font-mono text-xs">
              {log.length === 0 && <li className="text-[var(--muted)]">{t.emptyLog}</li>}
              {log.map((e) => (
                <li key={e.n} className="flex justify-between gap-2 text-[var(--muted)]">
                  <span>
                    #{e.n} {e.who} · {e.verdict}
                  </span>
                  <span>{e.hash}…</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>
    </DemoFrame>
  );
}

/** QR decorativo y determinista (no escaneable): 7×7 celdas a partir del id. */
function qrCells(seed: string): boolean[] {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const cells: boolean[] = [];
  for (let i = 0; i < 49; i++) {
    const r = Math.floor(i / 7);
    const c = i % 7;
    if ((r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2)) {
      cells.push(true);
      continue;
    }
    h = (h * 1103515245 + 12345) >>> 0;
    cells.push((h >> 16) % 2 === 0);
  }
  return cells;
}

function QrGlyph({ seed }: { seed: string }) {
  const cells = qrCells(seed);
  return (
    <span aria-hidden className="grid h-12 w-12 shrink-0 grid-cols-7 gap-px rounded bg-[var(--surface)] p-1">
      {cells.map((on, i) => (
        <span key={i} className={on ? "bg-[var(--fg)]" : ""} />
      ))}
    </span>
  );
}
