# Duty Wallpaper handoff (28 Dec 2026, after v1.1.0)

## 1. Project and audience
- Duty Wallpaper turns Dr. Isabella Navarro's MMWGH duty schedule into a lock screen wallpaper for her iPhone 14 Pro Max (1290 x 2796). She is a first-year psychiatry resident from January 2027.
- Repo: `isaymotion/DutyWallpaper` (public). Site files on `main`, test tools on `dev-tools`.
- Live site: https://isaymotion.github.io/DutyWallpaper/ (GitHub Pages is on).
- Claude artifact with photo reading (still v1.0.0): https://claude.ai/artifact/5Er5XeEEqjNUE3gcKjqee8
- v1.1.0 was pushed to main on 28 Dec 2026, commit `d9d47c9`.

## 2. Fixed rules
- Attribution, exact: `App created by Isabella Navarro, MD. Latest version <Month YYYY>. isaymotion@gmail.com`.
- Storage prefix `dw:v1:` and cache prefix `dutywallpaper-`. Never change them.
- The repo is public. Never commit a roster screenshot, a list of staff names, or staff names in placeholders or examples.
- She only ever gets screenshots of the roster, never the Sheet.
- Duty mates: residents on blue (24 h) or purple (16 h) on the same date as her duty.
- Consultants: rows 1-12 of the roster (1-9 psychiatry, 10-12 neurology). Show every consultant on duty on her duty days, whatever the hours.
- Clock times: 8 h duty is 7:00 AM to 5:00 PM. 24 h duty starts 7:00 AM (8:00 AM on Saturday and Sunday) and ends 5:00 PM the next day, or 8:00 AM when the next day is a weekend.
- Always show her the read of her row for checking; an earlier hand read swapped two dates.
- Shared shell files `js/tour.js`, `js/offline.js`, `js/skins.js` are never edited in this repo.
- Her working preferences: a copy-pastable handoff every 2 messages; subagents for simpler tasks.

## 3. Architecture and data formats
Plain HTML, CSS and JS, no build step.
- `js/grid.js`: `DutyGrid.analyze({width,height,data}, nDays)` reads a roster screenshot by colour only. Returns `{cells, rows, left, right, cw, rowH, warnings, error}`. Cell codes: `B` 24 h (blue), `P` 16 h (purple), `R` 8 h (red), `Y` activity (yellow), `x` off, `o` other writing (OC, leave), `''` empty.
- `js/parse.js`: `DutyParse.read()` for the old weekly table (Pre-duty / Duty / From duty rows); `DutyParse.roster(cells, {year, month, me, cons, names, all})` returns `{entries:[{iso, code, type, with, cons, oc, nextOff}], total, unread}`; `shortNames`, `findRow`, `surname`.
- `js/draw.js`: canvas wallpaper. Types: `pre`, `duty`, `from`, `off`, `h24`, `h16`, `h8`, `act`. Consultants are drawn in the Events column when the day has no event, otherwise as a small line.
- `js/app.js`: screens. Roster screenshot code is the block starting `/* ----- Roster screenshot`; `autoTime(iso, type, nextOff)` holds the clock rules.
- Saved data: `dw:v1:days` = `{"2027-01-07": {type:"h24", post:"", time:"7:00 AM → Fri 5:00 PM", with:"De Leon", cons:"Rivera 8h", ev:[]}}`; `dw:v1:roster` = `{names:"one per line", cons:12, row:27}`; `dw:v1:cfg` = wallpaper settings.

## 4. Recipe for a release
1. Clone main. Make the change.
2. Bump the version in `data/app-meta.js`, the top entry of `data/changelog.js`, and `VERSION` in `sw.js`. Update "Latest version <Month YYYY>" when the month changes (index.html, app-meta.js, README).
3. If a screen changed, update `data/howto.js`.
4. Run `make_offline_list.py`, then `check_design.py`, `check_sw.py`, `check_howto.py` (isaymotion-app-design and app-howto-tour skills). All must say PASS.
5. Run the tools in section 5 on the latest roster screenshot.
6. Ask her before pushing to main.

## 5. Commands
```
git clone --depth 1 https://github.com/isaymotion/DutyWallpaper dw
git -C dw fetch origin dev-tools && git -C dw worktree add ../dt FETCH_HEAD
python3 dt/tools/to_rgba.py SCREENSHOT.png jan.rgba        # prints width height
node dt/tools/roster_test.js dw jan.rgba W H 2027 1 names.txt Navarro RxxRRRBYYYRRRRRxxBRRRBxxRRRRRBx
(cd dw && python3 -m http.server 8765 &)
python3 dt/tools/ui_test.py SCREENSHOT.png names.txt 2027-01 OUTDIR
```
Passing: `PASS row matches`, 30 rows, total 32; the UI test prints the calendar, the duty mates list, `days saved: 31` and `page errors: []`.

## 6. Status
| Item | State |
|---|---|
| v1.0.0 weekly table paste and photo with Claude | live |
| v1.1.0 roster screenshot reader, review step, duty mates, consultants, new duty types and times | pushed to main, commit d9d47c9 |
| January 2027 read (row 28) | correct against her confirmed row |
| Design, offline and tour checks | pass |
| Live site showing 1.1.0 | not confirmed (it still served 1.0.0 just after the push) |
| Screenshot from her own phone, saving on her iPhone | not tested |
| Claude artifact copy | still 1.0.0 |

Confirmed January 2027, her row 28: 8 h duty Jan 1, 4-6, 11-15, 19-21, 25-29; 24 h duty Jan 7, 18, 22, 30; Bootcamp (yellow) Jan 8-10; off Jan 2-3, 16-17, 23-24, 31; total 32.

## 7. Next steps
1. Confirm the live site shows 1.1.0, then have her try it on her iPhone with her own screenshot and paste the 30 names once.
2. Get her answers on the open choices: is the 8:00 AM clock-out also right when the next day is an X on a weekday; should OC consultants appear on the wallpaper as "on call"; should consultants be listed on 8 h days by default.
3. Update the Claude artifact copy to 1.1.0 if she still uses it.
4. Ideas not built: reading the remarks to label yellow days; a month-at-a-glance wallpaper.
Next version is 1.1.1 or 1.2.0; next cache name `dutywallpaper-<version>`.

## 8. Pitfalls learned
- Screen text has coloured fringes (ClearType), so only solid 4 x 4 colour counts as a cell.
- JPEG copies turn purple bluish; the purple rule is `g < 82`, blue is `g >= 82`.
- The Total check cannot catch a duty that slid one column; the enlarged strip and calendar are the real check.
- Never repaint the review on blur: a repaint under a tap loses the tap. Names repaint 700 ms after typing stops.
- Playwright: `select_option('27')` matches the label before the value; `locator.click()` on buttons near sticky bars can miss, so click by coordinates.
- `check_howto.py` takes over two minutes; give it a long timeout.
- Hash changes are not navigations: wait with `wait_for_function("location.hash===...")`.

## 9. Files to re-attach
- The roster screenshot for the month being tested (January 2027 for the baseline). Needed for any change to `js/grid.js`.
- The 30 names in table order (`names.txt`, one per line). Ask her, or read them from the screenshot. Needed for the duty mates tests.
