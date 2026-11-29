import { Pressable, StyleSheet, View } from "react-native";

import { Radius, Spacing } from "@/constants/theme";
import { ThemedText } from "@/components/themed-text";
import { useTheme } from "@/hooks/use-theme";
import type { Expense } from "@/db/schema";
import { emojiFor } from "@/lib/categories";
import { formatTime } from "@/lib/dates";
import { formatMoney } from "@/lib/money";

export const ROW_ICON_SIZE = 44;

type Props = {
  item: Expense;
  onPress: (item: Expense) => void;
  onLongPress: (item: Expense) => void;
};

export function ExpenseRow({ item, onPress, onLongPress }: Props) {
  const theme = useTheme();
  const time = formatTime(item.spentAt);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onPress(item)}
      onLongPress={() => onLongPress(item)}
      accessibilityHint="Tap to edit, hold to delete"
      style={({ pressed }) => [
        styles.row,
        pressed && { backgroundColor: theme.backgroundSubtle },
      ]}
    >
      <View style={[styles.icon, { backgroundColor: theme.backgroundSubtle }]}>
        <ThemedText style={styles.emoji}>{emojiFor(item.category)}</ThemedText>
      </View>
      <View style={styles.body}>
        <ThemedText numberOfLines={1} style={styles.title}>
          {item.note || item.category}
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.meta}>
          {item.note ? `${item.category}, ${time}` : time}
        </ThemedText>
      </View>
      <ThemedText style={styles.amount}>{formatMoney(item.amount)}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
  },
  icon: {
    width: ROW_ICON_SIZE,
    height: ROW_ICON_SIZE,
    borderRadius: ROW_ICON_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: { fontSize: 20, lineHeight: 24 },
  body: { flex: 1, gap: 2 },
  title: { fontSize: 16, lineHeight: 22, fontWeight: "600" },
  meta: { fontSize: 13, lineHeight: 18 },
  amount: {
    fontSize: 16,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
});
