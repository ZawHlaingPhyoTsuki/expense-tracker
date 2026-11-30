import { Pressable, StyleSheet, View } from "react-native";
import * as Haptics from "expo-haptics";

import { Radius, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { ThemedText } from "@/components/themed-text";

type Props = {
  month: Date;
  onShift: (delta: number) => void;
  disableNext: boolean;
};

export function MonthSwitcher({ month, onShift, disableNext }: Props) {
  const theme = useTheme();
  const name = month.toLocaleDateString("en-GB", { month: "long" });
  const year = month.getFullYear();

  return (
    <View style={styles.row}>
      <View style={styles.titleRow}>
        <ThemedText type="subtitle" style={styles.month}>
          {name}
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.year}>
          {year}
        </ThemedText>
      </View>

      <View style={[styles.group, { backgroundColor: theme.backgroundSubtle }]}>
        <Pressable
          onPress={() => {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onShift(-1);
          }}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Previous month"
          style={({ pressed }) => [styles.button, pressed && { opacity: 0.6 }]}
        >
          <ThemedText style={styles.arrow}>‹</ThemedText>
        </Pressable>
        <Pressable
          onPress={() => {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onShift(1);
          }}
          hitSlop={8}
          disabled={disableNext}
          accessibilityRole="button"
          accessibilityLabel="Next month"
          accessibilityState={{ disabled: disableNext }}
          style={({ pressed }) => [
            styles.button,
            disableNext && { opacity: 0.3 },
            pressed && !disableNext && { opacity: 0.6 },
          ]}
        >
          <ThemedText style={styles.arrow}>›</ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleRow: { flexDirection: "row", alignItems: "baseline", gap: Spacing.sm },
  month: { fontSize: 28, lineHeight: 34, letterSpacing: -0.6 },
  year: { fontSize: 18, lineHeight: 24, fontWeight: "500" },
  group: {
    flexDirection: "row",
    borderRadius: Radius.pill,
    padding: 2,
  },
  button: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  arrow: { fontSize: 26, lineHeight: 30, marginTop: -2 },
});
