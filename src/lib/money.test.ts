import { describe, expect, test } from "bun:test";

import { formatMoney, parseAmount } from "./money";

describe("parseAmount", () => {
  test("parses plain and decimal amounts to minor units", () => {
    expect(parseAmount("85")).toBe(8500);
    expect(parseAmount("120.5")).toBe(12050);
    expect(parseAmount("120.50")).toBe(12050);
    expect(parseAmount("0.5")).toBe(50);
  });

  test("supports comma decimals and plus sums", () => {
    expect(parseAmount("12,5")).toBe(1250);
    expect(parseAmount("45+25")).toBe(7000);
  });

  test("rejects invalid or non-positive amounts", () => {
    expect(parseAmount("")).toBeNull();
    expect(parseAmount("0")).toBeNull();
    expect(parseAmount("-1")).toBeNull();
    expect(parseAmount("abc")).toBeNull();
    expect(parseAmount("1+")).toBeNull();
    expect(parseAmount("1+-2")).toBeNull();
  });

  test("handles whitespace and rounds each part before summing", () => {
    expect(parseAmount(" 45 + 25 ")).toBe(7000);
    expect(parseAmount("0.005+0.005")).toBe(2);
  });
});

describe("formatMoney", () => {
  test("formats whole and fractional minor units", () => {
    expect(formatMoney(7000)).toBe("฿70");
    expect(formatMoney(7050)).toBe("฿70.50");
  });

  test("supports custom currency symbol", () => {
    expect(formatMoney(7000, "Ks")).toBe("Ks70");
  });
});
