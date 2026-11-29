import { useMemo, useState } from "react";
import { Pressable, SectionList, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { AddExpenseModal } from "@/components/add-expense-modal";
import { CategoryBreakdown } from "@/components/category-breakdown";
import { DailyStrip } from "@/components/daily-strip";
import { DeleteExpenseDialog } from "@/components/delete-expense-dialog";
import { ExpenseRow, ROW_ICON_SIZE } from "@/components/expense-row";
import { MonthSwitcher } from "@/components/month-switcher";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Radius, Spacing } from "@/constants/theme";
import type { Expense } from "@/db/schema";
import { useMonthExpenses } from "@/hooks/use-month-expenses";
import { useTheme } from "@/hooks/use-theme";
import { addDays, addMonths, isSameDay, startOfMonth } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { averagePerDay, summarizeMonth } from "@/lib/stats";
import { SymbolView } from "expo-symbols";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function Divider() {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.divider,
        {
          backgroundColor: theme.border,
          marginLeft: ROW_ICON_SIZE + Spacing.md,
        },
      ]}
    />
  );
}

export default function DailyScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const fabScale = useSharedValue(1);
  const fabStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fabScale.value }],
  }));
  const [month, setMonth] = useState(() => startOfMonth());
  const [form, setForm] = useState<{ expense?: Expense } | null>(null);
  const [addKey, setAddKey] = useState(0);
  const [toDelete, setToDelete] = useState<Expense | null>(null);
  const { rows, loaded, error, retry } = useMonthExpenses(month);

  const isCurrentMonth = month.getTime() === startOfMonth().getTime();
  const { total, breakdown, sections } = useMemo(
    () => summarizeMonth(rows),
    [rows],
  );
  const avg = averagePerDay(total, month);

  const monthName = month.toLocaleDateString("en-GB", { month: "long" });
  const heroLabel = isCurrentMonth
    ? "Spent this month"
    : `Spent in ${monthName}`;

  const errorBanner = error ? (
    <View style={styles.empty}>
      <ThemedText style={styles.emptyTitle}>Could not load expenses</ThemedText>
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
  ) : null;

  const header = (
    <View style={styles.header}>
      <MonthSwitcher
        month={month}
        onShift={(d) => setMonth(addMonths(month, d))}
        disableNext={isCurrentMonth}
      />

      {errorBanner ?? (
        <>
          {/* Hero: sits directly on the background, no card */}
          <View style={styles.hero}>
            <ThemedText themeColor="textSecondary" style={styles.heroLabel}>
              {heroLabel}
            </ThemedText>
            <ThemedText
              style={styles.total}
              adjustsFontSizeToFit
              numberOfLines={1}
            >
              {formatMoney(total)}
            </ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.heroMeta}>
              {rows.length} {rows.length === 1 ? "expense" : "expenses"},{" "}
              {formatMoney(avg)} a day
            </ThemedText>

            <View style={styles.strip}>
              <DailyStrip rows={rows} month={month} />
            </View>
          </View>

          <CategoryBreakdown breakdown={breakdown} total={total} />
        </>
      )}
    </View>
  );

  return (
    <ThemedView style={styles.screen}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => String(item.id)}
        stickySectionHeadersEnabled
        ListHeaderComponent={header}
        ItemSeparatorComponent={Divider}
        ListEmptyComponent={
          !error && loaded ? (
            <View style={styles.empty}>
              <ThemedText style={styles.emptyEmoji}>🧾</ThemedText>
              <ThemedText style={styles.emptyTitle}>No expenses yet</ThemedText>
              <ThemedText themeColor="textSecondary" style={styles.emptyText}>
                Tap + to log your first one for {monthName}.
              </ThemedText>
            </View>
          ) : undefined
        }
        ListFooterComponent={
          rows.length > 0 ? (
            <ThemedText themeColor="textSecondary" style={styles.hint}>
              Tap an expense to edit it. Hold to delete.
            </ThemedText>
          ) : undefined
        }
        renderSectionHeader={({ section }) => {
          const day = new Date(section.data[0].spentAt);
          const now = new Date();
          const relative = isSameDay(day, now)
            ? "Today"
            : isSameDay(day, addDays(now, -1))
              ? "Yesterday"
              : null;
          return (
            <ThemedView style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <ThemedText type="smallBold">
                  {relative ?? section.title}
                </ThemedText>
                {relative ? (
                  <ThemedText
                    themeColor="textSecondary"
                    style={styles.sectionDate}
                  >
                    {section.title}
                  </ThemedText>
                ) : null}
              </View>
              <ThemedText
                themeColor="textSecondary"
                style={styles.sectionTotal}
              >
                {formatMoney(section.total)}
              </ThemedText>
            </ThemedView>
          );
        }}
        renderItem={({ item }) => (
          <ExpenseRow
            item={item}
            onPress={(expense) => setForm({ expense })}
            onLongPress={setToDelete}
          />
        )}
        contentContainerStyle={{
          paddingTop: insets.top + Spacing.lg,
          paddingHorizontal: Spacing.xl,
          paddingBottom: 112,
        }}
      />

      <AnimatedPressable
        accessibilityRole="button"
        accessibilityLabel="Add expense"
        onPress={() => {
          setAddKey((k) => k + 1);
          setForm({});
        }}
        onPressIn={() => {
          if (reducedMotion) return;
          fabScale.set(withSpring(0.92, { damping: 28, stiffness: 320 }));
        }}
        onPressOut={() => {
          if (reducedMotion) return;
          fabScale.set(withSpring(1, { damping: 28, stiffness: 320 }));
        }}
        style={[
          styles.fab,
          {
            backgroundColor: theme.accent,
            bottom: Spacing.lg,
          },
          fabStyle,
        ]}
      >
        <SymbolView
          name={{ android: "add_2" }}
          size={24}
          tintColor={theme.onAccent}
          weight="semibold"
        />
      </AnimatedPressable>

      <AddExpenseModal
        key={form?.expense ? `edit-${form.expense.id}` : `add-${addKey}`}
        visible={form !== null}
        expense={form?.expense}
        onClose={() => setForm(null)}
      />

      <DeleteExpenseDialog
        expense={toDelete}
        onClose={() => setToDelete(null)}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { marginBottom: Spacing.sm },

  hero: { marginTop: Spacing.xxl },
  heroLabel: { fontSize: 14, lineHeight: 20, fontWeight: "600" },
  total: {
    fontSize: 56,
    lineHeight: 62,
    fontWeight: "700",
    letterSpacing: -2,
    fontVariant: ["tabular-nums"],
  },
  heroMeta: { fontSize: 14, lineHeight: 20, marginTop: Spacing.xs },
  strip: { marginTop: Spacing.xl },

  divider: { height: StyleSheet.hairlineWidth },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.sm,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: Spacing.sm,
  },
  sectionDate: { fontSize: 13, lineHeight: 18, fontWeight: "500" },
  sectionTotal: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600",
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
  hint: { textAlign: "center", fontSize: 12, marginTop: Spacing.xl },

  fab: {
    position: "absolute",
    right: Spacing.xl,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
});
