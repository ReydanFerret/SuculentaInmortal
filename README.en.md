# Suculenta Inmortal

[Versión en español](README.md)

A responsive web app for organizing succulent care. It can also run as an Android app with Capacitor or as a Windows desktop app with Electron.

## User guide

[Open or download the PDF user guide](output/pdf/Manual_de_usuario_Suculenta_Inmortal.pdf). It has separate Spanish and English indexes and screenshots of the web app, including confirmations, reminders, backups, and the gallery.

## Features

- Keep plant records with names, species, locations, notes, photos, watering and fertilizing schedules, and light needs.
- View watering and fertilizing schedules, log completed care, and undo a plant's latest group of care entries if needed. The app confirms each log without reopening the calendar; undoing synced care requires an internet connection.
- Search plants by name, species, location, or notes (accent-insensitive); filter and sort them, and browse dated gallery photos in a navigable full-screen viewer.
- Keep a growth journal with notes and photos. When a plant has at least two photos, compare two dates side by side.
- Record temperature and humidity for each plant. The journal shows general cold, heat, and high-humidity notices based on the latest measurement and saved location. It does not use weather forecasts or automatically read sensors.
- Track cuttings with up to 10 progress photos, see how long they have been growing, highlight overdue reviews, filter the list, and update each next review date. Record whether they survived transplanting.
- Track pests, diseases, and treatments with progress photos, filters, and overdue follow-up reminders.
- Identify plants with Pl@ntNet using your own API key, choose a photo from the gallery, and browse the 20 most recent identifications saved on the device.
- Set watering and fertilizing reminders for all plants or individual plants. Android uses local notifications; the web app can receive push notifications with its tab closed, and Windows stays in the system tray while sending reminders.
- Test web push delivery with the “Test web notification” button; regular reminders are sent only when a care task is due.
- Switch between light and dark themes, choose the main color, and add up to 10 photos to rotate as the background. Background photos stay on the device and are not synced with PocketBase.
- Switch the interface between Spanish, English, French, Italian, Esperanto, and Interlingua; the preference is saved to the account and device.
- Enjoy falling snowflakes in December. The animation is hidden when the system requests reduced motion.
- Estimate and export/import JSON backups of plants, photos, journals, care logs, measurements, cuttings, and health records. Each export asks whether to include photos; Android lets you choose where to save the file. Sign-in and a PocketBase connection are required. Import adds copies without replacing existing data; backups are limited to 40 MB.
- Continue using local data offline and sync pending changes when the connection returns.

## Requirements

- Node.js 22 or later and npm.
- For Android: Android Studio and the Android SDK.
- To build Windows from Windows: the project's Electron dependencies.
- A PocketBase instance for accounts and cloud sync. The app can also run in local mode.

## Web development

```sh
npm ci
npm run build:web
```

This prepares `www/` with the web app and its dependencies. Serve that folder from a web server. Push notifications require HTTPS, browser permission, a PocketBase session, the `notificaciones_push` collection, and the GitHub Actions secrets described in [POCKETBASE_MOBILE.md](POCKETBASE_MOBILE.md). The public workflow checks reminders every five minutes; GitHub may delay a scheduled run. The theme, color, and background photos are stored locally in each browser or installation.

The public website is deployed to [GitHub Pages](https://reydanferret.github.io/SuculentaInmortal/) automatically when web changes are pushed to the `pocketbase` branch. You can also run the workflow manually from GitHub's **Actions** tab.

## Android

```sh
npm ci
npm run android:sync
npm run android:open
```

Open the project in Android Studio and build it there. Android reminders are scheduled as local notifications when enabled and the required system permissions are granted.

## Windows

To start the app during development:

```sh
npm ci
npm run windows:dev
```

To build the installer and portable app:

```sh
npm run windows:dist
```

The installers are saved in `release/windows/`. Closing the window keeps the app in the system tray so reminders can continue; use the tray menu to exit completely. If you exit the app or shut down Windows, reopen it to resume reminders.

## PocketBase and external services

The app uses [this PocketBase instance](https://kewfzeqnb8obr0b.ba7w.pocketbasecloud.com) to authenticate accounts and sync plants, journals, care logs, measurements, cuttings, and health records. New accounts can save a preferred language (Spanish, English, French, Italian, Esperanto, or Interlingua), and later changes are saved to the profile. This requires an optional `idioma` field in the `users` auth collection; see [POCKETBASE_MOBILE.md](POCKETBASE_MOBILE.md). The server address is fixed in the app, and addresses saved by older versions are updated automatically. If your account was on another server, create an account on this instance. Local mode is also available without an account.

See [POCKETBASE_MOBILE.md](POCKETBASE_MOBILE.md) to prepare the collections schema and access rules.

To send web notifications while the app is closed, import the `notificaciones_push` collection from `pocketbase_mobile_import.json` with `deleteMissing` disabled. Add the `POCKETBASE_SUPERUSER_EMAIL`, `POCKETBASE_SUPERUSER_PASSWORD`, and `VAPID_PRIVATE_KEY` secrets in GitHub as described in [POCKETBASE_MOBILE.md](POCKETBASE_MOBILE.md). Use the “Test web notification” button to verify push without preparing an overdue plant. The public repository runs the free `Enviar recordatorios web` workflow every five minutes; scheduled runs may be delayed. Android schedules local notifications on the device and does not depend on GitHub Actions.

Plant identification requires a [Pl@ntNet](https://my.plantnet.org/) API key, which is stored on the device. The selected photo is sent to that service for analysis.

## Automated builds

GitHub Actions builds Windows installers and test APKs for every branch. They are available as run artifacts (Windows for 30 days and Android for 14 days). APKs are named `SuculentaVer.<version>.apk`; debug APKs include the `-debug` suffix. If signing secrets are missing, the test APK is a debug build and cannot update a signed installation.

To publish a version, increment `version` in `package.json` and push the change to the `pocketbase` branch. The workflow automatically creates a `vX.Y.Z` tag and starts publishing. You can also rerun “Publish app updates” manually and provide a tag matching the version, such as `v1.2.0`. The GitHub release includes the NSIS installer, the portable app, and the signed APK.

The release APK requires the stable secrets `ANDROID_SIGNING_KEY_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, and `ANDROID_KEY_PASSWORD`. Keep these values unchanged between versions so Android accepts updates. The first time you use the updater, install a signed APK manually. After that, the app checks for updates at launch and when it returns to the foreground, and retries every 30 minutes. Once you accept an update, it downloads the APK and opens Android's installer, which asks you to confirm each installation.

On Windows, automatic updates work for the app installed with the NSIS installer. It checks at launch, when the window regains focus, and every 15 minutes, downloads the new version, and lets you restart to install it. The portable version must be updated manually.

## Technologies

HTML, CSS, and JavaScript for the interface; PocketBase for authentication and sync; Capacitor for Android; and Electron for Windows.
