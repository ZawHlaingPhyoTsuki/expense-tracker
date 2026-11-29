import { useMemo, useState } from "react";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";
import { db } from "@/db/client";
import { expensesTable } from "@/db/schema";
import { startOfMonth } from "@/lib/dates";
import { compareMonths, totalsByMonth } from "@/lib/stats";

export function useMonthlyStats() {
  const [retryNonce, setRetryNonce] = useState(0);
  const [queryError, setQueryError] = useState<Error | undefined>();
  const [prevError, setPrevError] = useState<Error | undefined>();
  const [prevUpdatedAt, setPrevUpdatedAt] = useState<Date | undefined>();

  const { data, error, updatedAt } = useLiveQuery(
    db
      .select({
        amount: expensesTable.amount,
        spentAt: expensesTable.spentAt,
      })
      .from(expensesTable),
    [retryNonce],
  );

  if (error !== prevError) {
    setPrevError(error);
    if (error) setQueryError(error);
  }

  if (updatedAt !== prevUpdatedAt) {
    setPrevUpdatedAt(updatedAt);
    if (updatedAt !== undefined) setQueryError(undefined);
  }

  const loaded = updatedAt !== undefined;
  const totals = useMemo(() => totalsByMonth(data ?? []), [data]);
  const now = new Date();
  const thisMonthKey = startOfMonth(now).getTime();
  const thisMonth = useMemo(() => new Date(thisMonthKey), [thisMonthKey]);
  const stats = useMemo(
    () => compareMonths(totals, thisMonth),
    [totals, thisMonth],
  );

  const allTotal = useMemo(
    () => totals.reduce((sum, [, t]) => sum + t, 0),
    [totals],
  );
  const max = useMemo(() => Math.max(1, ...totals.map(([, t]) => t)), [totals]);

  return {
    totals,
    stats,
    thisMonth,
    allTotal,
    max,
    loaded,
    error: queryError,
    retry: () => setRetryNonce((n) => n + 1),
  };
}