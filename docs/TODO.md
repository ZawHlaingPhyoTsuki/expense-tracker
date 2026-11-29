# Future Features

## Most valuable

- **Backup and export** — Data lives only in local SQLite; uninstall/phone loss loses everything. Add "Export CSV" in Settings (`expo-file-system` + `expo-sharing`), then add import as a follow-up.
- **Monthly budget** — Set one number in Settings, show "฿X left" on the home hero, and tint the daily strip when over pace.
- **Undo instead of delete dialog** — Delete immediately, show a snackbar with "Undo" for a few seconds. Keep confirmation only if needed.
- **Tap a month to jump to it** — On Months, tapping a row or chart bar should open Daily on that month.

## Worth doing next

- **Search and filter** — Search expenses by note or category. Tap a daily-strip bar to show that day, or tap a category pill to filter.
- **Custom categories** — Add a categories table and small editor; replace the fixed seven categories.
- **Smarter add flow** — Remember last category, put most-used categories first, and offer "repeat last expense".
- **Haptics** — Light haptic on save, delete, and month change.

## Later

- **Currency setting** — `฿` is hardcoded in `src/lib/money.ts`.
- **Daily reminder notification** — Remind user to log expenses.
- **Home screen widget / quick-add shortcut**.

## Notes

- **Calendar style with time** — Existing idea; refine date/time picking/display.
