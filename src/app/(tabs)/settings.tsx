import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Radius, Spacing, THEMES, type ThemeId } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import {
  useThemePreference,
  type ColorMode,
} from "@/providers/theme-preference";

const COLOR_MODES: { id: ColorMode; label: string }[] = [
  { id: "system", label: "System" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
];

export default function SettingsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { colorMode, setColorMode, themeId, setThemeId, resolvedScheme } =
    useThemePreference();

  return (
    <ThemedView style={styles.screen}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + Spacing.lg,
          paddingHorizontal: Spacing.xl,
          paddingBottom: insets.bottom + Spacing.xl,
          gap: Spacing.xxl,
        }}
      >
        <ThemedText type="subtitle" style={styles.title}>
          Settings
        </ThemedText>

        {/* Appearance: segmented control */}
        <View style={styles.section}>
          <ThemedText type="smallBold">Appearance</ThemedText>
          <View
            style={[
              styles.segmented,
              { backgroundColor: theme.backgroundSubtle },
            ]}
          >
            {COLOR_MODES.map((mode) => {
              const selected = colorMode === mode.id;
              return (
                <Pressable
                  key={mode.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => setColorMode(mode.id)}
                  style={[
                    styles.segment,
                    selected && { backgroundColor: theme.accent },
                  ]}
                >
                  <ThemedText
                    style={[
                      styles.segmentLabel,
                      {
                        color: selected ? theme.onAccent : theme.textSecondary,
                      },
                    ]}
                  >
                    {mode.label}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Theme: live preview tiles in the current light/dark mode */}
        <View style={styles.section}>
          <ThemedText type="smallBold">Theme</ThemedText>
          <View style={styles.grid}>
            {THEMES.map((item) => {
              const selected = themeId === item.id;
              const p = item[resolvedScheme];
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={item.name}
                  accessibilityState={{ selected }}
                  onPress={() => setThemeId(item.id as ThemeId)}
                  style={({ pressed }) => [
                    styles.tileWrap,
                    pressed && { opacity: 0.8 },
                  ]}
                >
                  <View
                    style={[
                      styles.tile,
                      {
                        backgroundColor: p.background,
                        borderColor: selected ? theme.accent : theme.border,
                        borderWidth: selected ? 2 : 1,
                      },
                    ]}
                  >
                    <ThemedText style={[styles.tileAmount, { color: p.text }]}>
                      ฿1,240
                    </ThemedText>
                    <View
                      style={[
                        styles.tileTrack,
                        { backgroundColor: p.backgroundSubtle },
                      ]}
                    >
                      <View
                        style={[styles.tileFill, { backgroundColor: p.accent }]}
                      />
                    </View>
                    <View
                      style={[
                        styles.tileRow,
                        {
                          backgroundColor: p.backgroundElement,
                          borderColor: p.border,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.tileDot,
                          { backgroundColor: p.accentSoft },
                        ]}
                      />
                      <View
                        style={[
                          styles.tileLine,
                          { backgroundColor: p.textSecondary },
                        ]}
                      />
                    </View>
                  </View>
                  <View style={styles.tileFooter}>
                    <ThemedText style={styles.tileName}>{item.name}</ThemedText>
                    {selected ? (
                      <View
                        style={[
                          styles.check,
                          { backgroundColor: theme.accent },
                        ]}
                      >
                        <ThemedText
                          style={[styles.checkMark, { color: theme.onAccent }]}
                        >
                          ✓
                        </ThemedText>
                      </View>
                    ) : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  title: { fontSize: 28, lineHeight: 34, letterSpacing: -0.6 },
  section: { gap: Spacing.md },

  segmented: {
    flexDirection: "row",
    padding: 4,
    borderRadius: Radius.pill,
  },
  segment: {
    flex: 1,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.pill,
    alignItems: "center",
  },
  segmentLabel: { fontSize: 14, lineHeight: 20, fontWeight: "700" },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: Spacing.lg,
  },
  tileWrap: { width: "48%", gap: Spacing.sm },
  tile: {
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
    height: 116,
  },
  tileAmount: {
    fontSize: 20,
    lineHeight: 24,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  tileTrack: { height: 6, borderRadius: Radius.pill, overflow: "hidden" },
  tileFill: { width: "62%", height: 6, borderRadius: Radius.pill },
  tileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    padding: 6,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
  tileDot: { width: 14, height: 14, borderRadius: 7 },
  tileLine: { flex: 1, height: 4, borderRadius: 2, opacity: 0.5 },
  tileFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 2,
  },
  tileName: { fontSize: 14, lineHeight: 20, fontWeight: "600" },
  check: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  checkMark: { fontSize: 11, lineHeight: 14, fontWeight: "700" },
});
