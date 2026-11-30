import { StyleSheet, View } from "react-native";

import { Spacing } from "@/constants/theme";
import { ThemedText } from "@/components/themed-text";

type Props = { emoji: string; title: string; text: string };

export function EmptyState({ emoji, title, text }: Props) {
  return (
    <View style={styles.empty}>
      <ThemedText style={styles.emoji}>{emoji}</ThemedText>
      <ThemedText style={styles.title}>{title}</ThemedText>
      <ThemedText themeColor="textSecondary" style={styles.text}>
        {text}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    marginTop: Spacing.xxl,
    paddingVertical: Spacing.xl,
    alignItems: "center",
    gap: Spacing.xs,
  },
  emoji: { fontSize: 40, lineHeight: 48, marginBottom: Spacing.xs },
  title: { fontSize: 18, lineHeight: 24, fontWeight: "700" },
  text: { textAlign: "center", fontSize: 14, lineHeight: 20 },
});
