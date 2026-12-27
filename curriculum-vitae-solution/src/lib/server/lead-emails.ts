/* eslint-disable no-restricted-syntax --
 * Los clientes de correo (Gmail, Outlook) no soportan var(--token): los colores van
 * en hex, copiados de los tokens oscuros de src/app/globals.css. Igual que las
 * imágenes OG.
 */
import { getCv } from "@/lib/cv";
import type { Locale } from "@/lib/i18n";

/**
 * Correos de marca jsburbano (docs/BRAND.md).
 *
 * Se arman en el código y no con Templates de Resend: quedan versionados con el
 * sitio, se prueban con Vitest y toman la marca, la frase y la agenda (Cal.com) de
 * `cv-copy.json`, así que no hay dos fuentes de verdad.
 *
 * HTML de email: tablas y estilos en línea, porque Gmail y Outlook ignoran
 * `<style>` y CSS moderno. Cada correo lleva también su versión en texto.
 */

export type LeadEmailInput = {
  serviceLabel: string;
  name: string;
  email: string;
  company?: string;
  budget?: string;
  timeline?: string;
  source?: string;
  ref?: string;
  message: string;
  at: string;
};

export type EmailContent = { subject: string; html: string; text: string };

const C = {
  bg: "#050505",
  card: "#111111",
  border: "#262626",
  fg: "#f5f5f5",
  muted: "#a3a3a3",
  accent: "#ccff00",
  accentFg: "#0a0a0a",
};

/** Escapa texto del usuario antes de meterlo en HTML. */
export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function brand(lang: Locale = "es") {
  const h = getCv(lang).header;
  return {
    name: h.brand ?? "jsburbano",
    person: `${cap(h.nameLine1)} ${cap(h.nameLine2)}`,
    role: h.role ?? "AI Product Engineer",
    promise: h.promise ?? "",
    booking: h.bookingUrl,
    site: "https://www.jsburbano.dev",
  };
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

/** "22 dic 2026, 5:00 p. m." en hora de Colombia: legible en el celular. */
export function formatBogota(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(d);
}

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}

function layout(preheader: string, body: string, lang: Locale = "es"): string {
  const b = brand(lang);
  return `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><title>${escapeHtml(b.name)}</title></head>
<body style="margin:0;padding:0;background:${C.bg};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg};">
<tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:${C.fg};">
<tr><td style="padding:0 0 24px;">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="background:${C.accent};color:${C.accentFg};font-weight:800;font-size:14px;line-height:1;padding:8px 7px;border-radius:6px;">JS</td>
<td style="padding-left:10px;font-weight:700;font-size:18px;letter-spacing:-0.3px;">${escapeHtml(b.name)}</td>
</tr></table>
</td></tr>
<tr><td style="background:${C.card};border:1px solid ${C.border};border-radius:16px;padding:28px;">
${body}
</td></tr>
<tr><td style="padding:20px 4px 0;font-size:12px;line-height:1.6;color:${C.muted};">
${escapeHtml(b.person)} · ${escapeHtml(b.role)}<br>
${escapeHtml(b.promise)}<br>
<a href="${b.site}" style="color:${C.accent};text-decoration:none;">jsburbano.dev</a>
</td></tr>
</table>
</td></tr>
</table>
</body></html>`;
}

function row(label: string, value: string): string {
  return `<tr>
<td style="padding:6px 12px 6px 0;font-size:13px;color:${C.muted};vertical-align:top;white-space:nowrap;">${escapeHtml(label)}</td>
<td style="padding:6px 0;font-size:14px;color:${C.fg};vertical-align:top;">${escapeHtml(value)}</td>
</tr>`;
}

function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0 4px;"><tr>
<td style="background:${C.accent};border-radius:999px;"><a href="${href}" style="display:inline-block;padding:12px 22px;font-size:14px;font-weight:700;color:${C.accentFg};text-decoration:none;">${escapeHtml(label)}</a></td>
</tr></table>`;
}

function messageBlock(message: string): string {
  return `<div style="margin-top:16px;padding:16px;border-left:3px solid ${C.accent};background:${C.bg};border-radius:8px;font-size:14px;line-height:1.6;color:${C.fg};white-space:pre-wrap;">${escapeHtml(message)}</div>`;
}

/** Aviso a Jhoan: todo el lead de un vistazo, y "Responder" le escribe al cliente. */
export function leadNotificationEmail(lead: LeadEmailInput): EmailContent {
  const details: Array<[string, string]> = [
    ["Servicio", lead.serviceLabel],
    ["Nombre", lead.name],
    ["Email", lead.email],
    ["Empresa", lead.company || "—"],
    ["Presupuesto", lead.budget || "no indicado"],
    ["Plazo", lead.timeline || "no indicado"],
    ["Llegó por", `${lead.source || "no indicado"}${lead.ref ? ` (${lead.ref})` : ""}`],
    ["Recibido", formatBogota(lead.at)],
  ];

  const subject = `Solicitud: ${lead.serviceLabel} — ${lead.name}${lead.budget ? ` · ${lead.budget}` : ""}`;

  const html = layout(
    `${lead.name} pidió ${lead.serviceLabel}`,
    `<p style="margin:0 0 4px;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:${C.accent};">Nueva solicitud</p>
<h1 style="margin:0 0 20px;font-size:22px;line-height:1.3;">${escapeHtml(lead.serviceLabel)}</h1>
<table role="presentation" cellpadding="0" cellspacing="0">${details.map(([l, v]) => row(l, v)).join("")}</table>
${messageBlock(lead.message)}
${button(`mailto:${encodeURIComponent(lead.email)}`, `Responder a ${firstName(lead.name)}`)}`,
  );

  const text = [...details.map(([l, v]) => `${(l + ":").padEnd(13)} ${v}`), "", lead.message].join("\n");

  return { subject, html, text };
}

/**
 * Confirmación al cliente: que sepa que llegó y qué pasa ahora. Va en el idioma
 * en que llenó el formulario; el aviso a Jhoan siempre en español.
 */
export function leadConfirmationEmail(lead: LeadEmailInput, lang: Locale = "es"): EmailContent {
  if (lang === "en") return leadConfirmationEmailEn(lead);
  const b = brand();
  const name = firstName(lead.name);
  const subject = `Recibí tu solicitud · ${b.name}`;

  const bookingHtml = b.booking
    ? `<p style="margin:24px 0 0;font-size:15px;line-height:1.6;">¿Prefieres hablarlo directamente? Agenda 30 minutos conmigo:</p>
${button(b.booking, "Agendar 30 min")}`
    : "";

  const html = layout(
    `Recibí tu solicitud de ${lead.serviceLabel}. Te respondo personalmente.`,
    `<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;">Hola ${escapeHtml(name)}, recibí tu solicitud.</h1>
<p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:${C.fg};">Gracias por escribirme sobre <strong>${escapeHtml(lead.serviceLabel)}</strong>. Voy a leer tu mensaje con calma y te respondo personalmente con una propuesta o con las preguntas concretas que necesito para dártela.</p>
<p style="margin:0;font-size:15px;line-height:1.6;color:${C.muted};">Esto es lo que me enviaste:</p>
${messageBlock(lead.message)}
${bookingHtml}
<p style="margin:24px 0 0;font-size:15px;line-height:1.6;">${escapeHtml(b.person)}</p>`,
  );

  const text = [
    `Hola ${name}, recibí tu solicitud.`,
    "",
    `Gracias por escribirme sobre ${lead.serviceLabel}. Voy a leer tu mensaje con calma y te respondo personalmente con una propuesta o con las preguntas concretas que necesito para dártela.`,
    "",
    "Esto es lo que me enviaste:",
    lead.message,
    ...(b.booking ? ["", `¿Prefieres hablarlo directamente? Agenda 30 minutos: ${b.booking}`] : []),
    "",
    b.person,
    `${b.role} · ${b.site}`,
  ].join("\n");

  return { subject, html, text };
}

/** Confirmación al cliente en inglés (formulario enviado desde `/en`). */
export function leadConfirmationEmailEn(lead: LeadEmailInput): EmailContent {
  const b = brand("en");
  const name = firstName(lead.name);
  const subject = `I got your request · ${b.name}`;

  const bookingHtml = b.booking
    ? `<p style="margin:24px 0 0;font-size:15px;line-height:1.6;">Rather talk it through? Book 30 minutes with me:</p>
${button(b.booking, "Book 30 min")}`
    : "";

  const html = layout(
    `I got your request for ${lead.serviceLabel}. I'll reply personally.`,
    `<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;">Hi ${escapeHtml(name)}, I got your request.</h1>
<p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:${C.fg};">Thanks for writing to me about <strong>${escapeHtml(lead.serviceLabel)}</strong>. I'll read your message carefully and reply personally with a proposal or with the specific questions I need answered to put one together.</p>
<p style="margin:0;font-size:15px;line-height:1.6;color:${C.muted};">Here's what you sent me:</p>
${messageBlock(lead.message)}
${bookingHtml}
<p style="margin:24px 0 0;font-size:15px;line-height:1.6;">${escapeHtml(b.person)}</p>`,
    "en",
  );

  const text = [
    `Hi ${name}, I got your request.`,
    "",
    `Thanks for writing to me about ${lead.serviceLabel}. I'll read your message carefully and reply personally with a proposal or with the specific questions I need answered to put one together.`,
    "",
    "Here's what you sent me:",
    lead.message,
    ...(b.booking ? ["", `Rather talk it through? Book 30 minutes: ${b.booking}`] : []),
    "",
    b.person,
    `${b.role} · ${b.site}/en`,
  ].join("\n");

  return { subject, html, text };
}

/** Bienvenida a quien se suscribe al blog. */
export function subscribeWelcomeEmail(lang: Locale = "es"): EmailContent {
  if (lang === "en") return subscribeWelcomeEmailEn();
  const b = brand();
  const subject = `Te suscribiste a las notas de ${b.name}`;
  const html = layout(
    "Gracias por suscribirte. Te escribo cuando publique algo nuevo.",
    `<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;">Gracias por suscribirte.</h1>
<p style="margin:0 0 12px;font-size:15px;line-height:1.6;">Te escribo cuando publique una nota nueva sobre AI aplicada, pagos y mobile en producción. Pocas veces y solo cuando valga la pena.</p>
${button(`${b.site}/blog`, "Leer las notas")}
<p style="margin:20px 0 0;font-size:12px;line-height:1.6;color:${C.muted};">Si no te suscribiste tú, ignora este correo o respóndelo y te saco de la lista.</p>`,
  );
  const text = [
    "Gracias por suscribirte.",
    "",
    "Te escribo cuando publique una nota nueva sobre AI aplicada, pagos y mobile en producción. Pocas veces y solo cuando valga la pena.",
    `Notas: ${b.site}/blog`,
    "",
    "Si no te suscribiste tú, ignora este correo o respóndelo y te saco de la lista.",
    "",
    b.person,
  ].join("\n");
  return { subject, html, text };
}

/** Bienvenida en inglés (suscripción desde `/en/blog`). */
export function subscribeWelcomeEmailEn(): EmailContent {
  const b = brand("en");
  const subject = `You subscribed to ${b.name}'s notes`;
  const html = layout(
    "Thanks for subscribing. I'll write when I publish something new.",
    `<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;">Thanks for subscribing.</h1>
<p style="margin:0 0 12px;font-size:15px;line-height:1.6;">I'll write when I publish a new note on applied AI, payments and mobile in production. Rarely, and only when it's worth it.</p>
${button(`${b.site}/en/blog`, "Read the notes")}
<p style="margin:20px 0 0;font-size:12px;line-height:1.6;color:${C.muted};">If you didn't subscribe, ignore this email or reply to it and I'll take you off the list.</p>`,
    "en",
  );
  const text = [
    "Thanks for subscribing.",
    "",
    "I'll write when I publish a new note on applied AI, payments and mobile in production. Rarely, and only when it's worth it.",
    `Notes: ${b.site}/en/blog`,
    "",
    "If you didn't subscribe, ignore this email or reply to it and I'll take you off the list.",
    "",
    b.person,
  ].join("\n");
  return { subject, html, text };
}
