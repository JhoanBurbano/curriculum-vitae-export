import { z } from "zod";
import { clientIp, fetchWithTimeout, isHoneypotFilled, isTooFast, rateLimit } from "@/lib/server/guard";
import { subscribeWelcomeEmail } from "@/lib/server/lead-emails";

/**
 * Suscripción al blog.
 *
 * Mismos canales que `/api/service-request` y por el mismo motivo: nada de
 * filesystem, que en Vercel es de solo lectura y efímero.
 *
 *   1. RESEND_API_KEY + LEADS_TO_EMAIL  -> aviso por email de cada suscripción,
 *      bienvenida al suscriptor y, con RESEND_CONTACTS_API_KEY, alta en Resend Contacts
 *   2. SUBSCRIBE_WEBHOOK_URL o LEADS_WEBHOOK_URL -> POST (Buttondown, Sheet, n8n…)
 *   3. ninguno -> 503 con `code: "unconfigured"`
 *
 * No es una lista de correo de verdad: es la vía mínima para no perder a alguien
 * que leyó un post y no está listo para contratar. Cuando el volumen lo pida,
 * el webhook apunta a un proveedor real sin tocar el frontend.
 */

export const bodySchema = z.object({
  email: z.string().email().max(200),
  /** Desde qué post llegó, si aplica: dice qué tema convierte. */
  source: z.string().max(120).optional(),
  /** Idioma del blog desde el que se suscribió: decide el idioma de la bienvenida. */
  lang: z.enum(["es", "en"]).optional(),
});

async function resendPost(key: string, path: string, payload: Record<string, unknown>): Promise<void> {
  const res = await fetchWithTimeout(`https://api.resend.com${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Resend ${path} respondió ${res.status}`);
}

/**
 * Guarda al suscriptor en Resend Contacts para poder enviarle Broadcasts.
 * Crear contactos necesita una key con "Full access"; la de los leads es solo
 * de envío. Por eso usa RESEND_CONTACTS_API_KEY si existe. Sin ella, o si
 * Resend la rechaza, el aviso por email a Jhoan sigue siendo el registro.
 */
async function addContact(email: string, source: string): Promise<void> {
  const key = process.env.RESEND_CONTACTS_API_KEY;
  if (!key) return;
  const segment = process.env.RESEND_SEGMENT_ID;
  try {
    await resendPost(key, "/contacts", {
      email,
      unsubscribed: false,
      ...(segment ? { segments: [{ id: segment }] } : {}),
    });
  } catch (err) {
    console.error("[subscribe] contacto no guardado en Resend", { source, err });
  }
}

async function welcome(key: string, from: string, replyTo: string, email: string, lang: "es" | "en"): Promise<void> {
  try {
    await resendPost(key, "/emails", { from, to: [email], reply_to: replyTo, ...subscribeWelcomeEmail(lang) });
  } catch (err) {
    console.error("[subscribe] bienvenida no enviada", err);
  }
}

export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return Response.json({ error: "JSON inválido" }, { status: 400 });
  }

  if (!rateLimit(`subscribe:${clientIp(req)}`, 3)) {
    return Response.json({ error: "Demasiados intentos. Prueba más tarde.", code: "rate_limited" }, { status: 429 });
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
    return Response.json({ error: "Email inválido" }, { status: 422 });
  }

  const { email, source = "blog", lang = "es" } = parsed.data;
  const at = new Date().toISOString();
  const key = process.env.RESEND_API_KEY;
  const to = process.env.LEADS_TO_EMAIL;
  const webhook = process.env.SUBSCRIBE_WEBHOOK_URL ?? process.env.LEADS_WEBHOOK_URL;

  try {
    if (key && to) {
      const from = process.env.LEADS_FROM_EMAIL ?? "Blog <onboarding@resend.dev>";
      // 1. Aviso a Jhoan: es la entrega; si falla, la suscripción falla.
      await resendPost(key, "/emails", {
        from,
        to: [to],
        subject: `Nueva suscripción al blog: ${email}`,
        text: `Email: ${email}\nOrigen: ${source}\nFecha: ${at}`,
      });
      // 2. Lista en Resend Contacts y bienvenida: cortesía, no bloquean.
      await Promise.allSettled([addContact(email, source), welcome(key, from, to, email, lang)]);
      return Response.json({ ok: true });
    }

    if (webhook) {
      const res = await fetchWithTimeout(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "subscribe", email, source, at }),
      });
      if (!res.ok) throw new Error(`Webhook respondió ${res.status}`);
      return Response.json({ ok: true });
    }
  } catch (err) {
    console.error("[subscribe] fallo al entregar la suscripción", err);
    return Response.json({ error: "No se pudo suscribir", code: "delivery_failed" }, { status: 502 });
  }

  console.error("[subscribe] sin canal configurado; suscripción NO entregada", { source });
  return Response.json({ error: "Suscripción no disponible", code: "unconfigured" }, { status: 503 });
}
