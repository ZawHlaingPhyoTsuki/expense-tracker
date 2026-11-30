import { Pressable, StyleSheet, View } from "react-native";

import { Radius, Spacing } from "@/constants/theme";
import { ThemedText } from "@/components/themed-text";
import { useTheme } from "@/hooks/use-theme";

type Props = { title: string; onRetry: () => void };

export function ErrorState({ title, onRetry }: Props) {
  const theme = useTheme();
  return (
    <View style={styles.empty}>
      <ThemedText style={styles.title}>{title}</ThemedText>
      <ThemedText themeColor="textSecondary" style={styles.text}>
        Check your database and try again.
      </ThemedText>
      <Pressable
        accessibilityRole="button"
        onPress={onRetry}
        style={({ pressed }) => [
          styles.button,
          {
            backgroundColor: theme.accentSoft,
            borderColor: theme.accent,
            opacity: pressed ? 0.8 : 1,
          },
        ]}
      >
        <ThemedText style={[styles.buttonText, { color: theme.accent }]}>
          Retry
        </ThemedText>
      </Pressable>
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
  title: { fontSize: 18, lineHeight: 24, fontWeight: "700" },
  text: { textAlign: "center", fontSize: 14, lineHeight: 20 },
  button: {
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  buttonText: { fontSize: 14, fontWeight: "700" },
});
