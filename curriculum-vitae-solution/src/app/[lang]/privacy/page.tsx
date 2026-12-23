import type { Metadata } from "next";
import { PageMotion } from "@/providers/page-motion";
import { getCv } from "@/lib/cv";
import { Eyebrow } from "@/components/ui/eyebrow";
import { assertLocale, getDictionary } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = assertLocale((await params).lang);
  const t = getDictionary(lang).privacy;
  return pageMetadata(lang, "/privacy", { title: t.metaTitle, description: t.metaDescription });
}

/**
 * Aviso de privacidad (auditoría 2026-12, producto A3 #8 y P2 #27).
 *
 * El formulario y el banner de analítica pedían datos sin enlazar a ninguna
 * política. Describe solo lo que el sitio hace de verdad: formulario y
 * suscripción por Resend, Vercel Web Analytics sin cookies y Clarity con
 * consentimiento.
 */
export default async function PrivacyPage({ params }: Props) {
  const lang = assertLocale((await params).lang);
  const t = getDictionary(lang).privacy;
  const email = getCv(lang).header.contactLinks.find((l) => l.url.startsWith("mailto:"))?.label ?? "";

  return (
    <PageMotion>
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
        <Eyebrow>{t.eyebrow}</Eyebrow>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight sm:text-5xl">{t.title}</h1>
        <p className="mt-4 text-sm text-[var(--muted)]">{t.updated}</p>
        <div className="mt-12 space-y-10">
          {t.sections.map((s) => (
            <section key={s.title}>
              <h2 className="font-[family-name:var(--font-display)] text-xl font-bold tracking-tight sm:text-2xl">{s.title}</h2>
              <div className="mt-3 space-y-3 text-base leading-relaxed text-[var(--muted)]">
                {s.body.map((para) => {
                  const [before, after] = para.split("{email}");
                  return (
                    <p key={para}>
                      {before}
                      {after !== undefined && (
                        <>
                          <a href={`mailto:${email}`} className="font-semibold text-[var(--fg)] underline underline-offset-4 hover:text-[var(--accent-ink)]">
                            {email}
                          </a>
                          {after}
                        </>
                      )}
                    </p>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </PageMotion>
  );
}
