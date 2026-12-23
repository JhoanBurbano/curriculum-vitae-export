import type { Metadata } from "next";
import { PageMotion } from "@/providers/page-motion";
import { ServiceRequestForm } from "@/components/service-request-form";
import { RequestServiceAside } from "@/components/request-service-aside";
import { getCv } from "@/lib/cv";
import { Eyebrow } from "@/components/ui/eyebrow";
import { ClarityTrackedAnchor } from "@/components/clarity-tracked-anchor";

export const metadata: Metadata = {
  title: "Cuéntame tu proyecto",
  description: "Respuesta en 24–48 h hábiles con preguntas concretas o una propuesta. Alcance por escrito antes de cualquier cobro.",
  alternates: { canonical: "/request-service" },
};

type Props = { searchParams: Promise<{ service?: string | string[]; ref?: string | string[] }> };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function RequestServicePage({ searchParams }: Props) {
  const sp = await searchParams;
  const c = getCv();
  const contactEmail =
    c.header.contactLinks.find((l) => l.url.startsWith("mailto:"))?.url.replace("mailto:", "") ?? "";
  return (
    <PageMotion>
      <div className="border-b border-[var(--border)] bg-[var(--surface)]/35">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
          <Eyebrow>Brief & cotización</Eyebrow>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold tracking-tight sm:text-5xl">Solicitar servicio</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
            Cuéntame qué quieres construir o arreglar. Te respondo en 24–48 h hábiles con preguntas concretas o una propuesta, y el alcance va por escrito antes de cualquier cobro.
          </p>
          {c.header.bookingUrl && (
            <p className="mt-4 text-sm text-[var(--muted)]">
              ¿Prefieres hablarlo?{" "}
              <ClarityTrackedAnchor
                href={c.header.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                clarityEventOnClick="request_page_booking_clicked"
                className="font-semibold text-[var(--accent-ink)] underline-offset-4 hover:underline"
              >
                Agenda 30 min →
              </ClarityTrackedAnchor>
            </p>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5 lg:order-2">
            <RequestServiceAside packs={c.servicePacks} />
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
