# WhatADay — v1.0

A mobile-first, dark-mode, local-first planner. No build tools, paid API, or server are required for the core app. All seven initial categories are customizable. This is an early working release, not a fully tested production service.

## Start using it

1. Unzip the project into a folder.
2. Double-click `index.html` to open it in a browser on your computer. You may also use the separate WhatADay-preview.html file provided with this project. Some browsers restrict local-file storage; use localhost or a hosted site for reliable storage.
3. On a Mac, if Python 3 is installed, open Terminal, type `cd ` (with a space), drag the unzipped folder into Terminal, press Return, and run `python3 -m http.server 8000`. Open http://localhost:8000/ in Safari or Chrome. Keep the Terminal window open while testing.
4. Go to More → Appearance & preferences to choose your name, color, layout, default tab and planning hours. To see an example day, use the Load a sample day button. Sample items are explicitly labeled and can be deleted individually.

## Put it on your iPhone for free

The simplest deployment is GitHub Pages. The website code will be public on a free GitHub account, but your locally stored tasks are not part of the repository. Do not upload any exported personal backups, tokens, credentials or private calendar files.

1. Create a free account at https://github.com/ and create a **public** repository named `whataday`.
2. On the repository page, use Add file → Upload files. Upload the files **inside** the unzipped WhatADay folder (not the enclosing folder): `index.html`, `manifest.webmanifest`, `sw.js`, `icon-192.png`, `icon-512.png` and `.nojekyll`. The README is optional. If your file picker hides `.nojekyll`, the core app can still be served without it.
3. Commit the files to the `main` branch.
4. Open Settings → Pages, set Source to Deploy from a branch, select `main` and `/ (root)`, and save. When the published URL is available, open it. Typical URL: `https://YOUR-USERNAME.github.io/whataday/`. Use HTTPS.
5. On iPhone, open the published URL in Safari. Tap Share (or the page menu and then Share), choose Add to Home Screen, enable Open as Web App if the option appears, and tap Add.
6. Open the home-screen icon. Create a test task, close and reopen, then turn on Airplane Mode and reopen to check offline behavior after the first successful online load. Test calendar swipes, editing and the quick-add button on your actual device.

Keep the URL and path stable. Browser data is per origin; the standalone preview, localhost, hosted site and installed iPhone app may have separate data. Use the JSON export/restore feature when moving between them. Restoring replaces the current workspace; export it first. Your public URL can be opened by others, but they get their own local workspace. No authentication or cloud task sync is implemented yet. Anyone with access to your unlocked browser/device may be able to access your data. This app is not appropriate for confidential student, clinical, employer or patient records.

GitHub Pages guide: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
Apple install guide: https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios

## Features

- Today, month/week/day/agenda calendar, task views, projects, search and quick capture.
- Tasks vs. events; distinct planned date, deadline and optional deadline time; time blocks, durations, priority, notes and subtasks.
- Recurring tasks create the next occurrence upon completion; reopening does not remove a generated occurrence. Event recurrence is not implemented for manually created events.
- Review overdue tasks; reschedule without changing the deadline. Past due deadlines remain marked until completion.
- Smart planning searches for five nonoverlapping suggestions in the next 14 days within available hours and before the deadline; it doesn't move anything without approval. All-day events block the day. It uses local rules, not AI. It is not a full workload optimizer; time zones/DST and complex recurring events need further testing.
- Quick capture recognizes today/tomorrow and times like 2pm, not arbitrary language.
- Custom functions are user-defined resettable checklists. A separate feature-request button saves an idea locally (it does not implement arbitrary code or send the request anywhere).
- Completion analytics, appearance preferences, custom categories and JSON backups.
- Swipe right on task rows to complete; swipe horizontally on week/month calendars. Tap item to edit. No drag-and-drop or long-press gestures yet.
- Installable PWA shell and offline cache after first successful HTTPS load. Offline caching and iPhone behavior need real-device verification.
- No background notifications, automatic cloud task sync, account login or multiuser support yet. Local backups are the current cross-device transfer mechanism.

## Connect Google Calendar (optional, experimental)

WhatADay has a user-triggered, read-only import from the **primary** Google Calendar. The import window is 30 days in the past through 180 days in the future. It refreshes local copies and does not write changes to Google. Calendar credentials are not included. Sign-in may require a browser tab instead of installed PWA, and popup limitations can vary by browser. If that happens, use ICS import and export instead. Do not publish any client secrets.

1. Publish the website first so you have its stable HTTPS URL.
2. Visit https://console.cloud.google.com/ and create a project.
3. Enable the Google Calendar API. Configure the OAuth consent screen / Google Auth Platform. For personal testing, choose the appropriate audience (external if using a personal Gmail account) and add your own email as a test user, if required.
4. Create an OAuth client ID of type Web application. Add your **origin** to Authorized JavaScript origins (e.g. `https://YOUR-USERNAME.github.io` — no repository path). The app uses Google's token model, not a server redirect or client secret.
5. Open WhatADay → More → Calendar connections. Paste the OAuth client ID in Google Calendar, then tap Connect & refresh. Approve read-only calendar access. Repeat when you need to refresh.
6. If authorization is blocked or the popup fails, re-check allowed origins and test users. A first tap may need to load the sign-in library; retry once after it loads. Google tokens are held in memory only.

Official guide: https://developers.google.com/workspace/calendar/api/quickstart/js

## Connect Outlook / UNT (optional, experimental)

WhatADay uses Microsoft Graph's delegated `Calendars.Read` permission and a browser sign-in popup, for your default Outlook calendar. UNT may restrict application registration or consent; do not attempt to bypass its controls. If denied, ask UNT IT or export an approved calendar file.

1. Go to https://entra.microsoft.com/ → App registrations → New registration. Choose the account types your app should support, if the tenant allows this.
2. In Authentication add the **Single-page application** platform, with the exact redirect URI you will use for WhatADay, such as `https://YOUR-USERNAME.github.io/whataday/index.html`. Open that exact URL when connecting. Don't create or use a client secret.
3. In API permissions add Microsoft Graph → Delegated permissions → Calendars.Read. Follow your organization's consent requirements.
4. Copy the Application (client) ID. For an organization-only app also copy the Directory (tenant) ID; for a multi-tenant app use `common` if appropriate.
5. Enter these values in WhatADay → More → Calendar connections, and tap Connect & refresh. You may need to retry if a browser blocks the popup while the library is loading.
6. Imported events are local copies; repeat the refresh to update. Edits in WhatADay are not sent to Outlook. Microsoft sign-in state uses session storage, and tokens are not exported in backups.

Microsoft Graph: https://learn.microsoft.com/en-us/graph/api/user-list-calendarview?view=graph-rest-1.0

**Neither external OAuth integration has been end-to-end verified with a real account.** No client IDs or organizational permissions were supplied. The basic ICS importer supports standard single-instance VEVENTs, UTC and floating local times. It doesn't interpret arbitrary TZID rules, recurrence exceptions or recurring series; check the dates after import. ICS export represents scheduled items as calendar events, not native provider tasks.

## What's inside

- `index.html`: complete HTML, CSS and JavaScript UI and local planner logic. Open in VS Code to customize.
- `manifest.webmanifest`: installation details for the PWA.
- `sw.js`: app-shell service worker for offline access. Increment `CACHE` when changing files in a later release.
- `icon-192.png`, `icon-512.png`: application icons.
- `.nojekyll`: static deployment marker.

Testing performed: JavaScript syntax check and Node-based logic smoke tests with a stub DOM (date math, basic quick capture, recurring completion, local persistence, ICS import and duplicate prevention, all ten screen renders, scheduling suggestions). Browser navigation was blocked by the execution environment policy; actual rendering, real iOS touch interactions, browser storage persistence and provider OAuth remain unverified. Before relying on the app, test these flows yourself and export regular backups.

## Next milestone

Add authenticated cloud storage with per-user access controls, conflict-safe synchronization and separate private settings; then reliable background reminders, live two-way calendar sync where authorized, richer custom modules and more layout controls. These require account setup and real-device testing. Do not use service-role keys or private credentials in a public static site.
