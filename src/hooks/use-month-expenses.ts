import { useState } from "react";
import { and, desc, gte, lt } from "drizzle-orm";
import { useLiveQuery } from "drizzle-orm/expo-sqlite";

import { db } from "@/db/client";
import { expensesTable } from "@/db/schema";
import { addMonths } from "@/lib/dates";

/** Loads one month of expenses (newest first), live-updating on DB changes. */
export function useMonthExpenses(month: Date) {
  const start = month.getTime();
  const end = addMonths(new Date(start), 1).getTime();
  const [retryNonce, setRetryNonce] = useState(0);
  const [queryError, setQueryError] = useState<Error | undefined>();
  const [prevError, setPrevError] = useState<Error | undefined>();
  const [prevUpdatedAt, setPrevUpdatedAt] = useState<Date | undefined>();

  const { data, error, updatedAt } = useLiveQuery(
    db
      .select()
      .from(expensesTable)
      .where(
        and(gte(expensesTable.spentAt, start), lt(expensesTable.spentAt, end)),
      )
      .orderBy(desc(expensesTable.spentAt)),
    [start, end, retryNonce],
  );

  if (error !== prevError) {
    setPrevError(error);
    if (error) setQueryError(error);
  }

  if (updatedAt !== prevUpdatedAt) {
    setPrevUpdatedAt(updatedAt);
    if (updatedAt !== undefined) setQueryError(undefined);
  }

  return {
    rows: data ?? [],
    loaded: updatedAt !== undefined,
    error: queryError,
    retry: () => setRetryNonce((n) => n + 1),
  };
}