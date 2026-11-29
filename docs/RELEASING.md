# Releasing

## 1. Everyday Changes (JS, Styles, Screens)
Use over-the-air updates for standard JavaScript and asset changes:

```bash
bunx eas-cli@latest update --channel preview --environment preview --platform android --message "Describe the change"
```

* **To apply the update:** Open the app, close it completely, and reopen it.

---

## 2. Native Changes (New Packages or `app.json` Edits)
Trigger a new binary build whenever you install native dependencies or modify app configuration:

```bash
bunx eas-cli@latest build -p android --profile preview
```

* **To apply the build:** Download and install the new APK. Once installed, you can return to using the `update` command for future JS changes.

---

## 3. Not Sure Which Command to Use?
Generate a fingerprint to check if your native runtime has changed:

```bash
bunx expo-updates fingerprint:generate --platform android
```

Compare the generated hash against the **Runtime version** of your installed build on [expo.dev](https://expo.dev):
* **Match:** Run the `update` command.
* **Different:** Run the `build` command.

---

## 4. Rollback a Bad Update
If a pushed update introduces a bug, revert it immediately:

```bash
bunx eas-cli@latest update:rollback
```
