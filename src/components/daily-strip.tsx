import { useEffect, useMemo, useRef } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

import { Radius, Spacing } from "@/constants/theme";
import { ThemedText } from "@/components/themed-text";
import type { Expense } from "@/db/schema";
import { useTheme } from "@/hooks/use-theme";
import { daysInMonth, startOfMonth } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { useThemePreference } from "@/providers/theme-preference";

const MAX_HEIGHT = 64;

function ordinal(n: number) {
  if (n % 100 >= 11 && n % 100 <= 13) return `${n}th`;
  if (n % 10 === 1) return `${n}st`;
  if (n % 10 === 2) return `${n}nd`;
  if (n % 10 === 3) return `${n}rd`;
  return `${n}th`;
}

type BarProps = {
  height: number;
  color: string;
  opacity: number;
  index: number;
  animateKey: number;
};

function DailyBar({ height, color, opacity, index, animateKey }: BarProps) {
  const reducedMotion = useReducedMotion();
  const h = useSharedValue(reducedMotion ? height : 0);
  const lastKey = useRef<number | null>(null);

  useEffect(() => {
    if (reducedMotion) {
      h.set(height);
      lastKey.current = animateKey;
      return;
    }
    if (lastKey.current !== animateKey) {
      lastKey.current = animateKey;
      h.set(0);
      h.set(
        withDelay(
          Math.min(index * 8, 90),
          withTiming(height, { duration: 160 }),
        ),
      );
      return;
    }
    h.set(withTiming(height, { duration: 150 }));
  }, [animateKey, h, height, index, reducedMotion]);

  const style = useAnimatedStyle(() => ({
    height: h.value,
  }));

  return (
    <Animated.View
      style={[styles.bar, { backgroundColor: color, opacity }, style]}
    />
  );
}

type Props = { rows: Expense[]; month: Date };

/** One bar per calendar day of the month. Height = that day's spending. */
export function DailyStrip({ rows, month }: Props) {
  const theme = useTheme();
  const { currency } = useThemePreference();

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
  const monthKey = startOfMonth(month).getTime();

  return (
    <View
      accessible
      accessibilityLabel={
        hasData
          ? `Daily spending. Highest day was the ${ordinal(peakDay)} at ${formatMoney(sums[peakDay - 1], currency)}.`
          : "Daily spending. No expenses yet."
      }
    >
      <View style={styles.bars}>
        {sums.map((sum, i) => {
          const day = i + 1;
          const isToday = day === today;
          const height = sum > 0 ? Math.max(8, (sum / max) * MAX_HEIGHT) : 4;
          return (
            <DailyBar
              key={day}
              height={height}
              color={sum > 0 ? theme.accent : theme.backgroundSubtle}
              opacity={sum > 0 && !isToday ? 0.5 : 1}
              index={i}
              animateKey={monthKey}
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
