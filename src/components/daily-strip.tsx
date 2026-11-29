import { useMemo } from "react";
import { StyleSheet, View } from "react-native";

import { Radius, Spacing } from "@/constants/theme";
import { ThemedText } from "@/components/themed-text";
import type { Expense } from "@/db/schema";
import { useTheme } from "@/hooks/use-theme";
import { daysInMonth, startOfMonth } from "@/lib/dates";
import { formatMoney } from "@/lib/money";

const MAX_HEIGHT = 64;

function ordinal(n: number) {
  if (n % 100 >= 11 && n % 100 <= 13) return `${n}th`;
  if (n % 10 === 1) return `${n}st`;
  if (n % 10 === 2) return `${n}nd`;
  if (n % 10 === 3) return `${n}rd`;
  return `${n}th`;
}

type Props = { rows: Expense[]; month: Date };

/** One bar per calendar day of the month. Height = that day's spending. */
export function DailyStrip({ rows, month }: Props) {
  const theme = useTheme();

  const { sums, max, today, peakDay } = useMemo(() => {
    const monthStart = startOfMonth(month).getTime();
    const monthEnd = startOfMonth(
      new Date(month.getFullYear(), month.getMonth() + 1, 1),
    ).getTime();
    const n = daysInMonth(month);
    const sums = new Array<number>(n).fill(0);
    for (const r of rows) {
      if (r.spentAt < monthStart || r.spentAt >= monthEnd) continue;
      sums[new Date(r.spentAt).getDate() - 1] += r.amount;
    }
    const max = Math.max(1, ...sums);
    const isCurrent = month.getTime() === startOfMonth().getTime();
    return {
      sums,
      max,
      today: isCurrent ? new Date().getDate() : null,
      peakDay: sums.indexOf(Math.max(...sums)) + 1,
    };
  }, [rows, month]);

  const hasData = sums.some((s) => s > 0);

  return (
    <View
      accessible
      accessibilityLabel={
        hasData
          ? `Daily spending. Highest day was the ${ordinal(peakDay)} at ${formatMoney(sums[peakDay - 1])}.`
          : "Daily spending. No expenses yet."
      }
    >
      <View style={styles.bars}>
        {sums.map((sum, i) => {
          const day = i + 1;
          const isToday = day === today;
          const height = sum > 0 ? Math.max(8, (sum / max) * MAX_HEIGHT) : 4;
          return (
            <View
              key={day}
              style={[
                styles.bar,
                {
                  height,
                  backgroundColor:
                    sum > 0 ? theme.accent : theme.backgroundSubtle,
                  opacity: sum > 0 && !isToday ? 0.5 : 1,
                },
              ]}
            />
          );
        })}
      </View>
      <View style={styles.axis}>
        <ThemedText themeColor="textSecondary" style={styles.axisText}>
          1
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.axisText}>
          {sums.length}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bars: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 3,
    height: MAX_HEIGHT,
  },
  bar: { flex: 1, borderRadius: Radius.pill },
  axis: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: Spacing.sm,
  },
  axisText: {
    fontSize: 11,
    lineHeight: 14,
    fontVariant: ["tabular-nums"],
  },
});
