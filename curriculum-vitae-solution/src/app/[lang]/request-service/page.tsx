import type { Metadata } from "next";
import { PageMotion } from "@/providers/page-motion";
import { ServiceRequestForm } from "@/components/service-request-form";
import { RequestServiceAside } from "@/components/request-service-aside";
import { getCv } from "@/lib/cv";
import { Eyebrow } from "@/components/ui/eyebrow";
import { ClarityTrackedAnchor } from "@/components/clarity-tracked-anchor";
import { assertLocale, getDictionary } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { bookingHref } from "@/lib/booking";

type Props = {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ service?: string | string[]; ref?: string | string[] }>;
};

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const lang = assertLocale((await params).lang);
  const t = getDictionary(lang).request;
  return pageMetadata(lang, "/request-service", { title: t.metaTitle, description: t.metaDescription });
}

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function RequestServicePage({ params, searchParams }: Props) {
  const lang = assertLocale((await params).lang);
  const t = getDictionary(lang).request;
  const sp = await searchParams;
  const c = getCv(lang);
  const contactEmail =
    c.header.contactLinks.find((l) => l.url.startsWith("mailto:"))?.url.replace("mailto:", "") ?? "";
  return (
    <PageMotion>
      <div className="border-b border-[var(--border)] bg-[var(--surface)]/35">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <Eyebrow>{t.eyebrow}</Eyebrow>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight sm:text-5xl">{t.title}</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
            {t.intro}
          </p>
          {c.header.bookingUrl && (
            <p className="mt-4 text-sm text-[var(--muted)]">
              {t.preferTalk}{" "}
              <ClarityTrackedAnchor
                href={bookingHref(c.header.bookingUrl, "request_page")}
                target="_blank"
                rel="noopener noreferrer"
                clarityEventOnClick="booking_clicked"
                legacyEvent="request_page_booking_clicked"
                clarityTags={{ booking_surface: "request_page" }}
                className="font-semibold text-[var(--accent-ink)] underline-offset-4 hover:underline"
              >
                {t.booking}
              </ClarityTrackedAnchor>
            </p>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5 lg:order-2">
            <RequestServiceAside packs={c.servicePacks} lang={lang} />
          </div>
          <div className="lg:col-span-7 lg:order-1">
            <ServiceRequestForm
              services={c.services}
              contactEmail={contactEmail}
              defaultService={first(sp.service)}
              leadRef={first(sp.ref).slice(0, 80)}
              packIds={c.servicePacks.map((p) => p.requestServiceId)}
              bookingUrl={c.header.bookingUrl}
            />
          </div>
        </div>
      </div>
    </PageMotion>
  );
}
