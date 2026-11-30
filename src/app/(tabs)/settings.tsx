import { useEffect, useRef } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Radius, Spacing, THEMES, type ThemeId } from "@/constants/theme";
import { CURRENCIES } from "@/lib/money";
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

function ModeButton({
  label,
  selected,
  onPress,
  onAccent,
  textSecondary,
  reducedMotion,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  onAccent: string;
  textSecondary: string;
  reducedMotion: boolean;
}) {
  const progress = useSharedValue(selected ? 1 : 0);

  useEffect(() => {
    const to = selected ? 1 : 0;
    progress.set(
      reducedMotion
        ? to
        : withTiming(to, { duration: 180, easing: Easing.out(Easing.cubic) }),
    );
  }, [progress, reducedMotion, selected]);

  const labelStyle = useAnimatedStyle(() => ({
    color: interpolateColor(progress.value, [0, 1], [textSecondary, onAccent]),
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={styles.segment}
    >
      <Animated.Text style={[styles.segmentLabel, labelStyle]}>
        {label}
      </Animated.Text>
    </Pressable>
  );
}

function ThemeTile({
  item,
  selected,
  resolvedScheme,
  accentColor,
  borderColor,
  onAccent,
  currency,
  onPress,
  reducedMotion,
}: {
  item: (typeof THEMES)[number];
  selected: boolean;
  resolvedScheme: "light" | "dark";
  accentColor: string;
  borderColor: string;
  onAccent: string;
  currency: string;
  onPress: () => void;
  reducedMotion: boolean;
}) {
  const p = item[resolvedScheme];
  const borderProgress = useSharedValue(selected ? 1 : 0);
  const scale = useSharedValue(1);
  const checkOpacity = useSharedValue(selected ? 1 : 0);
  const wasSelected = useRef(selected);

  useEffect(() => {
    const to = selected ? 1 : 0;
    borderProgress.set(
      reducedMotion
        ? to
        : withTiming(to, { duration: 180, easing: Easing.out(Easing.cubic) }),
    );
    if (selected && !wasSelected.current) {
      scale.set(
        reducedMotion
          ? 1
          : withSequence(
              withTiming(0.97, { duration: 90 }),
              withTiming(1, { duration: 120 }),
            ),
      );
      checkOpacity.set(reducedMotion ? 1 : 0);
      checkOpacity.set(reducedMotion ? 1 : withTiming(1, { duration: 150 }));
    } else if (selected) {
      scale.set(1);
      checkOpacity.set(1);
    } else {
      scale.set(1);
      checkOpacity.set(0);
    }
    wasSelected.current = selected;
  }, [borderProgress, checkOpacity, reducedMotion, scale, selected]);

  const tileStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(borderProgress.value, [0, 1], [
      borderColor,
      accentColor,
    ]),
    borderWidth: 1 + borderProgress.value,
    transform: [{ scale: scale.value }],
  }));

  const checkStyle = useAnimatedStyle(() => ({ opacity: checkOpacity.value }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={item.name}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.tileWrap, pressed && { opacity: 0.8 }]}
    >
      <Animated.View
        style={[styles.tile, { backgroundColor: p.background }, tileStyle]}
      >
        <ThemedText style={[styles.tileAmount, { color: p.text }]}>
          {currency}1,240
        </ThemedText>
        <View
          style={[styles.tileTrack, { backgroundColor: p.backgroundSubtle }]}
        >
          <View style={[styles.tileFill, { backgroundColor: p.accent }]} />
        </View>
        <View
          style={[
            styles.tileRow,
            { backgroundColor: p.backgroundElement, borderColor: p.border },
          ]}
        >
          <View style={[styles.tileDot, { backgroundColor: p.accentSoft }]} />
          <View
            style={[
              styles.tileLine,
              { backgroundColor: p.textSecondary },
            ]}
          />
        </View>
      </Animated.View>
      <View style={styles.tileFooter}>
        <ThemedText style={styles.tileName}>{item.name}</ThemedText>
        {selected ? (
          <Animated.View
            style={[styles.check, { backgroundColor: accentColor }, checkStyle]}
          >
            <ThemedText style={[styles.checkMark, { color: onAccent }]}>
              ✓
            </ThemedText>
          </Animated.View>
        ) : null}
      </View>
    </Pressable>
  );
}

export default function SettingsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const {
    colorMode,
    setColorMode,
    themeId,
    setThemeId,
    currency,
    setCurrency,
    resolvedScheme,
  } = useThemePreference();
  const reducedMotion = useReducedMotion();
  const pillX = useSharedValue(0);
  const segmentWidth = useSharedValue(0);
  const hasLayout = useRef(false);
  const selectedIndex = Math.max(
    0,
    COLOR_MODES.findIndex((m) => m.id === colorMode),
  );

  useEffect(() => {
    const width = segmentWidth.value;
    if (width <= 0) return;
    const target = selectedIndex * width;
    if (!hasLayout.current) {
      pillX.set(target);
      hasLayout.current = true;
      return;
    }
    pillX.set(
      reducedMotion
        ? target
        : withTiming(target, { duration: 180, easing: Easing.out(Easing.cubic) }),
    );
  }, [pillX, reducedMotion, selectedIndex, segmentWidth]);

  const pillStyle = useAnimatedStyle(() => ({
    width: segmentWidth.value,
    transform: [{ translateX: pillX.value }],
  }));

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
            onLayout={(e) => {
              const width = (e.nativeEvent.layout.width - 8) / COLOR_MODES.length;
              segmentWidth.set(width);
              const target = selectedIndex * width;
              if (!hasLayout.current) {
                pillX.set(target);
                hasLayout.current = true;
                return;
              }
              pillX.set(
                reducedMotion
                  ? target
                  : withTiming(target, {
                      duration: 180,
                      easing: Easing.out(Easing.cubic),
                    }),
              );
            }}
          >
            <Animated.View
              style={[
                styles.pill,
                { backgroundColor: theme.accent },
                pillStyle,
              ]}
            />
            {COLOR_MODES.map((mode) => (
              <ModeButton
                key={mode.id}
                label={mode.label}
                selected={colorMode === mode.id}
                onPress={() => setColorMode(mode.id)}
                onAccent={theme.onAccent}
                textSecondary={theme.textSecondary}
                reducedMotion={reducedMotion}
              />
            ))}
          </View>
        </View>

        {/* Theme: live preview tiles in the current light/dark mode */}
        <View style={styles.section}>
          <ThemedText type="smallBold">Theme</ThemedText>
          <View style={styles.grid}>
            {THEMES.map((item) => (
              <ThemeTile
                key={item.id}
                item={item}
                selected={themeId === item.id}
                resolvedScheme={resolvedScheme}
                accentColor={theme.accent}
                borderColor={theme.border}
                onAccent={theme.onAccent}
                currency={currency}
                onPress={() => setThemeId(item.id as ThemeId)}
                reducedMotion={reducedMotion}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText type="smallBold">Currency</ThemedText>
          <View style={styles.currencyGrid}>
            {CURRENCIES.map((item) => {
              const selected = currency === item;
              return (
                <Pressable
                  key={item}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => setCurrency(item)}
                  style={({ pressed }) => [
                    styles.currencyChip,
                    {
                      backgroundColor: selected
                        ? theme.accent
                        : theme.backgroundSubtle,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <ThemedText
                    style={[
                      styles.currencyLabel,
                      { color: selected ? theme.onAccent : theme.text },
                    ]}
                  >
                    {item}
                  </ThemedText>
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
  pill: {
    position: "absolute",
    left: 4,
    top: 4,
    bottom: 4,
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
  currencyGrid: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm },
  currencyChip: {
    minWidth: 52,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.pill,
    alignItems: "center",
  },
  currencyLabel: { fontSize: 15, lineHeight: 20, fontWeight: "700" },
});
