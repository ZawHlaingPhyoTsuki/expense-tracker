import { useEffect, useRef, useState, type ComponentRef } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { eq } from "drizzle-orm";
import * as Haptics from "expo-haptics";

import { Radius, Spacing } from "@/constants/theme";
import { ThemedInput } from "@/components/themed-input";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { db } from "@/db/client";
import { expensesTable, type Expense } from "@/db/schema";
import { useTheme } from "@/hooks/use-theme";
import { CATEGORIES, NOTE_SUGGESTIONS } from "@/lib/categories";
import {
  addDays,
  formatShortDate,
  formatTime,
  isSameDay,
  startOfDay,
  withTimeOf,
} from "@/lib/dates";
import { CURRENCY, formatMoney, parseAmount } from "@/lib/money";

function formatAmountInput(minor: number) {
  return minor % 100 === 0
    ? String(minor / 100)
    : (minor / 100).toFixed(2).replace(/\.?0+$/, "");
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => {
        opacity.set(withTiming(0.85, { duration: 100 }));
        if (reducedMotion) return;
        scale.set(withTiming(0.96, { duration: 100 }));
      }}
      onPressOut={() => {
        opacity.set(withTiming(1, { duration: 120 }));
        if (reducedMotion) return;
        scale.set(withTiming(1, { duration: 120 }));
      }}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={[
        styles.chip,
        {
          backgroundColor: active ? theme.accent : theme.backgroundSubtle,
        },
        animatedStyle,
      ]}
    >
      <ThemedText
        style={[
          styles.chipText,
          { color: active ? theme.onAccent : theme.text },
          active && styles.chipTextActive,
        ]}
      >
        {label}
      </ThemedText>
    </AnimatedPressable>
  );
}

type Props = {
  visible: boolean;
  onClose: () => void;
  expense?: Expense;
};

export function AddExpenseModal({ visible, onClose, expense }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const [amount, setAmount] = useState(() =>
    expense ? formatAmountInput(expense.amount) : "",
  );
  const [category, setCategory] = useState<string>(
    () => expense?.category ?? CATEGORIES[0].key,
  );
  const [note, setNote] = useState(() => expense?.note ?? "");
  const [date, setDate] = useState(
    () => new Date(expense?.spentAt ?? Date.now()),
  );
  const [saving, setSaving] = useState(false);

  const today = startOfDay(new Date());
  const yesterday = addDays(today, -1);
  const isToday = isSameDay(date, today);
  const isYesterday = isSameDay(date, yesterday);
  const isCustom = !isToday && !isYesterday;
  const noteSuggestions = NOTE_SUGGESTIONS[category] ?? [];

  const parsed = parseAmount(amount);
  const hasPlus = amount.includes("+");
  const previewInvalid = hasPlus && parsed === null;
  const reducedMotion = useReducedMotion();
  const previewOpacity = useSharedValue(1);
  const wasPlus = useRef(hasPlus);

  useEffect(() => {
    if (hasPlus && !wasPlus.current) {
      previewOpacity.set(reducedMotion ? 1 : 0);
      previewOpacity.set(reducedMotion ? 1 : withTiming(1, { duration: 150 }));
    } else if (!hasPlus) {
      previewOpacity.set(1);
    }
    wasPlus.current = hasPlus;
  }, [hasPlus, previewOpacity, reducedMotion]);

  const previewAnimatedStyle = useAnimatedStyle(() => ({
    opacity: previewOpacity.value,
  }));

  function pickDate() {
    DateTimePickerAndroid.open({
      value: date,
      mode: "date",
      maximumDate: new Date(), // no future dates
      onValueChange: (_event, picked) => {
        if (picked) setDate(withTimeOf(startOfDay(picked), date));
      },
    });
  }

  function pickTime() {
    DateTimePickerAndroid.open({
      value: date,
      mode: "time",
      onValueChange: (_event, picked) => {
        if (picked) setDate(picked);
      },
    });
  }

  async function save() {
    if (saving) return;
    const minor = parseAmount(amount);
    if (minor === null) {
      Alert.alert(
        "Enter an amount",
        "Use numbers greater than 0, like 85, 120.50 or 45+25.",
      );
      return;
    }

    const original = expense ? new Date(expense.spentAt) : null;
    const sameDayAsOriginal = original !== null && isSameDay(date, original);
    const spentAt = isToday
      ? sameDayAsOriginal
        ? original.getTime()
        : Date.now()
      : date.getTime();
    const values = { amount: minor, category, note: note.trim(), spentAt };

    setSaving(true);
    try {
      if (expense) {
        await db
          .update(expensesTable)
          .set(values)
          .where(eq(expensesTable.id, expense.id));
      } else {
        await db.insert(expensesTable).values(values);
      }
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onClose();
    } catch {
      Alert.alert("Could not save expense", "Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={saving ? () => {} : onClose}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <ThemedView style={styles.screen}>
        <View
          style={[
            styles.header,
            {
              paddingTop: insets.top + Spacing.sm,
              backgroundColor: theme.background,
            },
          ]}
        >
          <ThemedText type="subtitle" style={styles.headerTitle}>
            {expense ? "Edit expense" : "New expense"}
          </ThemedText>
          <Pressable
            onPress={onClose}
            disabled={saving}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Cancel"
            accessibilityState={{ disabled: saving }}
          >
            <ThemedText
              style={[
                styles.headerAction,
                { color: theme.accent, opacity: saving ? 0.45 : 1 },
              ]}
            >
              Cancel
            </ThemedText>
          </Pressable>
        </View>

        <KeyboardAvoidingView behavior="padding" style={styles.screen}>
          <ScrollView
            ref={scrollRef}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.content}
          >
            {/* Amount hero: big number, no box */}
            <View style={styles.amountBlock}>
              <View style={styles.amountRow}>
                <ThemedText themeColor="textSecondary" style={styles.currency}>
                  {CURRENCY}
                </ThemedText>
                <TextInput
                  value={amount}
                  onChangeText={setAmount}
                  placeholder="0"
                  placeholderTextColor={theme.textSecondary}
                  keyboardType="decimal-pad"
                  autoFocus
                  selectionColor={theme.accent}
                  accessibilityLabel={`Amount in ${CURRENCY}`}
                  style={[styles.amountInput, { color: theme.text }]}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Add another amount"
                  onPress={() =>
                    setAmount((a) => (a && !a.endsWith("+") ? a + "+" : a))
                  }
                  style={({ pressed }: { pressed: boolean }) => [
                    styles.plus,
                    {
                      backgroundColor: theme.backgroundSubtle,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <ThemedText style={styles.plusText}>+</ThemedText>
                </Pressable>
              </View>
              <Animated.View style={previewAnimatedStyle}>
                <ThemedText
                  style={[
                    styles.preview,
                    {
                      color: previewInvalid
                        ? theme.danger
                        : hasPlus
                          ? theme.accent
                          : theme.textSecondary,
                    },
                  ]}
                >
                  {previewInvalid
                    ? "Check the numbers"
                    : hasPlus
                      ? `= ${formatMoney(parsed ?? 0)}`
                      : "Add several amounts with +, like 45+25"}
                </ThemedText>
              </Animated.View>
            </View>

            <View style={styles.section}>
              <ThemedText type="smallBold">Category</ThemedText>
              <View style={styles.chips}>
                {CATEGORIES.map((c) => (
                  <Chip
                    key={c.key}
                    label={`${c.emoji} ${c.key}`}
                    active={c.key === category}
                    onPress={() => setCategory(c.key)}
                  />
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <ThemedText type="smallBold">Date</ThemedText>
              <View style={styles.chips}>
                <Chip
                  label="Today"
                  active={isToday}
                  onPress={() => setDate(new Date())}
                />
                <Chip
                  label="Yesterday"
                  active={isYesterday}
                  onPress={() => setDate(withTimeOf(yesterday, date))}
                />
                <Chip
                  label={
                    isCustom ? `📅 ${formatShortDate(date)}` : "📅 Pick date"
                  }
                  active={isCustom}
                  onPress={pickDate}
                />
                {!isToday && (
                  <Chip
                    label={`🕒 ${formatTime(date.getTime())}`}
                    active={false}
                    onPress={pickTime}
                  />
                )}
              </View>
            </View>

            <View style={styles.section}>
              <ThemedText type="smallBold">Note</ThemedText>
              {noteSuggestions.length > 0 && (
                <View style={styles.chips}>
                  {noteSuggestions.map((s) => (
                    <Chip
                      key={s}
                      label={s}
                      active={note === s}
                      onPress={() => setNote(note === s ? "" : s)}
                    />
                  ))}
                </View>
              )}
              <ThemedInput
                value={note}
                onChangeText={setNote}
                placeholder="Lunch, coffee, taxi…"
                returnKeyType="done"
                onSubmitEditing={() => void save()}
                onFocus={() =>
                  setTimeout(
                    () => scrollRef.current?.scrollToEnd({ animated: true }),
                    150,
                  )
                }
              />
            </View>
          </ScrollView>

          <View
            style={[
              styles.footer,
              {
                paddingBottom: insets.bottom + Spacing.md,
                backgroundColor: theme.background,
              },
            ]}
          >
            <Pressable
              onPress={() => void save()}
              disabled={saving}
              accessibilityRole="button"
              accessibilityState={{ disabled: saving }}
              style={({ pressed }: { pressed: boolean }) => [
                styles.save,
                {
                  backgroundColor: theme.accent,
                  opacity: saving ? 0.55 : pressed ? 0.85 : 1,
                },
              ]}
            >
              <ThemedText style={[styles.saveText, { color: theme.onAccent }]}>
                {saving
                  ? "Saving…"
                  : parsed !== null
                    ? `Save ${formatMoney(parsed)}`
                    : expense
                      ? "Save changes"
                      : "Save expense"}
              </ThemedText>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </ThemedView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.md,
  },
  headerTitle: { fontSize: 24, lineHeight: 30, letterSpacing: -0.5 },
  headerAction: { fontSize: 16, fontWeight: "600" },
  content: {
    padding: Spacing.xl,
    paddingBottom: Spacing.xl,
    gap: Spacing.xxl,
  },

  amountBlock: { gap: Spacing.xs },
  amountRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  currency: { fontSize: 40, lineHeight: 56, fontWeight: "600" },
  amountInput: {
    flex: 1,
    fontSize: 56,
    fontWeight: "700",
    letterSpacing: -2,
    minHeight: 72,
    padding: 0,
    fontVariant: ["tabular-nums"],
  },
  plus: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  plusText: { fontSize: 26, lineHeight: 30, fontWeight: "600", marginTop: -2 },
  preview: { fontSize: 14, lineHeight: 20, fontWeight: "600" },

  section: { gap: Spacing.md },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radius.pill,
  },
  chipText: { fontSize: 14, lineHeight: 20, fontWeight: "500" },
  chipTextActive: { fontWeight: "700" },

  footer: {
    paddingTop: Spacing.md,
    paddingHorizontal: Spacing.xl,
  },
  save: {
    minHeight: 56,
    borderRadius: Radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  saveText: { fontSize: 16, fontWeight: "700" },
});
