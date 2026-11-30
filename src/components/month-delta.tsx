import { StyleSheet, View } from "react-native";

import { Radius, Spacing } from "@/constants/theme";
import { ThemedText } from "@/components/themed-text";
import { useTheme } from "@/hooks/use-theme";
import { addMonths, longMonth } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { useThemePreference } from "@/providers/theme-preference";

type Props = {
  thisMonth: Date;
  lastTotal: number;
  diff: number;
  pct: number | null;
};

export function MonthDelta({ thisMonth, lastTotal, diff, pct }: Props) {
  const theme = useTheme();
  const { currency } = useThemePreference();
  const lastName = longMonth(addMonths(thisMonth, -1));

  let text: string;
  if (lastTotal === 0) {
    text = `Nothing recorded in ${lastName}`;
  } else if (diff === 0) {
    text = `Same as ${lastName}`;
  } else {
    const arrow = diff > 0 ? "↑" : "↓";
    const sign = diff > 0 ? "+" : "";
    const percent = pct !== null ? ` (${sign}${pct}%)` : "";
    text = `${arrow} ${formatMoney(Math.abs(diff), currency)}${percent} vs ${lastName}`;
  }

  const color =
    diff > 0 ? theme.danger : diff < 0 ? theme.good : theme.textSecondary;

  return (
    <View style={[styles.pill, { backgroundColor: theme.backgroundSubtle }]}>
      <ThemedText style={[styles.text, { color }]}>{text}</ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: "flex-start",
    marginTop: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm - 2,
    borderRadius: Radius.pill,
  },
  text: { fontSize: 13, lineHeight: 18, fontWeight: "700" },
});
