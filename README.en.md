# Suculenta Inmortal

[Español](README.md) · **English** · [Français](README.fr.md) · [Italiano](README.it.md) · [Esperanto](README.eo.md) · [Interlingua](README.ia.md)

A plant care app for organizing your succulents. Available on the web, Android, and Windows.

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
- Set watering and fertilizing reminders with its own time for each plant. Android uses local notifications; the web app can receive push notifications with its tab closed, and Windows stays in the system tray while sending reminders.
- Test web push delivery with the “Test web notification” button; regular reminders are sent only when a care task is due.
- Switch between light and dark themes, choose the main color, and add up to 10 photos to rotate as the background. Background photos stay on the device.
- Switch the interface between Spanish, English, French, Italian, Esperanto, and Interlingua; the preference is saved to the account and device.
- Enjoy falling snowflakes in December. The animation is hidden when the system requests reduced motion.
- Estimate and export/import JSON backups of plants, photos, journals, care logs, measurements, cuttings, and health records. Each export asks whether to include photos; Android lets you choose where to save the file. You need an account and an internet connection. Import adds copies without replacing existing data; backups are limited to 40 MB.
- Continue using local data offline and sync pending changes when the connection returns.

## Getting started

Open the [web app](https://suculentainmortal.vercel.app) or download the latest Android or Windows version from [Releases](https://github.com/ReydanFerret/SuculentaInmortal/releases/latest). Create an account to sync plants and care records across devices, or choose local mode to keep data on that device.

The app is available in Spanish, English, French, Italian, Esperanto, and Interlingua. Change the language from the app menu; when you use an account, the app remembers your choice.

Turn on reminders and allow browser or system notifications when prompted. The Windows app can continue sending reminders from the system tray while it is running.

Plant identification requires your own [Pl@ntNet](https://my.plantnet.org/) API key. The photo you choose is sent to that service for analysis.

To keep or transfer your data, use **Export backup** and **Import backup** in My plants. You can choose whether to include photos when exporting.
