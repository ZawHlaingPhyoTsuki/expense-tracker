import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { Radius, Spacing } from "@/constants/theme";
import { ThemedText } from "@/components/themed-text";
import { useTheme } from "@/hooks/use-theme";
import type { Expense } from "@/db/schema";
import { emojiFor } from "@/lib/categories";
import { formatTime } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { useThemePreference } from "@/providers/theme-preference";

export const ROW_ICON_SIZE = 44;

type Props = {
  item: Expense;
  onPress: (item: Expense) => void;
  onLongPress: (item: Expense) => void;
};

export function ExpenseRow({ item, onPress, onLongPress }: Props) {
  const theme = useTheme();
  const { currency } = useThemePreference();
  const reducedMotion = useReducedMotion();
  const opacity = useSharedValue(reducedMotion ? 1 : 0);
  const translateY = useSharedValue(reducedMotion ? 0 : 8);
  const time = formatTime(item.spentAt);

  useEffect(() => {
    if (reducedMotion) {
      opacity.set(1);
      translateY.set(0);
      return;
    }
    opacity.set(withTiming(1, { duration: 180 }));
    translateY.set(withTiming(0, { duration: 180 }));
  }, [opacity, reducedMotion, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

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
      <Animated.View style={[styles.content, animatedStyle]}>
        <View
          style={[styles.icon, { backgroundColor: theme.backgroundSubtle }]}
        >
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
        <ThemedText style={styles.amount}>
          {formatMoney(item.amount, currency)}
        </ThemedText>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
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
