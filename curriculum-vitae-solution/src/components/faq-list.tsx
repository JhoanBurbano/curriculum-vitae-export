"use client";

import { trackEvent } from "@/lib/analytics/clarity";
import { playSound } from "@/lib/sound";

/**
 * FAQ con `<details>`: funciona sin JS y se lee completa en el HTML (lo que
 * indexa el schema FAQPage). El JS solo añade `faq_opened` para saber qué
 * objeción pesa (auditoría 2026-12, D1).
 */
export function FaqList({ items }: { items: Array<{ id: string; question: string; answer: string }> }) {
  return (
    <ul className="divide-y divide-[var(--border)] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      {items.map((q) => (
        <li key={q.id}>
          <details
            className="group"
            onToggle={(e) => {
              const open = (e.currentTarget as HTMLDetailsElement).open;
              playSound(open ? "open" : "close");
              if (open) trackEvent("faq_opened", { faq_id: q.id });
            }}
          >
            <summary data-sound="none" className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-base font-semibold [&::-webkit-details-marker]:hidden">
              {q.question}
              <span aria-hidden className="shrink-0 text-xl leading-none text-[var(--accent-ink)] transition group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="px-5 pb-5 text-sm leading-relaxed text-[var(--muted)] sm:text-base">{q.answer}</p>
          </details>
        </li>
      ))}
    </ul>
  );
}
