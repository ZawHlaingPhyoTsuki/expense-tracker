import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import { Radius, Spacing } from "@/constants/theme";
import { ThemedText } from "@/components/themed-text";
import { useTheme } from "@/hooks/use-theme";
import { emojiFor } from "@/lib/categories";
import { formatMoney } from "@/lib/money";

type Props = {
  breakdown: [string, number][];
  total: number;
  selected?: string | null;
  onSelect?: (category: string) => void;
};

export function CategoryBreakdown({
  breakdown,
  total,
  selected,
  onSelect,
}: Props) {
  const theme = useTheme();
  if (breakdown.length === 0 || total === 0) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      // bleed to the screen edges while keeping the first pill aligned
      style={styles.scroll}
      contentContainerStyle={styles.content}
    >
      {breakdown.map(([cat, sum]) => {
        const active = cat === selected;
        return (
          <Pressable
            key={cat}
            onPress={() => onSelect?.(cat)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`${cat}, ${formatMoney(sum)}, ${Math.round((sum / total) * 100)} percent`}
            style={({ pressed }) => [
              styles.pill,
              {
                backgroundColor: active
                  ? theme.accent
                  : theme.backgroundSubtle,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <ThemedText style={styles.emoji}>{emojiFor(cat)}</ThemedText>
            <View>
              <ThemedText
                style={[styles.name, { color: active ? theme.onAccent : theme.text }]}
              >
                {cat}
              </ThemedText>
              <ThemedText
                style={[
                  styles.meta,
                  { color: active ? theme.onAccent : theme.textSecondary },
                ]}
              >
                {formatMoney(sum)}, {Math.round((sum / total) * 100)}%
              </ThemedText>
            </View>
          </Pressable>
        );
      })}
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
