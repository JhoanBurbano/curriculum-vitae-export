import { describe, expect, it } from "vitest";
import { bookingConfirmedQuery, calModalTarget } from "@/lib/booking-embed";

describe("agenda embebida de Cal.com", () => {
  it("convierte el enlace de reserva en calLink y UTM", () => {
    const t = calModalTarget(
      "https://cal.com/jsburbano/30min?utm_source=jsburbano.dev&utm_medium=web&utm_campaign=agendar&utm_content=footer",
    );
    expect(t).toEqual({
      calLink: "jsburbano/30min",
      config: { utm_source: "jsburbano.dev", utm_medium: "web", utm_campaign: "agendar", utm_content: "footer" },
    });
  });

  it("ignora enlaces que no son de una reserva de Cal.com", () => {
    expect(calModalTarget("https://www.linkedin.com/in/jsburbano")).toBeNull();
    expect(calModalTarget("https://cal.com/")).toBeNull();
    expect(calModalTarget("https://cal.com/jsburbano")).toBeNull();
    expect(calModalTarget("http://cal.com/jsburbano/30min")).toBeNull();
    expect(calModalTarget("https://cal.com.evil.test/jsburbano/30min")).toBeNull();
    expect(calModalTarget("/request-service")).toBeNull();
  });

  it("pasa solo las UTM a /booking-confirmed", () => {
    expect(bookingConfirmedQuery({ utm_source: "email", utm_content: "footer", name: "Ana", email: "a@b.co" })).toBe(
      "?utm_source=email&utm_content=footer",
    );
    expect(bookingConfirmedQuery({})).toBe("");
  });
});
