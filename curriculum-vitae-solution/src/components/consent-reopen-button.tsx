"use client";

import { CONSENT_REOPEN_EVENT } from "@/lib/analytics/clarity";
import { useDictionary } from "@/providers/locale-provider";

/** Reabre el banner de analítica: el consentimiento tiene que poder retirarse. */
export function ConsentReopenButton({ className }: { className?: string }) {
  const t = useDictionary();
  if (!process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID) return null;
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(CONSENT_REOPEN_EVENT))} className={className}>
      {t.footer.cookies}
    </button>
  );
}
