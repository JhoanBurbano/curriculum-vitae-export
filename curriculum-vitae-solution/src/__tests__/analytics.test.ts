import { describe, expect, it } from "vitest";
import { outboundDestination } from "@/lib/analytics/outbound";

describe("outboundDestination", () => {
  const host = "www.jsburbano.dev";

  it("devuelve el dominio sin www para enlaces externos", () => {
    expect(outboundDestination("https://www.linkedin.com/in/jsburbano", host)).toBe("linkedin.com");
    expect(outboundDestination("https://mesa-lista-demo-delta.vercel.app/?x=1", host)).toBe("mesa-lista-demo-delta.vercel.app");
  });

  it("agrupa mailto y tel por esquema, sin exponer la dirección", () => {
    expect(outboundDestination("mailto:hola@example.com", host)).toBe("mailto");
    expect(outboundDestination("tel:+570000000", host)).toBe("tel");
  });

  it("ignora enlaces internos, relativos y anclas", () => {
    expect(outboundDestination("/projects/mesa-lista", host)).toBeNull();
    expect(outboundDestination("https://www.jsburbano.dev/services", host)).toBeNull();
    expect(outboundDestination("#faq", host)).toBeNull();
    expect(outboundDestination("javascript:void(0)", host)).toBeNull();
  });
});
