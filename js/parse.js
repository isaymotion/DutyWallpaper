/* Reads a duty table (Google Sheets paste, CSV or Claude's transcription) without any server.
   Layout: a title with month and year, a weekday row, then blocks of a dates row followed by
   Pre-duty / Duty / From duty rows. Cells: "Trainee, Trainee [8-5; FW, GNDW] (Senior/Senior)". */
(function () {
  'use strict';
  var MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  var DOW = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function clean(s) { return String(s == null ? '' : s).replace(/\u00a0/g, ' ').replace(/[ \t]+/g, ' ').trim(); }

  function parseText(text) {      // TSV or CSV, with quoted cells that contain line breaks
    text = String(text || '').replace(/\r\n?/g, '\n');
    var sep = text.indexOf('\t') >= 0 ? '\t' : ',', rows = [], row = [], cell = '', q = false, i, c;
    for (i = 0; i < text.length; i++) {
      c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"' && !cell.trim()) { q = true; cell = ''; }
      else if (c === sep) { row.push(cell); cell = ''; }
      else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
      else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows.map(function (r) { return r.map(clean); });
  }
  function toText(grid) {
    return grid.map(function (r) { return r.map(function (c) { c = String(c == null ? '' : c); return /[\t\n"]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join('\t'); }).join('\n');
  }
  function parseHTML(html) {      // a copied table keeps merged cells and line breaks here
    var doc = new DOMParser().parseFromString(html, 'text/html'), t = doc.querySelector('table');
    if (!t) return null;
    var grid = [], r = 0;
    Array.prototype.forEach.call(t.rows, function (tr) {
      grid[r] = grid[r] || []; var c = 0;
      Array.prototype.forEach.call(tr.cells, function (td) {
        while (grid[r][c] !== undefined) c++;
        td.querySelectorAll('br').forEach(function (b) { b.replaceWith('\n'); });
        var v = clean(td.textContent), cs = td.colSpan || 1, rs = td.rowSpan || 1;
        for (var y = 0; y < rs; y++) for (var x = 0; x < cs; x++) { grid[r + y] = grid[r + y] || []; grid[r + y][c + x] = (x || y) ? '' : v; }
        c += cs;
      });
      r++;
    });
    return grid.map(function (g) { return Array.from(g, function (v) { return v === undefined ? '' : v; }); });
  }

  function clock(h, m, ap) { return h + ':' + (m || '00') + ' ' + ap; }
  function hours(s) {
    var m = /(\d{1,2})(?::(\d\d))?\s*(am|pm)?\s*(?:-|–|—|to)\s*(\d{1,2})(?::(\d\d))?\s*(am|pm)?/i.exec(s);
    if (!m || +m[1] > 12 || +m[4] > 12 || !+m[1] || !+m[4]) return null;
    var a = +m[1], b = +m[4], A = (m[3] || '').toUpperCase(), B = (m[6] || '').toUpperCase();
    if (!A) A = a >= 6 && a < 12 ? 'AM' : 'PM';
    if (!B) B = b === 12 || A === 'PM' || b <= a ? 'PM' : 'AM';
    return { text: clock(a, m[2], A) + ' – ' + clock(b, m[5], B), raw: m[0] };
  }
  function postCase(s) {
    return clean(s).replace(/[A-Za-z]+/g, function (w) { return w === w.toUpperCase() && (w.length >= 6 || /^WARDS?$/.test(w)) ? w[0] + w.slice(1).toLowerCase() : w; });
  }
  function readCell(text) {
    var br = [], pa = [];
    var rest = String(text).replace(/\[([^\]]*)\]/g, function (_, x) { br.push(x); return '\n'; }).replace(/\(([^)]*)\)/g, function (_, x) { pa.push(x); return '\n'; });
    function names(s, re) { return s.split(re).map(clean).filter(function (x) { return x && !/^only$/i.test(x); }); }
    var h = null, posts = '';
    br.forEach(function (b) { var t = hours(b); if (t) { h = h || t.text; b = b.replace(t.raw, ''); } b = b.replace(/^[\s;,:]+|[\s;,:]+$/g, ''); if (b) posts += (posts ? ', ' : '') + b; });
    return { trainees: names(rest, /[,\n\/&;]+/), seniors: names(pa.join('/'), /[,\n\/&;]+/), hours: h, posts: clean(posts) };
  }
  function norm(s) { return clean(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f.]/g, ''); }
  function same(a, name) { a = norm(a); name = norm(name); return !!name && (a === name || a.replace(/^(dr|doc|dra)\s+/, '') === name || a.split(' ').slice(-name.split(' ').length).join(' ') === name); }
  function dutyType(label) {
    if (/pre[\s-]*duty/i.test(label)) return 'pre';
    if (/(from|post)[\s-]*duty/i.test(label)) return 'from';
    if (/\bduty\b/i.test(label)) return 'duty';
    return null;
  }

  function dayNum(c) { var m = /^(?:[A-Za-z]{3,9}\.?\s+|\d{1,2}\/)?(\d{1,2})$/.exec(c); return m && +m[1] >= 1 && +m[1] <= 31 ? +m[1] : null; }

  /* -> { entries:[{iso,type,post,hours,with,partners}], names:[...], warnings:[...], error } */
  function read(grid, name, today) {
    today = today || new Date();
    var out = { entries: [], names: [], warnings: [], error: '' }, month = null, year = null, dow = {}, blocks = [], cur = null;
    grid.forEach(function (row) {
      var filled = row.filter(Boolean);
      if (!filled.length) return;
      if (month === null) row.forEach(function (c) {
        var m = month === null && /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b[^0-9]*(20\d\d)/i.exec(c);
        if (m) { month = MON.indexOf(m[1].toLowerCase()); year = +m[2]; }
      });
      var wd = {}, n = 0;
      row.forEach(function (c, i) { var m = /^(sun|mon|tue|wed|thu|fri|sat)[a-z]*\.?$/i.exec(c); if (m) { wd[i] = DOW.indexOf(m[1].toLowerCase()); n++; } });
      if (n >= 2) { dow = wd; return; }
      var nums = {}, cnt = 0, others = 0;
      row.forEach(function (c, i) { if (!c) return; var d = dayNum(c); if (d) { nums[i] = d; cnt++; } else if (i > 0) others++; });
      if (cnt && !others) { cur = { days: nums, rows: [] }; blocks.push(cur); return; }
      if (cur) cur.rows.push(row);
    });
    if (!blocks.length) { out.error = 'No row of dates was found. Copy the whole table, from the month title down to the last From duty row, including column A.'; return out; }

    // Which month does the first dates row belong to? The weekday row settles it.
    function assign(y, m) {
      var prev = 0, bad = 0, list = blocks.map(function (b) {
        var map = {};
        Object.keys(b.days).map(Number).sort(function (a, c) { return a - c; }).forEach(function (col) {
          var d = b.days[col];
          if (d < prev) { m++; if (m > 11) { m = 0; y++; } }
          prev = d;
          var dt = new Date(y, m, d);
          if (dt.getDate() !== d || (dow[col] !== undefined && dt.getDay() !== dow[col])) bad++;
          map[col] = dt;
        });
        return map;
      });
      return { list: list, bad: bad };
    }
    var tries = month !== null ? [0, -1, 1] : [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5];
    var by = month !== null ? year : today.getFullYear(), bm = month !== null ? month : today.getMonth(), best = null;
    tries.forEach(function (o) { var d = new Date(by, bm + o, 1), a = assign(d.getFullYear(), d.getMonth()); if (!best || a.bad < best.bad) best = a; });
    if (best.bad) out.warnings.push('Some dates do not match their weekday in the table. Check the month and year in the title.');
    if (month === null) out.warnings.push('No month and year in what you gave, so the month was worked out from the weekdays. Check the dates.');

    var seen = {}, sawType = false;
    blocks.forEach(function (b, bi) {
      var dates = best.list[bi], last = null;
      Object.keys(dates).map(Number).forEach(function (col) {
        var hit = null, any = false; last = null;
        b.rows.forEach(function (row) {
          var label = row[0] || last || ''; last = label;
          var type = dutyType(label), txt = row[col] || '';
          if (type) sawType = true;
          if (!type || !txt || col === 0) return;
          any = true;
          var c = readCell(txt);
          c.trainees.forEach(function (x) { if (/[a-z]/i.test(x)) seen[x] = (seen[x] || 0) + 1; });
          var inT = c.trainees.some(function (x) { return same(x, name); }), inS = c.seniors.some(function (x) { return same(x, name); });
          if (!inT && !inS) return;
          if (hit) { out.warnings.push('You appear twice on ' + dates[col].toDateString().slice(0, 10) + '. Only the first row was used.'); return; }
          var lp = /\(([^)]*)\)/.exec(label), not = function (x) { return !same(x, name); };
          hit = { iso: iso(dates[col]), type: type, post: c.posts || (lp ? postCase(lp[1]) : ''), hours: c.hours, with: (inS ? c.seniors.filter(not) : c.seniors).join(', '), partners: c.trainees.filter(not).join(', ') };
        });
        if (hit) out.entries.push(hit);
        else if (any && name) out.warnings.push('Nothing for you on ' + dates[col].toDateString().slice(0, 10) + '.');
      });
    });
    out.names = Object.keys(seen).sort();
    if (!sawType) out.error = 'The Pre-duty, Duty and From duty labels are missing. Copy the table again starting from column A.';
    else if (!out.entries.length) { out.warnings = []; out.error = name ? '“' + name + '” is not in this table.' : 'Type your surname as it appears in the table.'; }
    out.entries.sort(function (a, b) { return a.iso < b.iso ? -1 : 1; });
    return out;
  }

  /* ----- Roster grid: one row per doctor, one column per day (cells from js/grid.js) ----- */
  var CODE = { B: 'h24', P: 'h16', R: 'h8', Y: 'act', x: 'off' }, HRS = { B: '24h', P: '16h', R: '8h' };
  function surname(full) {
    var w = clean(String(full).replace(/^\s*\d+[.)]?\s+/, '').replace(/,?\s*\b(M\.?D\.?|R\.?N\.?|DPBP|FPPA|DPBPN)\b\.?/gi, '')).replace(/,\s*$/, '').split(' ').filter(Boolean);
    var suf = '';
    if (w.length > 1 && /^(jr|sr|ii|iii|iv)\.?,?$/i.test(w[w.length - 1])) suf = ' ' + w.pop().replace(/,$/, '');
    var out = [w.pop() || ''];
    while (w.length > 1 && /^(de|del|dela|la|los|san|sta|sto|delos|van|von)\.?$/i.test(w[w.length - 1])) out.unshift(w.pop());
    return { last: out.join(' ').replace(/,$/, '') + suf, first: (w[0] || '').charAt(0) };
  }
  /* names: full names in table order -> short labels; two people with one surname get an initial */
  function shortNames(names) {
    var p = names.map(surname), n = {};
    p.forEach(function (x) { var k = norm(x.last); n[k] = (n[k] || 0) + 1; });
    return p.map(function (x, i) { return !x.last ? 'Row ' + (i + 1) : n[norm(x.last)] > 1 && x.first ? x.first + '. ' + x.last : x.last; });
  }
  /* The Notes/Remarks under the roster, typed or pasted as text. month 0-11.
     "Jan 8-10: Residency Bootcamp"  "Jan 11-13: Training (Drs. A. Santos, Neuro, Garcia)"  "Jan 11 - Foundation Day (Non-working holiday)"
     and, after a line with the words On-Call:  "Jan 8 & 22 - Dr. Santos"
     -> { acts:[{days:[1..31], label, who:[names] or null, holiday}], oncall:{day:[names]}, skipped:[lines not understood] } */
  var MON3 = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  function remarks(text, month) {
    var out = { acts: [], oncall: {}, skipped: [] }, onc = false;
    String(text || '').replace(/\r/g, '').split('\n').forEach(function (raw) {
      var line = clean(raw).replace(/^[-•*·]\s*/, ''); if (!line) return;
      var m = /^([A-Za-z]{3,9})\.?\s*(\d{1,2}(?:\s*(?:[-–—]|to|&|,|and)\s*\d{1,2})*)\s*[:\-–—]\s*(.+)$/i.exec(line);
      if (!m) { if (/on[\s-]*call/i.test(line)) onc = true; else if (!/notes|remarks|duty\s*\(|other activities|^\d+$/i.test(line)) out.skipped.push(line); return; }
      if (MON3.indexOf(m[1].slice(0, 3).toLowerCase()) !== month) { out.skipped.push(line); return; }
      var days = [];
      m[2].split(/\s*(?:&|,|and)\s*/i).forEach(function (part) {
        var r = part.split(/\s*(?:[-–—]|to)\s*/i).map(Number), a = r[0], b = r.length > 1 ? r[r.length - 1] : r[0];
        for (var d = a; d <= b && d <= 31; d++) if (d >= 1 && days.indexOf(d) < 0) days.push(d);
      });
      var rest = clean(m[3]);
      if (onc) {
        var who = rest.replace(/\b(drs?|dra|doc)\b\.?\s*/gi, '').split(/\s*(?:,|&|\band\b)\s*/i).map(clean).filter(Boolean);
        days.forEach(function (d) { out.oncall[d] = (out.oncall[d] || []).concat(who); });
        return;
      }
      var p = /^(.*?)\s*\(\s*(?:drs?|dra|doctors?)\b\.?\s*([^)]*)\)\s*$/i.exec(rest);
      out.acts.push({ days: days, label: p ? clean(p[1]) : rest, who: p ? p[2].split(/\s*(?:,|&|\band\b)\s*/i).map(clean).filter(Boolean) : null, holiday: /holiday/i.test(rest) });
    });
    return out;
  }
  /* My posts, a line per month, as in the yearly posts table: "Jan 2027: Wards", "Feb 2027: OPU (1-14), ER/Triage (15-28)", "Mar 1-15: OPU".
     A line with only a year sets the year of the lines after it; a line with no year at all counts for every year.
     -> { parts:[{y (0 = any year), m (0-11), a, b (days), post}], skipped:[lines], at(iso) -> the post of that date, '' when none } */
  function posts(text) {
    var out = { parts: [], skipped: [] }, yr = 0, last = null;      // last: the month of the line before, for a second line such as "ER/Triage (16-31)"
    String(text || '').split(/\n/).forEach(function (raw) {
      var line = clean(raw).replace(/^[-•*·]\s*/, ''); if (!line) return;
      if (/^(19|20)\d{2}$/.test(line)) { yr = +line; return; }
      var m = /^([A-Za-z]{3,9})\.?\s*(?:(\d{1,2})\s*(?:[-–—]|to)\s*(\d{1,2}))?\s*,?\s*((?:19|20)\d{2})?\s*[:\-–—]\s*(.+)$/i.exec(line), mo = m ? MON3.indexOf(m[1].slice(0, 3).toLowerCase()) : -1;
      var re = /([^()]+?)\s*\(\s*(\d{1,2})\s*(?:[-–—]|to)\s*(\d{1,2})\s*\)/g, s, found = 0, y, rest;
      if (mo < 0) {
        if (last && /\(\s*\d{1,2}\s*(?:[-–—]|to)\s*\d{1,2}\s*\)\s*$/.test(line)) { y = last.y; mo = last.m; rest = line; }
        else { if (!/^(resident|posts?|name)\b/i.test(line)) out.skipped.push(line); return; }
      } else { y = m[4] ? +m[4] : yr; rest = clean(m[5]); last = { y: y, m: mo }; }
      if (m && mo === MON3.indexOf(m[1].slice(0, 3).toLowerCase()) && m[2]) { out.parts.push({ y: y, m: mo, a: +m[2], b: +m[3], post: rest }); return; }
      while ((s = re.exec(rest))) { var nm = clean(s[1].replace(/^[\s,;\/&]+|[\s,;]+$/g, '')); if (nm) { out.parts.push({ y: y, m: mo, a: +s[2], b: +s[3], post: nm }); found++; } }
      if (!found) out.parts.push({ y: y, m: mo, a: 1, b: 31, post: rest });
    });
    out.at = function (isoDate) {
      var p = String(isoDate).split('-'), y = +p[0], mo = +p[1] - 1, d = +p[2], got = [];
      [1, 0].forEach(function (exact) {        // a line with the year wins over a line without one
        if (got.length) return;
        out.parts.forEach(function (x) { if (x.m === mo && d >= x.a && d <= x.b && (exact ? x.y === y : !x.y) && got.indexOf(x.post) < 0) got.push(x.post); });
      });
      return got.join(', ');
    };
    return out;
  }
  /* Is "R. Reyes", "Dr. Reyes" or "De Leon" from the notes this person of the names list? */
  function isPerson(full, nm) {
    var s = surname(full), L = norm(s.last), q = norm(String(nm).replace(/^\s*(drs?|dra|doc)\b\.?\s*/i, '')), m = /^([a-z])\s+(.+)$/.exec(q);
    if (!L || !q) return false;
    return q === L || (!!m && m[2] === L && norm(s.first).charAt(0) === m[1]);
  }
  function findRow(names, name) { var hit = -1; names.forEach(function (x, i) { if (hit < 0 && name && same(surname(x).last, name)) hit = i; }); return hit; }
  /* o: {year, month (0-11), me (row index), cons (number of consultant rows), names:[...], all (also list consultants on 8 h and activity days)}
     -> { entries:[{iso,code,type,with,cons,oc,nextOff}], total, unread:[day numbers], warnings }
     with: residents on 24 h or 16 h, only on my own 24 h and 16 h days. cons: consultants on duty, with hours.
     oc: consultants whose white cell has wide writing (on call; the reader cannot tell it from leave).
     o.rem (from remarks()): a consultant named in its on-call list is on call on the listed days only, also when the cell is yellow;
     their other white cells with writing are leave and are not listed. Consultants never named there keep the rule above.
     Entries then also carry act (the activity of my yellow day) and hol (a holiday that day).
     o.leave {'row-day': 1} (0-based): cells she marked as leave in the review; they are not on call. unsure: the rows whose on call was read by colour only.
     o.act === false leaves out consultants on yellow. They are listed after the others as "Activity: A, B". */
  function roster(cells, o) {
    var out = { entries: [], total: 0, unread: [], warnings: [] }, mine = cells[o.me] || [], names = cells.map(function (_, i) { return (o.names || [])[i] || ''; }), label = shortNames(names);
    var rem = o.rem || null, covered = {}, me = names[o.me] || o.myName || '';
    function consRow(nm) { for (var i = 0; i < o.cons && i < cells.length; i++) if (i !== o.me && names[i] && isPerson(names[i], nm)) return i; return -1; }
    if (rem) Object.keys(rem.oncall).forEach(function (d) { rem.oncall[d].forEach(function (nm) { var i = consRow(nm); if (i >= 0) covered[i] = 1; }); });
    mine.forEach(function (c, d) {
      var type = CODE[c], dt = new Date(o.year, o.month, d + 1);
      out.total += c === 'B' ? 3 : c === 'P' ? 2 : c === 'R' || c === 'Y' ? 1 : 0;
      if (c === 'o') out.unread.push(d + 1);
      if (!type) return;
      var mates = [], cons = [], oc = [], away = [], on = {}, extra = [], unsure = [], act = '', hol = '';
      var long = type === 'h24' || type === 'h16';
      if (rem) {
        (rem.oncall[d + 1] || []).forEach(function (nm) { var i = consRow(nm); if (i >= 0) on[i] = 1; else if (extra.indexOf(nm) < 0) extra.push(nm); });
        rem.acts.forEach(function (a) {
          if (a.days.indexOf(d + 1) < 0) return;
          if (a.holiday) hol = hol || a.label;
          else if (c === 'Y' && (a.who ? a.who.some(function (w) { return isPerson(me, w); }) : !act)) act = a.label;
        });
      }
      if (long || (o.all && type !== 'off')) cells.forEach(function (row, i) {
        if (i === o.me) return;
        var k = row[d];
        if (i < o.cons) {
          if (on[i]) oc.push(label[i]);
          else if (k === 'Y') { if (o.act !== false) away.push(label[i]); }
          else if (HRS[k]) cons.push(label[i] + ' ' + HRS[k]);
          else if (k === 'o' && !covered[i]) { unsure.push(i); if (!(o.leave && o.leave[i + '-' + d])) oc.push(label[i]); }
        }
        else if (long && (k === 'B' || k === 'P')) mates.push(label[i] + (k === 'P' ? ' 16h' : ''));
      });
      var nx = mine[d + 1];
      if (long || (o.all && type !== 'off')) oc = oc.concat(extra);
      out.entries.push({ iso: iso(dt), code: c, type: type, with: mates.join(', '), cons: [cons.join(', '), away.length ? 'Activity: ' + away.join(', ') : ''].filter(Boolean).join('; '), oc: oc.join(', '), act: act, hol: hol, unsure: unsure, nextOff: nx === 'x' || nx === 'o' });
    });
    return out;
  }
  window.DutyParse = { parseText: parseText, parseHTML: parseHTML, toText: toText, read: read, iso: iso, roster: roster, remarks: remarks, posts: posts, shortNames: shortNames, findRow: findRow, surname: surname };
})();
