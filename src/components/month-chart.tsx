import { useEffect, useMemo, useRef } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

import { ThemedText } from "@/components/themed-text";
import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { addMonths, shortMonth, startOfMonth } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { useThemePreference } from "@/providers/theme-preference";

const CHART_MONTHS = 12;
const CHART_HEIGHT = 96;

type BarProps = {
  height: number;
  color: string;
  opacity: number;
  index: number;
  animateKey: number;
};

function ChartBar({ height, color, opacity, index, animateKey }: BarProps) {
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

  const style = useAnimatedStyle(() => ({ height: h.value }));

  return (
    <Animated.View
      style={[styles.chartBar, { backgroundColor: color, opacity }, style]}
    />
  );
}

/** Last 12 calendar months, oldest on the left, current month highlighted. */
export function MonthChart({ totals }: { totals: [number, number][] }) {
  const theme = useTheme();
  const { currency } = useThemePreference();
  const monthKey = startOfMonth().getTime();

  const { items, max } = useMemo(() => {
    const map = new Map(totals);
    const now = new Date(monthKey);
    const items = Array.from({ length: CHART_MONTHS }, (_, i) => {
      const m = addMonths(now, i - (CHART_MONTHS - 1));
      return {
        key: m.getTime(),
        label: shortMonth(m),
        total: map.get(m.getTime()) ?? 0,
        current: i === CHART_MONTHS - 1,
      };
    });
    return { items, max: Math.max(1, ...items.map((i) => i.total)) };
  }, [totals, monthKey]);

  return (
    <View style={styles.chart}>
      {items.map((item, index) => {
        const height =
          item.total > 0 ? Math.max(8, (item.total / max) * CHART_HEIGHT) : 4;
        return (
          <Pressable
            key={item.key}
            accessibilityRole="button"
            accessibilityLabel={`${item.label}, ${formatMoney(item.total, currency)}`}
            onPress={() =>
              router.navigate({
                pathname: "/(tabs)",
                params: { month: String(item.key) },
              })
            }
            style={({ pressed }) => [
              styles.chartCol,
              pressed && { opacity: 0.7 },
            ]}
          >
            <View style={styles.chartTrack}>
              <ChartBar
                height={height}
                color={
                  item.total > 0 ? theme.accent : theme.backgroundSubtle
                }
                opacity={item.total > 0 && !item.current ? 0.5 : 1}
                index={index}
                animateKey={monthKey}
              />
            </View>
            <ThemedText
              themeColor={item.current ? "text" : "textSecondary"}
              style={[styles.chartLabel, item.current && styles.chartLabelNow]}
              numberOfLines={1}
            >
              {item.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  chart: { flexDirection: "row", gap: 6 },
  chartCol: { flex: 1, alignItems: "center", gap: Spacing.sm },
  chartTrack: {
    height: CHART_HEIGHT,
    width: "100%",
    justifyContent: "flex-end",
  },
  chartBar: { width: "100%", borderRadius: Radius.pill },
  chartLabel: { fontSize: 10, lineHeight: 14, fontWeight: "500" },
  chartLabelNow: { fontWeight: "700" },
});
