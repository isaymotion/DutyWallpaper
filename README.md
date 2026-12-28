# Duty Wallpaper dev tools (branch dev-tools)

Not part of the published site. Test tools for the roster screenshot reader added in 1.1.0.

- `tools/to_rgba.py`, `tools/roster_test.js`: run js/grid.js and js/parse.js on a screenshot in Node.
- `tools/ui_test.py`: the whole flow in a phone-sized browser (Playwright), saves the review and a wallpaper.
- `HANDOFF.md`: where the project stands and what to do next.

Never commit a roster screenshot or a names list here: the repository is public and they name hospital staff.
Dr. Navarro re-attaches the screenshot in the chat; the names are in HANDOFF notes only as "ask her".
