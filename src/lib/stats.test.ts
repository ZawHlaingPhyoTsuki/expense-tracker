import { describe, expect, test } from "bun:test";

import type { Expense } from "../db/schema";
import { averagePerDay, compareMonths, summarizeMonth, totalsByMonth } from "./stats";

function expense(overrides: Partial<Expense>): Expense {
  return {
    id: 1,
    amount: 0,
    category: "Food",
    note: "",
    spentAt: new Date(2026, 4, 15, 12, 0, 0).getTime(),
    ...overrides,
  };
}

describe("stats", () => {
  test("summarizeMonth aggregates totals, categories, and day sections", () => {
    const rows = [
      expense({
        id: 2,
        amount: 2500,
        category: "Transport",
        spentAt: new Date(2026, 4, 15, 18, 0).getTime(),
      }),
      expense({
        id: 1,
        amount: 1000,
        category: "Food",
        spentAt: new Date(2026, 4, 15, 9, 0).getTime(),
      }),
      expense({
        id: 3,
        amount: 500,
        category: "Food",
        spentAt: new Date(2026, 4, 14, 20, 0).getTime(),
      }),
    ];

    const result = summarizeMonth(rows);
    expect(result.total).toBe(4000);
    expect(result.breakdown).toEqual([
      ["Transport", 2500],
      ["Food", 1500],
    ]);
    expect(result.sections).toHaveLength(2);
    expect(result.sections[0].total).toBe(3500);
    expect(result.sections[1].total).toBe(500);
  });

  test("totalsByMonth groups by month start and sorts newest first", () => {
    const rows = [
      { amount: 1000, spentAt: new Date(2026, 3, 10).getTime() },
      { amount: 500, spentAt: new Date(2026, 4, 2).getTime() },
      { amount: 250, spentAt: new Date(2026, 4, 20).getTime() },
    ];
    expect(totalsByMonth(rows)).toEqual([
      [new Date(2026, 4, 1).getTime(), 750],
      [new Date(2026, 3, 1).getTime(), 1000],
    ]);
  });

  test("compareMonths returns diff and pct against previous month", () => {
    const now = new Date(2026, 4, 1);
    const totals: [number, number][] = [
      [new Date(2026, 4, 1).getTime(), 1500],
      [new Date(2026, 3, 1).getTime(), 1000],
    ];
    expect(compareMonths(totals, now)).toEqual({
      thisTotal: 1500,
      lastTotal: 1000,
      diff: 500,
      pct: 50,
    });
  });

  test("averagePerDay uses full month for past months", () => {
    expect(averagePerDay(3100, new Date(2026, 0, 1))).toBe(100); // Jan 31 days
  });

  test("compareMonths returns null pct when there is no previous month", () => {
    const now = new Date(2026, 4, 1);
    const totals: [number, number][] = [[new Date(2026, 4, 1).getTime(), 1500]];
    expect(compareMonths(totals, now)).toEqual({
      thisTotal: 1500,
      lastTotal: 0,
      diff: 1500,
      pct: null,
    });
  });
});
