import type { CvCopy, CvExperienceItem, CvProject } from "@/types/cv";

/**
 * CV en documento (/cv, /en/cv y sus PDF).
 *
 * Pensado para enviarse: hoja clara que se imprime bien y que los ATS leen como
 * texto, dos páginas, y evidencia antes que adjetivos (resultados con cifras
 * reales arriba, viñetas de logro en cada rol). Todo sale de los mismos campos
 * del sitio, así que al actualizar un caso o un rol el CV cambia con él; solo el
 * resumen y la lista de casos destacados viven en `cvDocument`.
 */

export type CvDocLabels = {
  summary: string;
  selected: string;
  experience: string;
  independent: string;
  earlier: string;
  skills: string;
  education: string;
  languages: string;
  viewCase: string;
  bookCall: string;
};

export type CvDocData = {
  header: CvCopy["header"];
  location: string;
  summary: string;
  selected: Array<Pick<CvProject, "slug" | "title" | "description" | "highlight" | "impact"> & { url: string }>;
  roles: CvExperienceItem[];
  earlier: CvExperienceItem[];
  independent: CvExperienceItem[];
  skills: CvCopy["coreSkills"];
  tools: CvCopy["tools"];
  education: string[];
  languages: CvCopy["languages"];
  githubUrl?: string;
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="cvd-section">
      <h2 className="cvd-h2">{title}</h2>
      {children}
    </section>
  );
}

function bare(url: string) {
  return url.replace(/^https?:\/\//, "").replace(/^www\./, "www.").replace(/\?.*$/, "").replace(/\/$/, "");
}

function Role({ item, bullets = 6 }: { item: CvExperienceItem; bullets?: number }) {
  const highlights = (item.highlights ?? []).slice(0, bullets);
  return (
    <article className="cvd-role">
      <div className="cvd-role-head">
        <h3 className="cvd-role-title">
          {item.role}
          {item.company ? <span className="cvd-role-company"> · {item.company}</span> : null}
        </h3>
        <span className="cvd-role-period">{item.period}</span>
      </div>
      {highlights.length ? (
        <ul className="cvd-bullets">
          {highlights.map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ul>
      ) : (
        <p className="cvd-role-desc">{item.description}</p>
      )}
    </article>
  );
}

export function CvPrintView({ data, labels }: { data: CvDocData; labels: CvDocLabels }) {
  const h = data.header;
  const contact: Array<{ label: string; url?: string }> = [
    { label: data.location },
    ...h.contactLinks.map((l) => ({ label: l.label, url: l.url })),
    ...(data.githubUrl ? [{ label: bare(data.githubUrl), url: data.githubUrl }] : []),
  ];

  return (
    <div className="cv-print-scope">
      <div className="cvd-page">
        <header className="cvd-header">
          <div className="cvd-header-text">
            {/* <p>, no <h1>: /cv ya tiene su h1 en la cabecera de pantalla. */}
            <p className="cvd-name">
              {h.nameLine1} {h.nameLine2}
            </p>
            <p className="cvd-role-line">
              <strong>{h.role}</strong>
              {h.specialties?.length ? <span> · {h.specialties.join(" · ")}</span> : null}
            </p>
            {h.promise ? <p className="cvd-promise">{h.promise}</p> : null}
            <p className="cvd-contact">
              {contact.map((c, i) => (
                <span key={c.label}>
                  {i > 0 ? <span className="cvd-sep" aria-hidden="true"> · </span> : null}
                  {c.url ? (
                    <a href={c.url} target="_blank" rel="noopener noreferrer">
                      {c.label}
                    </a>
                  ) : (
                    c.label
                  )}
                </span>
              ))}
              {h.bookingUrl ? (
                <span>
                  <span className="cvd-sep" aria-hidden="true"> · </span>
                  <a href={h.bookingUrl} target="_blank" rel="noopener noreferrer">
                    {labels.bookCall}: {bare(h.bookingUrl)}
                  </a>
                </span>
              ) : null}
            </p>
          </div>
          <div className="cvd-photo">
            {/* eslint-disable-next-line @next/next/no-img-element -- documento de impresión:
                next/image añade wrappers y sizes responsivos que no aplican al PDF. */}
            <img src={h.image} alt="" />
          </div>
        </header>

        <Section title={labels.summary}>
          <p className="cvd-summary">{data.summary}</p>
        </Section>

        {data.selected.length ? (
          <Section title={labels.selected}>
            <div className="cvd-cases">
              {data.selected.map((p) => (
                <article key={p.slug} className="cvd-case">
                  <h3 className="cvd-case-title">
                    <a href={p.url} target="_blank" rel="noopener noreferrer">
                      {p.title}
                    </a>
                    {p.highlight ? <span className="cvd-tag">{p.highlight}</span> : null}
                  </h3>
                  {p.impact?.length ? (
                    <ul className="cvd-metrics">
                      {p.impact.slice(0, 3).map((m) => (
                        <li key={m.label}>
                          <strong>{m.value}</strong> {m.label}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="cvd-case-desc">{p.description}</p>
                  )}
                </article>
              ))}
            </div>
          </Section>
        ) : null}

        <Section title={labels.experience}>
          {data.roles.map((r) => (
            <Role key={`${r.company}-${r.period}`} item={r} />
          ))}
          {data.earlier.length ? (
            <p className="cvd-earlier">
              <strong>{labels.earlier}:</strong>{" "}
              {data.earlier.map((e, i) => (
                <span key={`${e.company}-${e.period}`}>
                  {i > 0 ? " · " : ""}
                  {e.role}, {e.company} ({e.period})
                </span>
              ))}
            </p>
          ) : null}
        </Section>

        {data.independent.length ? (
          <Section title={labels.independent}>
            {data.independent.map((r) => (
              <Role key={`${r.company}-${r.period}`} item={r} bullets={5} />
            ))}
          </Section>
        ) : null}

        <Section title={labels.skills}>
          <dl className="cvd-skills">
            {[...data.skills, ...data.tools].map((g) => (
              <div key={g.category} className="cvd-skill-row">
                <dt>{g.category}</dt>
                <dd>{g.items.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <div className="cvd-two">
          <Section title={labels.education}>
            <ul className="cvd-plain">
              {data.education.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </Section>
          <Section title={labels.languages}>
            <ul className="cvd-plain">
              {data.languages.map((l) => (
                <li key={l.name}>
                  {l.name}: {l.level}
                </li>
              ))}
            </ul>
          </Section>
        </div>
      </div>
    </div>
  );
}
