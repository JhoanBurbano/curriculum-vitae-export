import { describe, expect, it } from "vitest";
import {
  amountOwed,
  lateStudents,
  netFee,
  paymentStatus,
  portfolioAtRisk,
  type Student,
} from "@/components/demos/academy-demo";

const s = (o: Partial<Student>): Student => ({ id: 1, name: "A", fee: 100_000, scholarship: 0, payDay: 10, paid: false, ...o });

describe("academy demo · reglas de mora", () => {
  it("netFee aplica la beca y la acota a 0–100 %", () => {
    expect(netFee(100_000, 25)).toBe(75_000);
    expect(netFee(100_000, 0)).toBe(100_000);
    expect(netFee(100_000, 150)).toBe(0);
    expect(netFee(100_000, -10)).toBe(100_000);
  });

  it("paymentStatus: al día, gracia de 5 días y mora", () => {
    expect(paymentStatus(10, 10, false)).toBe("upcoming");
    expect(paymentStatus(11, 10, false)).toBe("grace");
    expect(paymentStatus(15, 10, false)).toBe("grace");
    expect(paymentStatus(16, 10, false)).toBe("late");
    expect(paymentStatus(31, 10, true)).toBe("paid");
  });

  it("amountOwed suma el recargo del 5 % solo en mora", () => {
    expect(amountOwed(s({}), 5)).toBe(0);
    expect(amountOwed(s({}), 12)).toBe(100_000);
    expect(amountOwed(s({}), 20)).toBe(105_000);
    expect(amountOwed(s({ scholarship: 50 }), 20)).toBe(52_500);
    expect(amountOwed(s({ paid: true }), 20)).toBe(0);
  });

  it("portfolioAtRisk y lateStudents", () => {
    const list = [s({ id: 1, payDay: 5 }), s({ id: 2, payDay: 15 }), s({ id: 3, payDay: 25 }), s({ id: 4, payDay: 1, paid: true })];
    // Día 18: 1 en mora (105k), 2 en gracia (100k), 3 aún no vence, 4 pagó.
    expect(portfolioAtRisk(list, 18)).toBe(205_000);
    expect(lateStudents(list, 18).map((x) => x.id)).toEqual([1]);
  });
});
