import { z } from "zod";
import { getCv } from "@/lib/cv";
import { clientIp, fetchWithTimeout, isHoneypotFilled, isTooFast, rateLimit } from "@/lib/server/guard";
import { leadConfirmationEmail, leadNotificationEmail } from "@/lib/server/lead-emails";

/**
 * Recepción de solicitudes de servicio.
 *
 * Antes escribía los leads en `.data/leads.jsonl` con `fs`. En Vercel el
 * filesystem es de solo lectura fuera de /tmp, así que en producción SIEMPRE
 * devolvía 500 y el lead se perdía — verificado contra www.jsburbano.dev el
 * 2026-08-05: `{"error":"No se pudo persistir"}`. Y aunque hubiera escrito, en
 * un runtime efímero el archivo desaparece en el siguiente arranque en frío.
 *
 * Ahora el lead sale del servidor por un canal configurable, sin tocar disco:
 *
 *   1. RESEND_API_KEY + LEADS_TO_EMAIL  -> email vía la API de Resend: aviso a
 *      Jhoan y confirmación de marca al cliente (src/lib/server/lead-emails.ts)
 *   2. LEADS_WEBHOOK_URL                -> POST del JSON (Zapier, Make, n8n, Slack)
 *   3. ninguno                          -> 503 con `code: "unconfigured"`
 *
 * El caso 3 no es un fallo silencioso: el formulario lo detecta y ofrece un
 * `mailto:` con el mensaje ya redactado, así que la solicitud llega igual
 * mientras no haya credenciales configuradas.
 */

export const NOT_SURE_ID = "not-sure";

export const bodySchema = z.object({
  serviceId: z.string().min(1),
  name: z.string().min(2).max(120),
  email: z.string().email().max(200),
  company: z.string().max(120).optional(),
  /** Rango de presupuesto: permite triar sin gastar una ronda de correos. */
  budget: z.string().max(60).optional(),
  /** Plazo deseado. El otro calificador que decide si el proyecto es viable. */
  timeline: z.string().max(60).optional(),
  message: z.string().min(10).max(8000),
  /** "¿Cómo llegaste aquí?": atribución que no depende del consentimiento de Clarity. */
  source: z.string().max(60).optional(),
  /** Superficie que trajo al lead (`?ref=case_mesa-lista`, `demo_tatami-pass`…). */
  ref: z.string().max(80).optional(),
  /** Idioma de la página que envió el formulario: decide el idioma de la confirmación al cliente. */
  lang: z.enum(["es", "en"]).optional(),
});

type Lead = z.infer<typeof bodySchema> & { at: string; serviceLabel: string };

function renderText(lead: Lead): string {
  return [
    `Servicio:     ${lead.serviceLabel} (${lead.serviceId})`,
    `Nombre:       ${lead.name}`,
    `Email:        ${lead.email}`,
    `Empresa:      ${lead.company || "—"}`,
    `Presupuesto:  ${lead.budget || "no indicado"}`,
    `Plazo:        ${lead.timeline || "no indicado"}`,
    `Llegó por:    ${lead.source || "no indicado"}${lead.ref ? ` (${lead.ref})` : ""}`,
    `Recibido:     ${lead.at}`,
    "",
    lead.message,
  ].join("\n");
}

async function resendSend(key: string, payload: Record<string, unknown>): Promise<void> {
  const res = await fetchWithTimeout("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Resend respondió ${res.status}`);
}

/** `clientServiceLabel`: nombre del servicio en el idioma del cliente, para su confirmación. */
async function sendWithResend(lead: Lead, clientServiceLabel: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.LEADS_TO_EMAIL;
  if (!key || !to) return false;
  const from = process.env.LEADS_FROM_EMAIL ?? "Solicitudes <onboarding@resend.dev>";

  // 1. El aviso a Jhoan es la entrega del lead: si falla, la solicitud falla.
  const notice = leadNotificationEmail(lead);
  await resendSend(key, { from, to: [to], reply_to: lead.email, ...notice });

  // 2. La confirmación al cliente es cortesía: si falla, el lead ya llegó y no
  //    se le muestra un error a quien sí envió bien. Sus respuestas van a Jhoan.
  try {
    const lang = lead.lang ?? "es";
    const confirmation = leadConfirmationEmail({ ...lead, serviceLabel: clientServiceLabel }, lang);
    await resendSend(key, { from, to: [lead.email], reply_to: to, ...confirmation });
  } catch (err) {
    console.error("[service-request] confirmación al cliente no enviada", err);
  }
  return true;
}

async function sendWithWebhook(lead: Lead): Promise<boolean> {
  const url = process.env.LEADS_WEBHOOK_URL;
  if (!url) return false;

  const res = await fetchWithTimeout(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind: "service-request", ...lead, text: renderText(lead) }),
  });
  if (!res.ok) throw new Error(`Webhook respondió ${res.status}`);
  return true;
}

export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return Response.json({ error: "JSON inválido" }, { status: 400 });
  }

  if (!rateLimit(`service-request:${clientIp(req)}`)) {
    return Response.json({ error: "Demasiadas solicitudes. Intenta en unos minutos.", code: "rate_limited" }, { status: 429 });
  }

  if (json && typeof json === "object") {
    const body = json as Record<string, unknown>;
    // Un bot recibe un 200 sin entregar nada: no se le da señal para reintentar.
    if (isHoneypotFilled(body)) return Response.json({ ok: true });
    if (isTooFast(body)) {
      return Response.json({ error: "Envío demasiado rápido. Revisa los datos y vuelve a enviar.", code: "too_fast" }, { status: 429 });
    }
  }


  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ error: "Datos inválidos", details: parsed.error.flatten() }, { status: 422 });
  }

  const services = getCv().services;
  // "not-sure": el visitante no sabe qué servicio necesita. Es un lead válido.
  const service =
    parsed.data.serviceId === NOT_SURE_ID
      ? { title: "Por definir (pide orientación)" }
      : services.find((s) => s.id === parsed.data.serviceId);
  if (!service) {
    return Response.json({ error: "Servicio no válido" }, { status: 422 });
  }

  // La confirmación al cliente lleva el nombre del servicio en su idioma; el aviso
  // a Jhoan, siempre en español.
  const clientServiceLabel =
    parsed.data.lang === "en"
      ? parsed.data.serviceId === NOT_SURE_ID
        ? "To be defined (asking for guidance)"
        : (getCv("en").services.find((s) => s.id === parsed.data.serviceId)?.title ?? service.title)
      : service.title;

  const lead: Lead = { ...parsed.data, at: new Date().toISOString(), serviceLabel: service.title };

  try {
    const delivered = (await sendWithResend(lead, clientServiceLabel)) || (await sendWithWebhook(lead));
    if (!delivered) {
      // Sin canal configurado. Se responde explícito para que el formulario
      // ofrezca el mailto en vez de tragarse la solicitud.
      console.error("[service-request] sin canal de entrega configurado; lead NO entregado", {
        serviceId: lead.serviceId,
      });
      return Response.json({ error: "Canal de contacto no configurado", code: "unconfigured" }, { status: 503 });
    }
  } catch (err) {
    console.error("[service-request] fallo al entregar el lead", err);
    return Response.json({ error: "No se pudo entregar la solicitud", code: "delivery_failed" }, { status: 502 });
  }

  return Response.json({ ok: true });
}
