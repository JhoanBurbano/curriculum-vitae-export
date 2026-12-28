"use client";

import { useEffect, useRef, useState } from "react";
import { clarityEvent, trackEvent } from "@/lib/analytics/clarity";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Message } from "@/components/ui/message";
import { Honeypot } from "@/components/ui/honeypot";
import { useDictionary, useLocale } from "@/providers/locale-provider";
import { playSound } from "@/lib/sound";

/**
 * Captura de email al pie del blog.
 *
 * Sin esto, quien lee un post y no está listo para contratar se va sin dejar
 * rastro — y eso es la mayoría del tráfico de un blog técnico. El RSS no
 * sustituye una lista: nadie vuelve por su cuenta.
 */
export function SubscribeForm({ source }: { source?: string }) {
  const [email, setEmail] = useState("");
  const locale = useLocale();
  const t = useDictionary().subscribe;
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">("idle");
  const [errMsg, setErrMsg] = useState("");
  const [trap, setTrap] = useState("");
  const startedAt = useRef(0);
  const focused = useRef(false);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrMsg("");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source: source ?? "blog", lang: locale, website: trap, startedAt: startedAt.current }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { code?: string };
        setStatus("err");
        setErrMsg(
          data.code === "unconfigured"
            ? t.unconfigured
            : data.code === "rate_limited"
              ? t.rateLimited
              : data.code === "too_fast"
                ? t.tooFast
              : t.generic,
        );
        playSound("error");
        clarityEvent("subscribe_error");
        return;
      }
      setStatus("ok");
      setEmail("");
      playSound("success");
      clarityEvent("subscribe_success");
    } catch {
      setStatus("err");
      setErrMsg(t.network);
      playSound("error");
      clarityEvent("subscribe_error");
    }
  }

  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
      <Eyebrow>{t.eyebrow}</Eyebrow>
      <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold tracking-tight">
        {t.title}
      </h2>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--muted)]">
        {t.body}
      </p>

      <form onSubmit={onSubmit} className="relative mt-5 flex flex-col gap-3 sm:flex-row">
        <Honeypot value={trap} onChange={setTrap} />
        <label htmlFor="subscribe-email" className="sr-only">
          {t.emailLabel}
        </label>
        <input
          id="subscribe-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onFocus={() => {
            if (focused.current) return;
            focused.current = true;
            trackEvent("subscribe_started", { subscribe_source: source ?? "blog" });
          }}
          placeholder={t.placeholder}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 py-3 text-sm outline-none ring-[var(--accent-ink)] placeholder:text-[var(--muted)]/70 focus:ring-2"
        />
        <button
          type="submit"
          data-sound="none"
          disabled={status === "loading"}
          className="shrink-0 rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-bold text-[var(--accent-fg)] transition hover:brightness-110 disabled:opacity-60"
        >
          {status === "loading" ? t.sending : t.submit}
        </button>
      </form>

      {status === "ok" && (
        <div className="mt-4">
          <Message>{t.ok}</Message>
        </div>
      )}
      {status === "err" && (
        <div className="mt-4">
          <Message tone="error">{errMsg}</Message>
        </div>
      )}
    </section>
  );
}
