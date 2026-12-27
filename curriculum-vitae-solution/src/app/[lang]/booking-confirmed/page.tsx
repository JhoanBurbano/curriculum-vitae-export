import type { Metadata } from "next";
import Link from "next/link";
import { PageMotion } from "@/providers/page-motion";
import { Eyebrow } from "@/components/ui/eyebrow";
import { BookingConfirmedTracker } from "@/components/booking-confirmed-tracker";
import { assertLocale, getDictionary, localizeHref } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lang = assertLocale((await params).lang);
  const t = getDictionary(lang).bookingConfirmed;
  return {
    ...pageMetadata(lang, "/booking-confirmed", { title: t.metaTitle, description: t.metaDescription }),
    // Página de llegada tras agendar: no tiene sentido en buscadores.
    robots: { index: false, follow: false },
  };
}

/**
 * Llegada tras agendar una reunión. La agenda redirige aquí al confirmar y la
 * página registra `booking_completed`, la conversión real del sitio.
 */
export default async function BookingConfirmedPage({ params }: Props) {
  const lang = assertLocale((await params).lang);
  const t = getDictionary(lang).bookingConfirmed;

  return (
    <PageMotion>
      <BookingConfirmedTracker />
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
        <Eyebrow>{t.eyebrow}</Eyebrow>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight sm:text-5xl">{t.title}</h1>
        <p className="mt-6 text-lg leading-relaxed text-[var(--muted)]">{t.lead}</p>
        <h2 className="mt-12 font-[family-name:var(--font-display)] text-xl font-bold tracking-tight sm:text-2xl">{t.nextTitle}</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-base leading-relaxed text-[var(--muted)]">
          {t.nextSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <div className="mt-12 flex flex-wrap gap-3">
          <Link
            href={localizeHref(lang, "/projects")}
            className="inline-flex items-center rounded-full bg-[var(--fg)] px-5 py-3 text-sm font-semibold text-[var(--bg)] transition-opacity duration-250 ease-out-expo hover:opacity-85"
          >
            {t.casesCta}
          </Link>
          <Link
            href={localizeHref(lang, "/")}
            className="inline-flex items-center rounded-full border border-[var(--border)] px-5 py-3 text-sm font-semibold transition-colors duration-250 ease-out-expo hover:border-[var(--fg)]"
          >
            {t.homeCta}
          </Link>
        </div>
      </div>
    </PageMotion>
  );
}
