"use client";

import { type ReactElement } from "react";
import type { CvCopy } from "@/types/cv";

/** Misma data que portfolio-export + soft skills; sin export print (PDF vía FAB). */

function CvSectionTitle({ title }: { title: string }) {
  return (
    <h2 className="cv-section-title">
      <span className="cv-section-title-text">{title}</span>
      <span className="cv-section-title-line" />
    </h2>
  );
}

function renderContactLine(line: string, links: CvCopy["header"]["contactLinks"]): (string | ReactElement)[] {
  const parts: (string | ReactElement)[] = [];
  let rest = line;
  for (const link of links) {
    const i = rest.indexOf(link.label);
    if (i === -1) continue;
    if (i > 0) parts.push(rest.slice(0, i));
    parts.push(
      <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
        {link.label}
      </a>,
    );
    rest = rest.slice(i + link.label.length);
  }
  if (rest) parts.push(rest);
  return parts;
}

function CvHeader({ data }: { data: CvCopy["header"] }) {
  const contactParts = renderContactLine(data.contactLine, data.contactLinks);
  return (
    <header className="cv-header">
      {/* §3: una identidad, y las especialidades subordinadas. Antes esta línea
          encadenaba "AI Product Engineer | Prompt Engineer | Multi-Agent | Fintech"
          y cuatro identidades compitiendo se leen como ninguna. */}
      <p className="cv-header-subtitle">
        {data.role ?? "AI Product Engineer"}
        {data.specialties?.length ? <span className="cv-header-specialties"> · {data.specialties.join(" · ")}</span> : null}
      </p>
      <div className="cv-header-name-block">
        {/* <p>, no <h1>: /cv ya tiene su h1 en la cabecera de pantalla y una
            página con dos h1 confunde a lectores de pantalla y buscadores. */}
        <p className="cv-header-name">
          <span className="cv-header-name-line1">{data.nameLine1}</span>
          <span className="cv-header-name-line2">{data.nameLine2}</span>
        </p>
        <div className="cv-header-photo">
          {/* eslint-disable-next-line @next/next/no-img-element -- Vista de impresión:
              next/image inyecta su propio wrapper y sizes responsivos, que en @media print
              y al exportar a PDF no aplican y estorban. Aquí una <img> plana es lo correcto. */}
          <img src={data.image} alt="" />
        </div>
      </div>
      <p className="cv-header-contact">
        {contactParts.map((part, i) => (typeof part === "string" ? <span key={i}>{part}</span> : part))}
      </p>
    </header>
  );
}

function CvProfessionalSummary({ text }: { text: string }) {
  return (
    <section className="cv-section">
      <CvSectionTitle title="PROFESSIONAL SUMMARY" />
      <p className="cv-summary-text">{text}</p>
    </section>
  );
}

function CvSoftSkills({ items }: { items: string[] }) {
  if (!items.length) return null;
  return (
    <section className="cv-section">
      <CvSectionTitle title="SOFT SKILLS" />
      <div className="cv-skills-grid">
        <div className="cv-skill-box cv-skill-box-full">
          <span className="cv-skill-box-items">{items.join(" · ")}</span>
        </div>
      </div>
    </section>
  );
}

/**
 * Rejilla de dos columnas para cualquier número de grupos.
 *
 * El render anterior era 4 en rejilla + 1 a ancho completo y descartaba en
 * silencio el resto. Con las capacidades en 5 grupos y las herramientas en 7 eso
 * borraba del CV justamente Fintech y las pasarelas de pago.
 */
function CvBoxGrid({ title, groups }: { title: string; groups: CvCopy["coreSkills"] }) {
  if (!groups.length) return null;
  const odd = groups.length % 2 === 1;
  return (
    <section className="cv-section">
      <CvSectionTitle title={title} />
      <div className="cv-skills-grid">
        {groups.map((box, i) => (
          <div
            key={box.category}
            className={`cv-skill-box${odd && i === groups.length - 1 ? " cv-skill-box-full" : ""}`}
          >
            <span className="cv-skill-box-title">{box.category}</span>
            <span className="cv-skill-box-items">{box.items.join(", ")}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function CvExperience({ title, items }: { title: string; items: CvCopy["experience"] }) {
  if (!items.length) return null;
  return (
    <section className="cv-section">
      <CvSectionTitle title={title} />
      <ul className="cv-experience-list">
        {items.map((item, i) => (
          <li key={i} className="cv-experience-item">
            <div className="cv-experience-head">
              <span className="cv-experience-role">
                {item.roleEn ?? item.role}
                {item.company ? (
                  item.companyUrl ? (
                    <>
                      {" "}
                      @{" "}
                      <a href={item.companyUrl} target="_blank" rel="noopener noreferrer">
                        {item.company}
                      </a>
                    </>
                  ) : (
                    <> @ {item.company}</>
                  )
                ) : null}
              </span>
              <span className="cv-experience-period">
                {item.period}
                {item.location ? ` | ${item.location}` : ""}
              </span>
            </div>
            {/* §22: el CV va íntegro en inglés; el sitio, en español. */}
            <p className="cv-experience-desc">{item.descriptionEn ?? item.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function CvFooterWithEduLang({
  footerLinks,
  education,
  languages,
}: Pick<CvCopy, "footerLinks" | "education" | "languages">) {
  return (
    <footer className="cv-footer">
      <div className="cv-footer-links">
        {footerLinks.map((link, i) => (
          <span key={link.url} className="cv-footer-link-wrap">
            {i > 0 && (
              <span className="cv-footer-sep" aria-hidden="true">
                ♦
              </span>
            )}
            <a href={link.url} target="_blank" rel="noopener noreferrer" className="cv-footer-link">
              {link.label}
            </a>
          </span>
        ))}
      </div>
      <div className="cv-footer-bottom">
        <div className="cv-footer-education">
          <span className="cv-footer-subtitle">EDUCATION</span>
          <ul className="cv-footer-list">
            {education.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </div>
        <div className="cv-footer-languages">
          <span className="cv-footer-subtitle">LANGUAGES</span>
          <ul className="cv-footer-list">
            {languages.map((lang, i) => (
              <li key={i}>
                {lang.name} ({lang.level})
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}

export type CvPrintPayload = Pick<
  CvCopy,
  | "header"
  | "professionalSummary"
  | "softSkills"
  | "coreSkills"
  | "tools"
  | "footerLinks"
  | "education"
  | "languages"
> & {
  /** Empleo. */
  experience: CvCopy["experience"];
  /** Producto propio e I+D, en su propio bloque (§18). */
  independent: CvCopy["experience"];
};

export function CvPrintView({ data }: { data: CvPrintPayload }) {
  return (
    <div className="cv-print-scope">
      <div className="cv-page-wrap">
        <CvHeader data={data.header} />
        <CvProfessionalSummary text={data.professionalSummary} />
        <CvSoftSkills items={data.softSkills} />
        <CvBoxGrid title="CORE SKILLS" groups={data.coreSkills} />
        <CvBoxGrid title="TOOLS" groups={data.tools} />
        <CvExperience title="LAST PROFESSIONAL EXPERIENCE" items={data.experience} />
        {/* §18/§32: el CV separa empleo de producto propio igual que el sitio.
            Si los dos documentos se contradicen, el que pierde credibilidad es el
            candidato, no el documento. */}
        <CvExperience title="INDEPENDENT PRODUCTS & AI R&D" items={data.independent} />
        <CvFooterWithEduLang footerLinks={data.footerLinks} education={data.education} languages={data.languages} />
      </div>
    </div>
  );
}
