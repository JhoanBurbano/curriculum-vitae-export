"use client";

import { useId, useState } from "react";
import { DemoFrame, demoSecondary, useDemoTracking, type DemoLang } from "@/components/demos/demo-frame";

const T = {
  es: {
    title: "Fintru · tu número de hoy",
    note: "Cálculo en tu navegador; no se guarda nada. Ilustra la idea del producto, no es asesoría financiera.",
    income: "Ingreso del mes",
    fixed: "Gastos fijos (arriendo, servicios, deudas)",
    goal: "Meta de ahorro del mes",
    spent: "Ya gastado este mes",
    days: "Días que faltan para el próximo pago",
    today: "Hoy puedes gastar",
    perDay: "sin romper tu plan",
    over: "Este mes ya vas por encima del plan",
    overHint: (n: string) => `Te faltan ${n} para cumplir la meta. Mañana el número se recalcula.`,
    log: "Registrar gasto de hoy",
    logged: (n: string) => `Registraste ${n}. El número de mañana ya lo tiene en cuenta.`,
    freedom: "Meses de libertad con tu ahorro de este mes",
    locale: "es-CO",
    currency: "COP",
  },
  en: {
    title: "Fintru · your number for today",
    note: "Calculated in your browser; nothing is stored. It illustrates the product idea and is not financial advice.",
    income: "Monthly income",
    fixed: "Fixed costs (rent, bills, debt)",
    goal: "Savings goal this month",
    spent: "Already spent this month",
    days: "Days until next payday",
    today: "Today you can spend",
    perDay: "without breaking your plan",
    over: "You are already over plan this month",
    overHint: (n: string) => `You are ${n} short of your goal. Tomorrow's number recalculates.`,
    log: "Log today's spending",
    logged: (n: string) => `You logged ${n}. Tomorrow's number already accounts for it.`,
    freedom: "Months of freedom from this month's savings",
    locale: "en-US",
    currency: "USD",
  },
};

const DEFAULTS = {
  es: { income: 4_500_000, fixed: 2_300_000, goal: 600_000, spent: 900_000, days: 18, step: 50_000, max: 15_000_000, log: 45_000 },
  en: { income: 5_200, fixed: 2_600, goal: 700, spent: 1_100, days: 18, step: 50, max: 20_000, log: 40 },
};

/** Gasto seguro del día: lo que queda tras fijos, meta y lo ya gastado, repartido en los días restantes. */
export function safeDailySpend(i: { income: number; fixed: number; goal: number; spent: number; days: number }) {
  const left = i.income - i.fixed - i.goal - i.spent;
  return { left, daily: left / Math.max(1, i.days) };
}

export function FintruDemo({ lang = "es" }: { lang?: DemoLang }) {
  const t = T[lang];
  const d = DEFAULTS[lang];
  const { track } = useDemoTracking("fintru");
  const [v, setV] = useState({ income: d.income, fixed: d.fixed, goal: d.goal, spent: d.spent, days: d.days });
  const [logged, setLogged] = useState<number | null>(null);
  const fmt = (n: number) =>
    new Intl.NumberFormat(t.locale, { style: "currency", currency: t.currency, maximumFractionDigits: 0 }).format(n);
  const { left, daily } = safeDailySpend(v);
  const monthlyCost = Math.max(1, v.income - v.goal);
  const freedom = v.goal / monthlyCost;

  function set(key: keyof typeof v, value: number) {
    track("input_changed");
    setV((s) => ({ ...s, [key]: value }));
    setLogged(null);
  }

  function logSpend() {
    track("spend_logged");
    setV((s) => ({ ...s, spent: s.spent + d.log, days: Math.max(1, s.days - 1) }));
    setLogged(d.log);
  }

  return (
    <DemoFrame title={t.title} note={t.note}>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <Slider label={t.income} value={v.income} max={d.max} step={d.step} fmt={fmt} onChange={(n) => set("income", n)} />
          <Slider label={t.fixed} value={v.fixed} max={d.max} step={d.step} fmt={fmt} onChange={(n) => set("fixed", n)} />
          <Slider label={t.goal} value={v.goal} max={d.max / 3} step={d.step} fmt={fmt} onChange={(n) => set("goal", n)} />
          <Slider label={t.spent} value={v.spent} max={d.max / 2} step={d.step} fmt={fmt} onChange={(n) => set("spent", n)} />
          <Slider label={t.days} value={v.days} min={1} max={31} step={1} fmt={(n) => String(n)} onChange={(n) => set("days", n)} />
        </div>
        <div className="flex flex-col justify-center rounded-xl bg-[var(--bg)] p-6 text-center" aria-live="polite">
          {left >= 0 ? (
            <>
              <p className="text-sm text-[var(--muted)]">{t.today}</p>
              <p className="mt-2 font-[family-name:var(--font-display)] text-5xl font-extrabold text-[var(--accent-ink)]">
                {fmt(Math.floor(daily))}
              </p>
              <p className="mt-1 text-sm text-[var(--muted)]">{t.perDay}</p>
            </>
          ) : (
            <>
              <p className="text-lg font-bold text-[var(--danger-ink)]">{t.over}</p>
              <p className="mt-2 text-sm text-[var(--muted)]">{t.overHint(fmt(-left))}</p>
            </>
          )}
          <p className="mt-6 text-xs text-[var(--muted)]">
            {t.freedom}: <span className="font-semibold text-[var(--fg)]">{freedom.toFixed(1)}</span>
          </p>
          <button type="button" onClick={logSpend} className={`${demoSecondary} mx-auto mt-4`}>
            {t.log} (−{fmt(d.log)})
          </button>
          {logged !== null && <p className="mt-2 text-xs text-[var(--muted)]">{t.logged(fmt(logged))}</p>}
        </div>
      </div>
    </DemoFrame>
  );
}

function Slider({
  label,
  value,
  min = 0,
  max,
  step,
  fmt,
  onChange,
}: {
  label: string;
  value: number;
  min?: number;
  max: number;
  step: number;
  fmt: (n: number) => string;
  onChange: (n: number) => void;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <label htmlFor={id} className="text-[var(--muted)]">
          {label}
        </label>
        <span className="font-semibold tabular-nums">{fmt(value)}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 w-full accent-[var(--accent-ink)]"
      />
    </div>
  );
}
