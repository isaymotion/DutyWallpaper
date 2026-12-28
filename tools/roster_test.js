/* Reader test without a browser. Usage:
   python3 tools/to_rgba.py SCREENSHOT out.rgba   (prints width height)
   node tools/roster_test.js APP_DIR out.rgba WIDTH HEIGHT YEAR MONTH(1-12) NAMES.txt SURNAME [EXPECTED_ROW_CODES] [NOTES.txt]
   Codes: B 24h, P 16h, R 8h, Y activity, x off, o other writing, . empty */
const fs = require('fs'), path = require('path'), a = process.argv.slice(2);
global.window = {}; require(path.resolve(a[0], 'js/grid.js')); require(path.resolve(a[0], 'js/parse.js'));
const P = window.DutyParse, y = +a[4], m = +a[5] - 1, n = new Date(y, m + 1, 0).getDate();
const g = window.DutyGrid.analyze({ width: +a[2], height: +a[3], data: fs.readFileSync(a[1]) }, n);
if (g.error) { console.log('ERROR', g.error); process.exit(1); }
const names = fs.readFileSync(a[6], 'utf8').trim().split('\n'), me = P.findRow(names, a[7]);
console.log('rows', g.cells.length, 'warnings', g.warnings, 'my row', me + 1);
g.cells.forEach((c, i) => console.log(String(i + 1).padStart(2), c.map(x => x || '.').join('')));
const rem = a[9] ? P.remarks(fs.readFileSync(a[9], 'utf8'), m) : null;      // optional 10th argument: the Notes/Remarks text (1.4.0)
if (rem) console.log('notes:', rem.acts.length, 'activities,', Object.keys(rem.oncall).length, 'on-call days, not understood:', rem.skipped);
const r = P.roster(g.cells, { year: y, month: m, me, cons: 12, names, all: true, rem });
console.log('total', r.total, 'unread', r.unread);
r.entries.filter(e => a[9] ? e.type !== 'off' : e.type === 'h24' || e.type === 'h16').forEach(e => console.log(e.iso, e.type, '| with:', e.with, '| consultants:', e.cons, '| oc:', e.oc, e.act ? '| act: ' + e.act : '', e.hol ? '| holiday: ' + e.hol : '', '| nextOff:', e.nextOff));
if (a[8]) { const got = g.cells[me].map(x => x || '.').join(''); console.log(got === a[8] ? 'PASS row matches' : 'FAIL row is ' + got); process.exit(got === a[8] ? 0 : 1); }
