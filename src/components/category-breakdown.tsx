import { ScrollView, StyleSheet, View } from "react-native";

import { Radius, Spacing } from "@/constants/theme";
import { ThemedText } from "@/components/themed-text";
import { useTheme } from "@/hooks/use-theme";
import { emojiFor } from "@/lib/categories";
import { formatMoney } from "@/lib/money";
import { useThemePreference } from "@/providers/theme-preference";

type Props = { breakdown: [string, number][]; total: number };

export function CategoryBreakdown({ breakdown, total }: Props) {
  const theme = useTheme();
  const { currency } = useThemePreference();
  if (breakdown.length === 0 || total === 0) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      // bleed to the screen edges while keeping the first pill aligned
      style={styles.scroll}
      contentContainerStyle={styles.content}
    >
      {breakdown.map(([cat, sum]) => (
        <View
          key={cat}
          accessible
          accessibilityLabel={`${cat}, ${formatMoney(sum, currency)}, ${Math.round((sum / total) * 100)} percent`}
          style={[styles.pill, { backgroundColor: theme.backgroundSubtle }]}
        >
          <ThemedText style={styles.emoji}>{emojiFor(cat)}</ThemedText>
          <View>
            <ThemedText style={styles.name}>{cat}</ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.meta}>
              {formatMoney(sum, currency)}, {Math.round((sum / total) * 100)}%
            </ThemedText>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { marginHorizontal: -Spacing.xl, marginTop: Spacing.xl },
  content: { paddingHorizontal: Spacing.xl, gap: Spacing.sm },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.sm + 2,
    paddingLeft: Spacing.md,
    paddingRight: Spacing.lg,
    borderRadius: Radius.pill,
  },
  emoji: { fontSize: 20, lineHeight: 26 },
  name: { fontSize: 14, lineHeight: 18, fontWeight: "700" },
  meta: {
    fontSize: 12,
    lineHeight: 16,
    fontVariant: ["tabular-nums"],
  },
});
