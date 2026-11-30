import { ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { MonthChart } from "@/components/month-chart";
import { MonthDelta } from "@/components/month-delta";
import { MonthRow } from "@/components/month-row";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Spacing } from "@/constants/theme";
import { useMonthlyStats } from "@/hooks/use-monthly-stats";
import { longMonth } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { useThemePreference } from "@/providers/theme-preference";

export default function MonthsScreen() {
  const insets = useSafeAreaInsets();
  const { currency } = useThemePreference();
  const { totals, stats, thisMonth, allTotal, max, loaded, error, retry } =
    useMonthlyStats();

  return (
    <ThemedView style={styles.screen}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + Spacing.lg,
          paddingHorizontal: Spacing.xl,
          paddingBottom: insets.bottom + Spacing.xl,
        }}
      >
        <ThemedText type="subtitle" style={styles.title}>
          Months
        </ThemedText>

        {error ? (
          <ErrorState title="Could not load months" onRetry={retry} />
        ) : (
          <>
            <View style={styles.hero}>
              <ThemedText themeColor="textSecondary" style={styles.heroLabel}>
                {longMonth(thisMonth)} so far
              </ThemedText>
              <ThemedText
                style={styles.total}
                adjustsFontSizeToFit
                numberOfLines={1}
              >
                {formatMoney(stats.thisTotal, currency)}
              </ThemedText>
              <MonthDelta
                thisMonth={thisMonth}
                lastTotal={stats.lastTotal}
                diff={stats.diff}
                pct={stats.pct}
              />
            </View>

            {/* Last 12 months */}
            <View style={styles.chartWrap}>
              <MonthChart totals={totals} />
            </View>

            {/* All months */}
            <View style={styles.listHeader}>
              <ThemedText type="smallBold">All months</ThemedText>
              <ThemedText themeColor="textSecondary" style={styles.listMeta}>
                {totals.length} {totals.length === 1 ? "month" : "months"},{" "}
                {formatMoney(allTotal, currency)} total
              </ThemedText>
            </View>

            {/* Monthly list */}
            {loaded && totals.length === 0 ? (
              <EmptyState
                emoji="📅"
                title="No months yet"
                text="Log an expense on the Daily tab and it will show up here."
              />
            ) : (
              totals.map(([key, total], index) => (
                <MonthRow
                  key={key}
                  monthKey={key}
                  total={total}
                  max={max}
                  isLast={index === totals.length - 1}
                />
              ))
            )}
          </>
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  title: { fontSize: 28, lineHeight: 34, letterSpacing: -0.6 },

  hero: { marginTop: Spacing.xxl, gap: Spacing.xs },
  heroLabel: { fontSize: 14, lineHeight: 20, fontWeight: "600" },
  total: {
    fontSize: 56,
    lineHeight: 62,
    fontWeight: "700",
    letterSpacing: -2,
    fontVariant: ["tabular-nums"],
  },

  chartWrap: { marginTop: Spacing.xl },

  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginTop: Spacing.xxl,
    marginBottom: Spacing.xs,
  },
  listMeta: { fontSize: 13, lineHeight: 18, fontVariant: ["tabular-nums"] },
});
