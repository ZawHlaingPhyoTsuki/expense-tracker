import { describe, expect, test } from "bun:test";

import { addDays, addMonths, startOfDay, startOfMonth, withTimeOf } from "./dates";

describe("date helpers", () => {
  test("startOfDay and startOfMonth keep local calendar day/month", () => {
    const d = new Date(2026, 4, 15, 13, 45, 30, 123);
    expect(startOfDay(d).getTime()).toBe(new Date(2026, 4, 15).getTime());
    expect(startOfMonth(d).getTime()).toBe(new Date(2026, 4, 1).getTime());
  });

  test("addDays and addMonths move by calendar units", () => {
    expect(addDays(new Date(2026, 4, 15), -1).getTime()).toBe(
      new Date(2026, 4, 14).getTime(),
    );
    expect(addMonths(new Date(2026, 4, 15), 1).getTime()).toBe(
      new Date(2026, 5, 1).getTime(),
    );
  });

  test("withTimeOf keeps day from day arg and time from time arg", () => {
    const day = new Date(2026, 4, 20, 9, 0, 0, 0);
    const time = new Date(2026, 3, 1, 18, 45, 12, 345);
    expect(withTimeOf(day, time).getTime()).toBe(
      new Date(2026, 4, 20, 18, 45, 12, 345).getTime(),
    );
  });
});
