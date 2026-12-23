import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as serviceRequest } from "@/app/api/service-request/route";
import { POST as subscribe } from "@/app/api/subscribe/route";
import { resetRateLimit } from "@/lib/server/guard";
import raw from "@/data/cv-copy.json";

const serviceId = raw.services[0].id;
let ipSeq = 0;

function post(url: string, body: unknown) {
  return new Request(`http://localhost${url}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": `10.0.0.${++ipSeq}` },
    body: JSON.stringify(body),
  });
}

const validLead = {
  serviceId,
  name: "Ana Pérez",
  email: "ana@example.com",
  message: "Quiero construir un MVP con pagos.",
  website: "",
  startedAt: 0,
};

beforeEach(() => {
  resetRateLimit();
  vi.stubEnv("RESEND_API_KEY", "");
  vi.stubEnv("LEADS_TO_EMAIL", "");
  vi.stubEnv("LEADS_WEBHOOK_URL", "");
  vi.stubEnv("SUBSCRIBE_WEBHOOK_URL", "");
  vi.stubEnv("RESEND_CONTACTS_API_KEY", "");
});

function resendEnv() {
  vi.stubEnv("RESEND_API_KEY", "re_test");
  vi.stubEnv("LEADS_TO_EMAIL", "jhoan@example.com");
  vi.stubEnv("LEADS_FROM_EMAIL", "jsburbano <leads@jsburbano.dev>");
}

function bodies(mock: { mock: { calls: unknown[][] } }) {
  return mock.mock.calls.map((c) => ({
    url: String(c[0]),
    body: JSON.parse(String((c[1] as RequestInit | undefined)?.body)),
  }));
}
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("POST /api/service-request", () => {
  it("rechaza datos inválidos con 422", async () => {
    const res = await serviceRequest(post("/api/service-request", { ...validLead, email: "no-es-email" }));
    expect(res.status).toBe(422);
  });

  it("rechaza un servicio que no existe", async () => {
    const res = await serviceRequest(post("/api/service-request", { ...validLead, serviceId: "inventado" }));
    expect(res.status).toBe(422);
  });

  it("sin canal configurado responde 503 unconfigured (el form ofrece mailto)", async () => {
    const res = await serviceRequest(post("/api/service-request", validLead));
    expect(res.status).toBe(503);
    expect((await res.json()).code).toBe("unconfigured");
  });

  it("entrega por webhook cuando está configurado", async () => {
    vi.stubEnv("LEADS_WEBHOOK_URL", "https://hooks.example.com/lead");
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("ok"));
    const res = await serviceRequest(post("/api/service-request", validLead));
    expect(res.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledOnce();
    const sent = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    expect(sent.email).toBe("ana@example.com");
    expect(sent.text).toContain("Ana Pérez");
  });

  it("si el proveedor falla responde 502", async () => {
    vi.stubEnv("LEADS_WEBHOOK_URL", "https://hooks.example.com/lead");
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("down", { status: 500 }));
    const res = await serviceRequest(post("/api/service-request", validLead));
    expect(res.status).toBe(502);
  });

  it("un bot (honeypot) recibe 200 sin que se entregue nada", async () => {
    vi.stubEnv("LEADS_WEBHOOK_URL", "https://hooks.example.com/lead");
    const fetchMock = vi.spyOn(globalThis, "fetch");
    const res = await serviceRequest(post("/api/service-request", { ...validLead, website: "spam.com" }));
    expect(res.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("un envío demasiado rápido no se descarta en silencio: 429 too_fast", async () => {
    const res = await serviceRequest(post("/api/service-request", { ...validLead, startedAt: Date.now() }));
    expect(res.status).toBe(429);
    expect((await res.json()).code).toBe("too_fast");
  });

  it("limita las ráfagas desde la misma IP", async () => {
    const req = () =>
      new Request("http://localhost/api/service-request", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "9.9.9.9" },
        body: JSON.stringify(validLead),
      });
    for (let i = 0; i < 5; i++) await serviceRequest(req());
    expect((await serviceRequest(req())).status).toBe(429);
  });
});

describe("POST /api/service-request con Resend", () => {
  it("envía el aviso a Jhoan y la confirmación de marca al cliente", async () => {
    resendEnv();
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}"));
    const res = await serviceRequest(post("/api/service-request", validLead));
    expect(res.status).toBe(200);
    const [notice, confirmation] = bodies(fetchMock);
    expect(notice.body.to).toEqual(["jhoan@example.com"]);
    expect(notice.body.reply_to).toBe("ana@example.com");
    expect(notice.body.html).toContain("Ana Pérez");
    expect(confirmation.body.to).toEqual(["ana@example.com"]);
    expect(confirmation.body.reply_to).toBe("jhoan@example.com");
    expect(confirmation.body.subject).toContain("jsburbano");
    expect(confirmation.body.html).toContain("Hola Ana");
  });

  it("con lang: en confirma al cliente en inglés y avisa a Jhoan en español", async () => {
    resendEnv();
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}"));
    const res = await serviceRequest(post("/api/service-request", { ...validLead, lang: "en" }));
    expect(res.status).toBe(200);
    const [notice, confirmation] = bodies(fetchMock);
    expect(notice.body.html).toContain("Nueva solicitud");
    expect(confirmation.body.html).toContain("Hi Ana");
    expect(confirmation.body.html).toContain('lang="en"');
    expect(confirmation.body.subject).toContain("I got your request");
  });

  it("rechaza un lang desconocido", async () => {
    const res = await serviceRequest(post("/api/service-request", { ...validLead, lang: "fr" }));
    expect(res.status).toBe(422);
  });

  it("si falla solo la confirmación, el lead cuenta como entregado", async () => {
    resendEnv();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("{}"))
      .mockResolvedValueOnce(new Response("down", { status: 500 }));
    const res = await serviceRequest(post("/api/service-request", validLead));
    expect(res.status).toBe(200);
  });

  it("si falla el aviso a Jhoan responde 502", async () => {
    resendEnv();
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("down", { status: 500 }));
    const res = await serviceRequest(post("/api/service-request", validLead));
    expect(res.status).toBe(502);
  });

  it("escapa el HTML que escribe el usuario", async () => {
    resendEnv();
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}"));
    await serviceRequest(
      post("/api/service-request", { ...validLead, name: "<script>x</script> Ana", message: "Hola <img src=x onerror=alert(1)>" }),
    );
    for (const { body } of bodies(fetchMock)) {
      expect(body.html).not.toContain("<script>");
      expect(body.html).not.toContain("<img src=x");
    }
  });
});

describe("POST /api/subscribe", () => {
  it("con Resend avisa a Jhoan, da la bienvenida y guarda el contacto", async () => {
    resendEnv();
    vi.stubEnv("RESEND_CONTACTS_API_KEY", "re_full");
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}"));
    const res = await subscribe(post("/api/subscribe", { email: "lector@example.com" }));
    expect(res.status).toBe(200);
    const sent = bodies(fetchMock);
    expect(sent.map((s) => s.url)).toEqual([
      "https://api.resend.com/emails",
      "https://api.resend.com/contacts",
      "https://api.resend.com/emails",
    ]);
    expect(sent[1].body.email).toBe("lector@example.com");
    expect(sent[2].body.to).toEqual(["lector@example.com"]);
  });

  it("sin key de contactos no llama a /contacts", async () => {
    resendEnv();
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}"));
    await subscribe(post("/api/subscribe", { email: "lector@example.com" }));
    expect(bodies(fetchMock).some((s) => s.url.endsWith("/contacts"))).toBe(false);
  });

  it("rechaza un email inválido", async () => {
    const res = await subscribe(post("/api/subscribe", { email: "x" }));
    expect(res.status).toBe(422);
  });

  it("entrega por webhook", async () => {
    vi.stubEnv("SUBSCRIBE_WEBHOOK_URL", "https://hooks.example.com/sub");
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("ok"));
    const res = await subscribe(post("/api/subscribe", { email: "lector@example.com" }));
    expect(res.status).toBe(200);
  });
});
