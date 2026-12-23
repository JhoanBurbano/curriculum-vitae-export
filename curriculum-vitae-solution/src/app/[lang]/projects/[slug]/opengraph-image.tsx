/* eslint-disable no-restricted-syntax --
 * Misma excepción que la tarjeta del blog: Satori no resuelve custom properties,
 * así que los colores son literales. Son los tokens del tema oscuro:
 *   #050505 = --bg · #f5f5f5 = --fg · #a3a3a3 = --muted · #262626 = --border
 *   #ccff00 = --accent
 */
import { ImageResponse } from "next/og";
import { getCv } from "@/lib/cv";
import { getAllProjects, getProjectBySlug } from "@/lib/projects";
import { formatPeriod } from "@/lib/format";
import { getDictionary, isLocale } from "@/lib/i18n";

/**
 * Tarjeta social por caso. Antes los casos compartían la tarjeta genérica del
 * sitio: un link a un caso en LinkedIn no decía de qué caso se trataba.
 */
export const alt = "Caso de estudio de Jhoan Burbano";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getAllProjects(getCv()).map((p) => ({ slug: p.slug }));
}

export default async function ProjectOgImage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang: rawLang, slug } = await params;
  const lang = isLocale(rawLang) ? rawLang : "es";
  const t = getDictionary(lang).og;
  const p = getProjectBySlug(getCv(lang), slug);
  const metric = p?.impact?.[0];
  const tags = [p?.category, p?.kind === "mobile" ? "Mobile" : "Web", formatPeriod(p?.year, lang)].filter(Boolean) as string[];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#050505",
          padding: 72,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 40, height: 6, background: "#ccff00" }} />
          {tags.map((t) => (
            <div
              key={t}
              style={{
                color: "#a3a3a3",
                fontSize: 20,
                letterSpacing: 4,
                textTransform: "uppercase",
                border: "1px solid #262626",
                borderRadius: 999,
                padding: "6px 18px",
              }}
            >
              {t}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              color: "#f5f5f5",
              fontSize: p && p.title.length > 40 ? 60 : 76,
              fontWeight: 800,
              lineHeight: 1.04,
              letterSpacing: -2,
              display: "flex",
            }}
          >
            {p?.title ?? t.caseStudy}
          </div>
          {metric && (
            <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
              <div style={{ color: "#ccff00", fontSize: 56, fontWeight: 800 }}>{metric.value}</div>
              <div style={{ color: "#a3a3a3", fontSize: 26 }}>{metric.label}</div>
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ height: 1, background: "#262626" }} />
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ color: "#ccff00", fontSize: 26, fontWeight: 600 }}>Jhoan Burbano</div>
            <div style={{ color: "#a3a3a3", fontSize: 24 }}>{t.caseStudyFooter}</div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
