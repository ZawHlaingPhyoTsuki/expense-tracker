import { useMemo, useState } from "react";
import { useLocalSearchParams } from "expo-router";

import { useMonthExpenses } from "@/hooks/use-month-expenses";
import { addMonths, longMonth, startOfMonth } from "@/lib/dates";
import { averagePerDay, summarizeMonth } from "@/lib/stats";

/** State and derived values for the Daily screen. */
export function useDailyScreen() {
  const [month, setMonth] = useState(() => startOfMonth());
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);

  // ?month=<ms> jumps to a month picked on the Months tab.
  const params = useLocalSearchParams<{ month?: string | string[] }>();
  const rawMonth = Array.isArray(params.month) ? params.month[0] : params.month;
  const paramMonth = rawMonth ? Number(rawMonth) : NaN;
  const [prevParamMonth, setPrevParamMonth] = useState<number | null>(null);
  if (!Number.isNaN(paramMonth) && paramMonth !== prevParamMonth) {
    setPrevParamMonth(paramMonth);
    setMonth(startOfMonth(new Date(paramMonth)));
  }

  const { rows, loaded, error, retry } = useMonthExpenses(month);

  const isCurrentMonth = month.getTime() === startOfMonth().getTime();
  const summary = useMemo(() => summarizeMonth(rows), [rows]);

  // Ignore a filter whose category no longer has rows (e.g. last one deleted).
  const activeFilter =
    categoryFilter && summary.breakdown.some(([cat]) => cat === categoryFilter)
      ? categoryFilter
      : null;

  const filteredRows = useMemo(
    () =>
      activeFilter ? rows.filter((r) => r.category === activeFilter) : rows,
    [rows, activeFilter],
  );

  const { total, sections } = useMemo(
    () => (activeFilter ? summarizeMonth(filteredRows) : summary),
    [activeFilter, filteredRows, summary],
  );

  const monthName = longMonth(month);
  const heroLabel = activeFilter
    ? `Spent on ${activeFilter}`
    : isCurrentMonth
      ? "Spent this month"
      : `Spent in ${monthName}`;

  return {
    month,
    shiftMonth: (n: number) => setMonth((m) => addMonths(m, n)),
    isCurrentMonth,
    monthName,
    heroLabel,
    summary,
    activeFilter,
    toggleFilter: (cat: string) =>
      setCategoryFilter((cur) => (cur === cat ? null : cat)),
    filteredRows,
    total,
    sections,
    avg: averagePerDay(total, month),
    loaded,
    error,
    retry,
  };
}
