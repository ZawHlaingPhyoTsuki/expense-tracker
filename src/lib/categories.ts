export const CATEGORIES = [
  { key: "Food", emoji: "🍜" },
  { key: "Transport", emoji: "🚇" },
  { key: "Shopping", emoji: "🛍️" },
  { key: "Bills", emoji: "💡" },
  { key: "Health", emoji: "💊" },
  { key: "Fun", emoji: "🎬" },
  { key: "Other", emoji: "📦" },
] as const;

/** Quick-pick notes shown under the Note field for each category. */
export const NOTE_SUGGESTIONS: Record<string, readonly string[]> = {
  Food: ["Breakfast", "Lunch", "Dinner", "Snack", "Drink", "Water", "Coffee"],
  Transport: ["BTS", "MRT", "Grab", "Bolt", "Petrol", "Parking"],
  Shopping: ["Groceries", "Clothes", "Household", "Online order"],
  Bills: ["Electricity", "Water", "Internet", "Phone", "Rent"],
  Health: ["Pharmacy", "Doctor", "Hospital", "Gym"],
  Fun: ["Movie", "Game", "Drinks out", "Concert"],
  Other: ["Gift", "Donation", "Fees", "Top-up"],
};

export function emojiFor(category: string): string {
  return CATEGORIES.find((c) => c.key === category)?.emoji ?? "📦";
}