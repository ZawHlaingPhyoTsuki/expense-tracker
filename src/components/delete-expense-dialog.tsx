import { useState } from "react";
import { Alert, Modal, Pressable, StyleSheet, View } from "react-native";
import { eq } from "drizzle-orm";
import * as Haptics from "expo-haptics";

import { Radius, Spacing } from "@/constants/theme";
import { ThemedText } from "@/components/themed-text";
import { db } from "@/db/client";
import { expensesTable, type Expense } from "@/db/schema";
import { useTheme } from "@/hooks/use-theme";
import { emojiFor } from "@/lib/categories";
import { formatMoney } from "@/lib/money";
import { useThemePreference } from "@/providers/theme-preference";

type Props = { expense: Expense | null; onClose: () => void };

export function DeleteExpenseDialog({ expense, onClose }: Props) {
  const theme = useTheme();
  const { currency } = useThemePreference();
  const [deleting, setDeleting] = useState(false);

  function close() {
    if (!deleting) onClose();
  }

  async function onDelete() {
    if (!expense || deleting) return;
    setDeleting(true);
    try {
      await db.delete(expensesTable).where(eq(expensesTable.id, expense.id));
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setDeleting(false);
      onClose();
    } catch {
      setDeleting(false);
      Alert.alert("Could not delete expense", "Please try again.");
    }
  }

  return (
    <Modal
      visible={expense !== null}
      transparent
      animationType="fade"
      onRequestClose={close}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <Pressable accessible={false} style={styles.backdrop} onPress={close}>
        <Pressable
          accessible={false}
          style={[styles.card, { backgroundColor: theme.background }]}
          onPress={() => {}}
        >
          <ThemedText style={styles.title}>Delete this expense?</ThemedText>

          {/* The expense being deleted, shown like its row on the list */}
          {expense ? (
            <View
              style={[
                styles.preview,
                { backgroundColor: theme.backgroundSubtle },
              ]}
            >
              <ThemedText style={styles.emoji}>
                {emojiFor(expense.category)}
              </ThemedText>
              <ThemedText numberOfLines={1} style={styles.previewTitle}>
                {expense.note || expense.category}
              </ThemedText>
              <ThemedText style={styles.previewAmount}>
                {formatMoney(expense.amount, currency)}
              </ThemedText>
            </View>
          ) : null}

          <ThemedText themeColor="textSecondary" style={styles.note}>
            This cannot be undone.
          </ThemedText>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={close}
              disabled={deleting}
              style={({ pressed }) => [
                styles.button,
                {
                  backgroundColor: theme.backgroundSubtle,
                  opacity: deleting ? 0.5 : pressed ? 0.8 : 1,
                },
              ]}
            >
              <ThemedText style={styles.buttonText}>Keep</ThemedText>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              onPress={() => void onDelete()}
              disabled={deleting}
              style={({ pressed }) => [
                styles.button,
                {
                  backgroundColor: theme.danger,
                  opacity: deleting ? 0.55 : pressed ? 0.85 : 1,
                },
              ]}
            >
              <ThemedText style={[styles.buttonText, { color: "#fff" }]}>
                {deleting ? "Deleting…" : "Delete"}
              </ThemedText>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    padding: Spacing.xl,
  },
  card: {
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  title: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  preview: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  emoji: { fontSize: 22, lineHeight: 28 },
  previewTitle: { flex: 1, fontSize: 15, lineHeight: 22, fontWeight: "600" },
  previewAmount: {
    fontSize: 15,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  note: { fontSize: 13, lineHeight: 18 },
  actions: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginTop: Spacing.sm,
  },
  button: {
    flex: 1,
    minHeight: 52,
    borderRadius: Radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { fontSize: 15, fontWeight: "700" },
});
