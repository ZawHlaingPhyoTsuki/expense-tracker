import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Bar } from "@/components/bar";
import { MonthChart } from "@/components/month-chart";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Radius, Spacing } from "@/constants/theme";
import { useMonthlyStats } from "@/hooks/use-monthly-stats";
import { useTheme } from "@/hooks/use-theme";
import { addMonths, longMonth, monthLabel } from "@/lib/dates";
import { formatMoney } from "@/lib/money";

export default function MonthsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { totals, stats, thisMonth, allTotal, max, loaded, error, retry } =
    useMonthlyStats();

  const { thisTotal, lastTotal, diff, pct } = stats;
  const lastName = longMonth(addMonths(thisMonth, -1));

  const diffColor =
    diff > 0 ? theme.danger : diff < 0 ? theme.good : theme.textSecondary;
  const arrow = diff > 0 ? "↑" : diff < 0 ? "↓" : "";

  const deltaText =
    lastTotal === 0
      ? `Nothing recorded in ${lastName}`
      : diff === 0
        ? `Same as ${lastName}`
        : `${arrow} ${formatMoney(Math.abs(diff))}${
            pct !== null ? ` (${diff > 0 ? "+" : ""}${pct}%)` : ""
          } vs ${lastName}`;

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
          <View style={styles.empty}>
            <ThemedText style={styles.emptyTitle}>
              Could not load months
            </ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.emptyText}>
              Check your database and try again.
            </ThemedText>
            <Pressable
              accessibilityRole="button"
              onPress={retry}
              style={({ pressed }) => [
                styles.retryButton,
                {
                  backgroundColor: theme.accentSoft,
                  borderColor: theme.accent,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <ThemedText style={[styles.retryText, { color: theme.accent }]}>
                Retry
              </ThemedText>
            </Pressable>
          </View>
        ) : (
          <>
            {/* Hero */}
            <View style={styles.hero}>
              <ThemedText themeColor="textSecondary" style={styles.heroLabel}>
                {longMonth(thisMonth)} so far
              </ThemedText>
              <ThemedText
                style={styles.total}
                adjustsFontSizeToFit
                numberOfLines={1}
              >
                {formatMoney(thisTotal)}
              </ThemedText>
              <View
                style={[
                  styles.delta,
                  { backgroundColor: theme.backgroundSubtle },
                ]}
              >
                <ThemedText style={[styles.deltaText, { color: diffColor }]}>
                  {deltaText}
                </ThemedText>
              </View>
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
                {formatMoney(allTotal)} total
              </ThemedText>
            </View>

            {loaded && totals.length === 0 ? (
              <View style={styles.empty}>
                <ThemedText style={styles.emptyEmoji}>📅</ThemedText>
                <ThemedText style={styles.emptyTitle}>No months yet</ThemedText>
                <ThemedText themeColor="textSecondary" style={styles.emptyText}>
                  Log an expense on the Daily tab and it will show up here.
                </ThemedText>
              </View>
            ) : (
              <View>
                {totals.map(([key, total], index) => (
                  <View
                    key={key}
                    style={[
                      styles.monthRow,
                      index < totals.length - 1 && {
                        borderBottomWidth: StyleSheet.hairlineWidth,
                        borderBottomColor: theme.border,
                      },
                    ]}
                  >
                    <View style={styles.monthTop}>
                      <ThemedText style={styles.monthLabel}>
                        {monthLabel(new Date(key))}
                      </ThemedText>
                      <ThemedText style={styles.monthValue}>
                        {formatMoney(total)}
                      </ThemedText>
                    </View>
                    <Bar ratio={total / max} />
                  </View>
                ))}
              </View>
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
  delta: {
    alignSelf: "flex-start",
    marginTop: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm - 2,
    borderRadius: Radius.pill,
  },
  deltaText: { fontSize: 13, lineHeight: 18, fontWeight: "700" },

  chartWrap: { marginTop: Spacing.xl },

  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginTop: Spacing.xxl,
    marginBottom: Spacing.xs,
  },
  listMeta: { fontSize: 13, lineHeight: 18, fontVariant: ["tabular-nums"] },
  monthRow: { paddingVertical: Spacing.lg, gap: Spacing.sm },
  monthTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  monthLabel: { fontSize: 15, fontWeight: "600" },
  monthValue: {
    fontSize: 15,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },

  empty: {
    marginTop: Spacing.xxl,
    paddingVertical: Spacing.xl,
    alignItems: "center",
    gap: Spacing.xs,
  },
  emptyEmoji: { fontSize: 40, lineHeight: 48, marginBottom: Spacing.xs },
  emptyTitle: { fontSize: 18, lineHeight: 24, fontWeight: "700" },
  emptyText: { textAlign: "center", fontSize: 14, lineHeight: 20 },
  retryButton: {
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  retryText: { fontSize: 14, fontWeight: "700" },
});
