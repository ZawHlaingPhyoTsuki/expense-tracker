import { useMemo, useState } from "react";
import { useLocalSearchParams } from "expo-router";

import { useMonthExpenses } from "@/hooks/use-month-expenses";
import { addMonths, longMonth, startOfMonth } from "@/lib/dates";
import { averagePerDay, summarizeMonth } from "@/lib/stats";

/** State and derived values for the Daily screen. */
export function useDailyScreen() {
  const [month, setMonth] = useState(() => startOfMonth());
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);

  // ?month=<ms> jumps to a month picked on the Months tab. The `at` nonce
  // changes on every pick, so selecting the same month twice still applies.
  const params = useLocalSearchParams<{ month?: string; at?: string }>();
  const rawMonth = Array.isArray(params.month) ? params.month[0] : params.month;
  const rawAt = Array.isArray(params.at) ? params.at[0] : params.at;
  const paramDate = rawMonth ? new Date(Number(rawMonth)) : null;
  const marker = rawAt ?? rawMonth ?? null;
  const [prevMarker, setPrevMarker] = useState<string | null>(null);
  if (
    paramDate &&
    !Number.isNaN(paramDate.getTime()) &&
    marker &&
    marker !== prevMarker
  ) {
    setPrevMarker(marker);
    setMonth(startOfMonth(paramDate));
  }

  const { rows, loaded, error, retry } = useMonthExpenses(month);

  const isCurrentMonth = month.getTime() === startOfMonth().getTime();
  const summary = useMemo(() => summarizeMonth(rows), [rows]);

  // Ignore a filter whose category no longer has rows (e.g. last one deleted).
  const activeFilter =
    categoryFilter && summary.breakdown.some(([cat]) => cat === categoryFilter)
      ? categoryFilter
      : null;
  // Drop the stale selection once loaded, so it can't silently reappear later.
  if (loaded && !error && categoryFilter && !activeFilter) {
    setCategoryFilter(null);
  }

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
