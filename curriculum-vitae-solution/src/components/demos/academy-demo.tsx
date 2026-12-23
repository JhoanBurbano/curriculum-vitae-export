"use client";

import { useId, useRef, useState } from "react";
import { DemoFrame, demoPrimary, useDemoTracking, type DemoLang } from "@/components/demos/demo-frame";

/* ───────────────────────── Reglas puras (testeables) ───────────────────────── */

export const GRACE_DAYS = 5;
export const LATE_FEE = 0.05;

export type PaymentStatus = "paid" | "upcoming" | "grace" | "late";
export type Student = { id: number; name: string; fee: number; scholarship: number; payDay: number; paid: boolean };

/** Mensualidad tras la beca (porcentaje 0–100), redondeada a la unidad. */
export function netFee(fee: number, scholarship: number) {
  const pct = Math.min(100, Math.max(0, scholarship));
  return Math.round(fee * (1 - pct / 100));
}

/**
 * Estado del alumno en un día del mes: al día si ya pagó o aún no vence; en
 * gracia hasta `GRACE_DAYS` días después del día de pago; en mora después.
 */
export function paymentStatus(day: number, payDay: number, paid: boolean, grace = GRACE_DAYS): PaymentStatus {
  if (paid) return "paid";
  if (day <= payDay) return "upcoming";
  if (day <= payDay + grace) return "grace";
  return "late";
}

/** Lo que debe el alumno ese día: neto con beca, más el recargo si está en mora. */
export function amountOwed(s: Student, day: number) {
  const status = paymentStatus(day, s.payDay, s.paid);
  if (status === "paid" || status === "upcoming") return 0;
  const net = netFee(s.fee, s.scholarship);
  return status === "late" ? Math.round(net * (1 + LATE_FEE)) : net;
}

/** Cartera en riesgo: suma de lo que deben los alumnos en gracia o en mora. */
export function portfolioAtRisk(students: Student[], day: number) {
  return students.reduce((sum, s) => sum + amountOwed(s, day), 0);
}

export function lateStudents(students: Student[], day: number) {
  return students.filter((s) => paymentStatus(day, s.payDay, s.paid) === "late");
}

/* ───────────────────────────────── UI ───────────────────────────────── */

const T = {
  es: {
    title: "Academia · simula la mora del mes",
    note: "Alumnos y montos ficticios, calculados en tu navegador. El recordatorio es simulado: no se envía nada.",
    day: "Día del mes",
    risk: "Cartera en riesgo",
    late: "En mora",
    grace: "En gracia",
    upToDate: "Al día",
    rules: `Gracia de ${GRACE_DAYS} días después del día de pago; luego mora con recargo del ${LATE_FEE * 100} %.`,
    student: "Alumno",
    fee: "Mensualidad",
    scholarship: "Beca",
    payDay: "Paga el",
    owed: "Debe",
    status: { paid: "Pagó", upcoming: "Al día", grace: "En gracia", late: "En mora" } as Record<PaymentStatus, string>,
    remind: (n: number) => `Enviar recordatorio a ${n} en mora`,
    noneLate: "Nadie en mora este día",
    sent: (n: number) => `Recordatorio simulado a ${n} acudiente(s). En la app real sale por WhatsApp o correo.`,
    reminded: "recordado",
    surcharge: "incluye recargo",
    locale: "es-CO",
    currency: "COP",
  },
  en: {
    title: "Academy · simulate this month's late payments",
    note: "Fictional students and amounts, calculated in your browser. The reminder is simulated: nothing is sent.",
    day: "Day of the month",
    risk: "Receivables at risk",
    late: "Late",
    grace: "In grace",
    upToDate: "Up to date",
    rules: `${GRACE_DAYS}-day grace period after the due day; then late with a ${LATE_FEE * 100}% surcharge.`,
    student: "Student",
    fee: "Monthly fee",
    scholarship: "Scholarship",
    payDay: "Due on",
    owed: "Owes",
    status: { paid: "Paid", upcoming: "Up to date", grace: "In grace", late: "Late" } as Record<PaymentStatus, string>,
    remind: (n: number) => `Send reminder to ${n} late`,
    noneLate: "Nobody is late on this day",
    sent: (n: number) => `Simulated reminder to ${n} parent(s). In the real app it goes out by WhatsApp or email.`,
    reminded: "reminded",
    surcharge: "includes surcharge",
    locale: "en-US",
    currency: "USD",
  },
};

const NAMES = ["Sofía R.", "Mateo G.", "Valentina L.", "Samuel P.", "Isabella M.", "Tomás C.", "Mariana V.", "Emilio D."];
const BASE: Omit<Student, "name" | "fee">[] = [
  { id: 1, scholarship: 0, payDay: 5, paid: true },
  { id: 2, scholarship: 25, payDay: 5, paid: false },
  { id: 3, scholarship: 0, payDay: 10, paid: false },
  { id: 4, scholarship: 50, payDay: 10, paid: false },
  { id: 5, scholarship: 0, payDay: 15, paid: true },
  { id: 6, scholarship: 10, payDay: 15, paid: false },
  { id: 7, scholarship: 0, payDay: 20, paid: false },
  { id: 8, scholarship: 0, payDay: 25, paid: false },
];
const FEES: Record<DemoLang, number[]> = {
  es: [180_000, 180_000, 220_000, 180_000, 220_000, 150_000, 180_000, 220_000],
  en: [60, 60, 75, 60, 75, 50, 60, 75],
};
const SCHOLARSHIPS = [0, 10, 25, 50];

function seed(lang: DemoLang): Student[] {
  return BASE.map((b, i) => ({ ...b, name: NAMES[i], fee: FEES[lang][i] }));
}

const CHIP: Record<PaymentStatus, string> = {
  paid: "bg-[var(--accent)] text-[var(--accent-fg)]",
  upcoming: "border border-[var(--border)] text-[var(--fg)]",
  grace: "border border-[var(--warning-border)] bg-[var(--warning-bg)] text-[var(--warning-ink)]",
  late: "border border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-ink)]",
};

export function AcademyDemo({ lang = "es" }: { lang?: DemoLang }) {
  const t = T[lang];
  const { track } = useDemoTracking("academy");
  const sliderId = useId();
  const [students, setStudents] = useState(() => seed(lang));
  const [day, setDay] = useState(12);
  const [reminded, setReminded] = useState<number[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const dayTracked = useRef(false);

  const fmt = (n: number) =>
    new Intl.NumberFormat(t.locale, { style: "currency", currency: t.currency, maximumFractionDigits: 0 }).format(n);
  const statuses = students.map((s) => paymentStatus(day, s.payDay, s.paid));
  const late = lateStudents(students, day);
  const count = (st: PaymentStatus[]) => statuses.filter((x) => st.includes(x)).length;

  function changeDay(n: number) {
    if (!dayTracked.current) {
      dayTracked.current = true;
      track("day_changed");
    }
    setDay(n);
    setToast(null);
  }

  function changeScholarship(id: number, pct: number) {
    track("scholarship_applied");
    setStudents((list) => list.map((s) => (s.id === id ? { ...s, scholarship: pct } : s)));
  }

  function remind() {
    if (late.length === 0) return;
    track("reminder_sent");
    setReminded((r) => [...new Set([...r, ...late.map((s) => s.id)])]);
    setToast(t.sent(late.length));
  }

  return (
    <DemoFrame title={t.title} note={t.note}>
      <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <div className="flex items-baseline justify-between gap-2 text-xs">
            <label htmlFor={sliderId} className="text-[var(--muted)]">
              {t.day}
            </label>
            <span className="font-[family-name:var(--font-display)] text-2xl font-extrabold tabular-nums">{day}</span>
          </div>
          <input
            id={sliderId}
            type="range"
            min={1}
            max={31}
            step={1}
            value={day}
            onChange={(e) => changeDay(Number(e.target.value))}
            className="mt-1 h-10 w-full accent-[var(--accent-ink)]"
          />
          <p className="mt-1 text-xs text-[var(--muted)]">{t.rules}</p>
        </div>

        <div className="rounded-xl bg-[var(--bg)] p-4" aria-live="polite">
          <p className="text-xs text-[var(--muted)]">{t.risk}</p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-3xl font-extrabold text-[var(--accent-ink)] tabular-nums">
            {fmt(portfolioAtRisk(students, day))}
          </p>
          <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs">
            <span>
              {t.upToDate}: <b className="tabular-nums">{count(["paid", "upcoming"])}</b>
            </span>
            <span className="text-[var(--warning-ink)]">
              {t.grace}: <b className="tabular-nums">{count(["grace"])}</b>
            </span>
            <span className="text-[var(--danger-ink)]">
              {t.late}: <b className="tabular-nums">{count(["late"])}</b>
            </span>
          </p>
          <button type="button" onClick={remind} disabled={late.length === 0} className={`${demoPrimary} mt-3 min-h-10`}>
            {late.length === 0 ? t.noneLate : t.remind(late.length)}
          </button>
        </div>
      </div>

      {toast && (
        <p role="status" className="mt-4 rounded-xl border border-[var(--border)] px-3 py-2 text-xs text-[var(--accent-ink)]">
          ✓ {toast}
        </p>
      )}

      {/* Tabla: en móvil cada alumno es una tarjeta de dos líneas */}
      <div className="mt-5 overflow-hidden rounded-xl border border-[var(--border)]">
        <div className="hidden grid-cols-[1.4fr_1fr_1fr_0.7fr_1fr_1fr] gap-2 bg-[var(--bg)] px-3 py-2 text-[11px] font-semibold uppercase tracking-label text-[var(--muted)] sm:grid">
          <span>{t.student}</span>
          <span>{t.fee}</span>
          <span>{t.scholarship}</span>
          <span>{t.payDay}</span>
          <span>{t.owed}</span>
          <span className="text-right">·</span>
        </div>
        <ul className="divide-y divide-[var(--border)]">
          {students.map((s, i) => {
            const st = statuses[i];
            const owed = amountOwed(s, day);
            return (
              <li
                key={s.id}
                className="grid grid-cols-2 items-center gap-x-2 gap-y-1 px-3 py-2 text-xs sm:grid-cols-[1.4fr_1fr_1fr_0.7fr_1fr_1fr]"
              >
                <span className="font-semibold">
                  {s.name}
                  {reminded.includes(s.id) && (
                    <span className="ml-1 font-normal text-[var(--muted)]">· {t.reminded}</span>
                  )}
                </span>
                <span className="text-right sm:order-last">
                  <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${CHIP[st]}`}>
                    {t.status[st]}
                  </span>
                </span>
                <span className="tabular-nums text-[var(--muted)]">
                  <span className="sm:hidden">{t.fee}: </span>
                  {fmt(netFee(s.fee, s.scholarship))}
                </span>
                <label className="flex items-center justify-end gap-1 sm:justify-start">
                  <span className="text-[var(--muted)] sm:sr-only">{t.scholarship}</span>
                  <select
                    value={s.scholarship}
                    onChange={(e) => changeScholarship(s.id, Number(e.target.value))}
                    aria-label={`${t.scholarship} · ${s.name}`}
                    className="min-h-10 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 text-xs text-[var(--fg)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
                  >
                    {SCHOLARSHIPS.map((p) => (
                      <option key={p} value={p}>
                        {p} %
                      </option>
                    ))}
                  </select>
                </label>
                <span className="tabular-nums text-[var(--muted)]">
                  <span className="sm:hidden">{t.payDay} </span>
                  {s.payDay}
                </span>
                <span
                  className={`text-right tabular-nums sm:text-left ${st === "late" ? "font-semibold text-[var(--danger-ink)]" : ""}`}
                  title={st === "late" ? t.surcharge : undefined}
                >
                  <span className="sm:hidden text-[var(--muted)]">{t.owed}: </span>
                  {owed > 0 ? fmt(owed) : "—"}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </DemoFrame>
  );
}
