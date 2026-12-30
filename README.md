# Duty Wallpaper

Your duty schedule on your lock screen. It runs entirely in the browser, works offline after the first visit, and can be installed on phones and desktops.

**Live site:** https://isaymotion.github.io/DutyWallpaper/

## Features

- Add schedule, monthly roster: choose a screenshot of the table with one row per doctor and one column per day. The colours are read on the device (js/grid.js): blue 24 hours, purple 16, red 8, yellow other activities. A review step shows the row enlarged under the dates, lets every day be corrected, and shows the total. Duty mates (24 and 16 hours), and the consultants on duty and on call on every duty day, are listed from the names the user keeps on the device; no names are stored in this repository.
- Roster pictures (js/views.js): from the same screenshot, three compressed pictures cut from its own pixels: the user's row, the row with the duty mates of the 24-hour duties, and the same rows with only those dates as columns. Made on the device; nothing is stored
- Notes under the table (`DutyParse.remarks` in js/parse.js): the Notes/Remarks lines of the month, typed or pasted, name the yellow days, add holidays as events, and decide who is on call. They are kept on the device per month.
- My posts for the year (`DutyParse.posts` in js/parse.js): the user's own row of the yearly posts table, a line per month ("Jan 2027: Wards", or "Feb 2027: OPU (1-14), ER/Triage (15-28)" for a split month). Every duty day added from a roster screenshot gets the post of its date; a button writes the posts on duty days already saved. Kept on the device.
- Add schedule, weekly table: paste the roster from Google Sheets or Excel, or open a CSV. The surname is matched and the duties, posts, hours and seniors are read on the device (js/parse.js). Photos of the weekly table need Claude.
- Schedule: edit days, add up to two events a day, fill the Pre-duty / Duty / From duty rotation.
- Wallpaper: canvas picture at the phone's exact size, clear of the clock and lower buttons (js/draw.js). Lettering is DejaVu Sans, in fonts/ (free licence).
- Tablets (iPad, Redmi Pad 2 9.7, Android tablets): sideways (the default, in the screen's own shape), upright, or a square picture whose middle reads both ways; a week with a consultants column, or 4 weeks on one picture (`tablet()` in js/draw.js).
- Several pictures at once: the next 4 weeks, for every device ticked, saved together through the share sheet or as downloads.
- Home screen with tiles for every screen and a What's new line.
- Menu: docked sidebar on desktop (with a hide/show button), slide-in drawer on phones, plus a bottom tab bar (Home, Menu, What's new, About).
- Search from the top bar (press `/`), with suggestions and a full results page at `#/search/<query>`.
- Back and forward buttons in the top bar, `Alt+Left` / `Alt+Right`, and scroll position restored when you go back.
- Light, dark or match-device theme, a text-size control (Aa), and an English / Tagalog language setting. All are remembered on the device and can be changed in **About > Settings**.
- An "Other apps" group at the end of the menu linking to the other isaymotion apps (opens in a new tab).
- What's new page with a "new" badge for entries you have not seen.
- Backup: export everything the app saves on this device to a file, import it elsewhere, and undo the last import.
- Accessible by default: skip link, visible focus, reduced-motion support, safe-area padding for notched phones.
- No build step and no dependencies. Progress and settings are saved in the browser on each device.

## Files to upload

Upload everything in this folder to the root of the repository, keeping the folder structure:

```
.nojekyll               (empty file; tells GitHub Pages not to run Jekyll)
README.md
index.html              App shell (top bar, sidebar menu, footer, bottom tabs)
css/app.css             Styles (light and dark themes)
js/parse.js, js/draw.js Table reader and wallpaper drawing
js/grid.js              Roster screenshot reader (colours only, no text)
fonts/                  DejaVu Sans, used on the wallpaper
js/app.js               Router, menu, views (VIEWS), navigation (NAV), search, theme, backup
data/app-meta.js        App name, version, attribution (window.APP_META), menu links (window.APP_LINKS)
                        and the commented MIGRATE_KEYS example
data/changelog.js       What's new entries (window.APP_CHANGELOG)
data/hospital.js        Hospital, program, posts and year levels (window.HOSPITAL), shared across apps
data/strings.js         Shell UI strings in English and Tagalog (window.STRINGS)
icons/                  icon-192.png, icon-512.png, icon-maskable-512.png (required),
                        favicon-32.png, favicon-64.png, apple-touch-icon.png (recommended)
manifest.webmanifest    Install metadata
sw.js                   Offline cache
```

The `icons/` folder ships empty (`.gitkeep`). Add the PNG icons before publishing; the header logo uses `icons/icon-192.png`.

## Publish on GitHub Pages

1. Create a new repository named `dutywallpaper` on GitHub and upload all files in this folder, keeping the folder structure.
2. In the repository, open **Settings > Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.
4. After a minute the site is live at `https://isaymotion.github.io/dutywallpaper/`.
5. On a phone, open that link, then use **Add to Home Screen** (iPhone Safari) or **Install app** (Android Chrome).

There is no build step and no dependencies. To preview locally, run `python3 -m http.server` in this folder and visit `http://localhost:8000`.

## Adding a screen

1. In `js/app.js`, inside the `APP VIEWS` section, add `VIEWS.myscreen = function (arg) { return '<div class="wrap page">...</div>'; };` (use `esc()` on any data).
2. Add one entry to the `NAV` array: `{ label: 'My screen', href: '#/myscreen', icon: 'star', group: 'Screens' }`. That adds it to the sidebar, the drawer and the home tiles.
3. Optional: add rows to `SEARCH_INDEX` (`{title, text, href, kind}`) so the screen shows up in search.
4. Add an entry to the top of `data/changelog.js` and bump the version (below).

Reusable CSS classes are in `css/app.css`: `btn`, `btn--solid`, `link-btn`, `filters`/`filter`, `seg`, `card`, `row`, `callout`, `table-wrap`, `page`/`page__head`, `crumb`, `empty`, `badge`, `meter`. The `#/example` screen shows them. Flashcards, quizzes and spaced repetition are not included; copy them from the Stahl or DSMVapp repos if a study app needs them.

## How to Use guide and tour

`data/howto.js` holds this app's own topics and tour steps; `js/tour.js` is the shared engine (same file in every isaymotion app, never edit it here). When a screen changes, update the steps that point at it and run `check_howto.py` from the app-howto-tour skill.

## Shared data, languages and other apps

- `data/hospital.js` defines `window.HOSPITAL` (hospital name, program, province, posts, year levels, form prefix). It is shared across the apps: edit it in one place and copy the file to the others instead of hardcoding these values.
- `data/strings.js` defines `window.STRINGS = { en, tl }` for the shell's own UI text. Use `t('key')` in `js/app.js`; it falls back to English, then to the key. The Tagalog values are a draft until Dr. Navarro reviews them. Add the same key to both languages when you add shell text.
- `window.APP_LINKS` (in `data/app-meta.js`) feeds the "Other apps" menu group. The entry matching this app's own repo slug is skipped, so the same list works in every app. These links never appear in the home tiles, search or tab bar.
- `window.MIGRATE_KEYS` (optional; a commented example is in `data/app-meta.js`) is for a restyled app whose storage prefix changed: at startup each saved key under an old prefix is copied under the new prefix and the old key removed, so saved progress survives.

## Version and What's new

- The app version is a semantic version string (for example `1.0.0`). It lives in `data/app-meta.js` (`version`), in the first entry of `data/changelog.js`, and in `sw.js` (`VERSION`).
- `data/changelog.js` is newest first. Each entry is `{version, date, title, items:[{type, text}]}` where `date` is ISO `YYYY-MM-DD` and `type` is `feature`, `update`, `correction` or `content`. Write plain sentences, sentence-case titles, no emoji, and start an item with the feature name and a colon.
- For every release: add the changelog entry at the top, update `version` in `data/app-meta.js`, set `VERSION` in `sw.js` to the same version (this makes returning users get the new files), and update "Latest version December 2026" in `index.html`, `data/app-meta.js` and this README.
- The unseen badge is keyed on the version string: visitors see a count of entries newer than the last version they opened on the What's new page.
- Storage keys start with `dw:v1:`, and cache names start with `dutywallpaper-`. All isaymotion apps share one origin (`isaymotion.github.io`), so keep both unique per app. Do not change them after release, or saved data will be lost.

## Attribution

App created by Isabella Navarro, MD. Latest version December 2026. isaymotion@gmail.com

A tool for the Psychiatry and Public Mental Health Residency Training Program, Mariveles Mental Wellness and General Hospital. Everything you enter stays on this device unless you export it; nothing is sent to a server.
