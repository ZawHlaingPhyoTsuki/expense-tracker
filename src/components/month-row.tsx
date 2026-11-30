import { Pressable, StyleSheet, View } from "react-native";
import { router } from "expo-router";

import { Bar } from "@/components/bar";
import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { monthLabel } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { useThemePreference } from "@/providers/theme-preference";

type Props = { monthKey: number; total: number; max: number; isLast: boolean };

export function MonthRow({ monthKey, total, max, isLast }: Props) {
  const theme = useTheme();
  const { currency } = useThemePreference();
  const label = monthLabel(new Date(monthKey));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${label}`}
      onPress={() =>
        router.navigate({
          pathname: "/(tabs)",
          params: { month: String(monthKey) },
        })
      }
      style={({ pressed }) => [
        styles.row,
        !isLast && {
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: theme.border,
        },
        pressed && { opacity: 0.7 },
      ]}
    >
      <View style={styles.top}>
        <ThemedText style={styles.label}>{label}</ThemedText>
        <ThemedText style={styles.value}>
          {formatMoney(total, currency)}
        </ThemedText>
      </View>
      <Bar ratio={total / max} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { paddingVertical: Spacing.lg, gap: Spacing.sm },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: { fontSize: 15, fontWeight: "600" },
  value: { fontSize: 15, fontWeight: "700", fontVariant: ["tabular-nums"] },
});
