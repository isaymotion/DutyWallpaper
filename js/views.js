/* Roster pictures: compressed views cut from the roster screenshot itself (its own pixels, nothing redrawn).
   mine   the heading, the row of day numbers and my row
   mates  the same, with the rows of everyone on shift with me on my 24-hour duties, in the order of the table
   dates  the same rows, with only the dates of my 24-hour duties as columns (the heading is moved closer, or it would be cut)
   Duty mates count on the dates of my 24-hour duties only: residents on 24 or 16 hours that date, consultants on duty
   (any hours) or on call that date. With the tick box (h16) the dates of my 16-hour duties count too. Not my 8-hour or activity days, and not consultants who are only at an activity. */
(function () {
  'use strict';
  /* entries: DutyParse.roster().entries; labels: DutyParse.shortNames() of every row; me: my row; h16: count my 16-hour duties too.
     -> { rows:[row indexes], why:{row:['7 with','18 8h','22 on call']}, days:[7,18,22,30], unknown:[names not found in the table] } */
  function mates(entries, labels, me, h16) {
    var why = {}, days = [], unknown = [];
    function add(name, day, what) {
      var hit = false;
      labels.forEach(function (l, i) { if (l === name && i !== me) { hit = true; (why[i] = why[i] || []).push(day + (what ? ' ' + what : '')); } });
      if (!hit && unknown.indexOf(name) < 0) unknown.push(name);
    }
    function list(s) { return String(s || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); }
    entries.forEach(function (e) {
      if (e.type !== 'h24' && !(h16 && e.type === 'h16')) return;
      var day = +e.iso.slice(8); days.push(day);
      list(e.with).forEach(function (w) { var t = /^(.+?)\s+16h$/.exec(w); add(t ? t[1] : w, day, t ? 'with, 16h' : 'with'); });
      list(String(e.cons || '').split('Activity:')[0].replace(/[\s;]+$/, '')).forEach(function (w) { var t = /^(.+?)\s+(\d+h)$/.exec(w); add(t ? t[1] : w, day, t ? t[2] : ''); });
      list(e.oc).forEach(function (w) { add(w, day, 'on call'); });
    });
    return { rows: Object.keys(why).map(Number).sort(function (a, b) { return a - b; }), why: why, days: days, unknown: unknown };
  }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }
  /* The top of the picture down to the first row, then only the chosen rows; the lines between groups are kept from the picture. */
  function stack(src, g, sel) {
    var rows = g.rows, W = src.width, parts = [[0, Math.round(rows[0].y0)]], spans = [], prev = null, t = parts[0][1];
    sel.slice().sort(function (a, b) { return a - b; }).forEach(function (i) {
      if (prev !== null) for (var j = prev; j < i; j++) if (rows[j + 1].y0 > rows[j].y1) { parts.push([rows[j].y1, rows[j + 1].y0]); t += rows[j + 1].y0 - rows[j].y1; break; }
      spans.push([t, t + rows[i].y1 - rows[i].y0]); parts.push([rows[i].y0, rows[i].y1]); t += rows[i].y1 - rows[i].y0; prev = i;
    });
    var v = canvas(W, t + 2), q = v.getContext('2d', { willReadFrequently: true }), y = 0;
    q.fillStyle = '#000'; q.fillRect(0, 0, v.width, v.height);
    parts.forEach(function (p) { var h = p[1] - p[0]; if (h > 0) q.drawImage(src, 0, p[0], W, h, 0, y, W, h); y += Math.max(0, h); });
    return { cv: v, spans: spans };
  }
  /* Keep the name columns, the chosen dates and the total. */
  function narrow(st, g, duty) {
    var v = st.cv, W = v.width, H = v.height, L = Math.round(g.left), R = Math.round(g.right), cw = g.cw;
    var A = v.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data, head = Math.round(g.rows[0].y0);
    function lum(x, y) { var i = (y * W + x) * 4; return (A[i] * 299 + A[i + 1] * 587 + A[i + 2] * 114) / 1000; }
    var top = 0, x, y, n;
    for (y = 0; y < head && !top; y++) { n = 0; for (x = 0; x < W; x++) if (lum(x, y) < 90) n++; if (n > .8 * W) top = y; }   // the thick line over the day numbers
    var cols = [[0, L, false]];
    duty.forEach(function (d) { cols.push([Math.round(L + (d - 1) * cw) + (d > 1 ? 1 : 0), Math.min(R, Math.round(L + d * cw) + 1), true]); });
    cols.push([R, W, false]);
    var OW = cols.reduce(function (s, c) { return s + c[1] - c[0]; }, 0), o = canvas(OW, H), oq = o.getContext('2d'), out = oq.createImageData(OW, H), O = out.data, ox = 0;
    cols.forEach(function (c) {
      var w = c[1] - c[0];
      for (y = 0; y < H; y++) for (x = 0; x < w; x++) { var s = (y * W + c[0] + x) * 4, t = (y * OW + ox + x) * 4; O[t] = A[s]; O[t + 1] = A[s + 1]; O[t + 2] = A[s + 2]; O[t + 3] = 255; }
      /* The grid does not sit on whole pixels, so a cut column can carry a sliver of the day beside it: an edge line filled by
         another colour gets the colour of its own cell. Coloured fringes of letters fill only part of the height and are left. */
      if (c[2] && w > 8) st.spans.forEach(function (sp) {
        var count = {}, own = null, best = 0, k, yy, xx, i;
        for (yy = sp[0] + 2; yy < sp[1] - 2; yy++) for (xx = 3; xx < w - 3; xx++) { i = (yy * OW + ox + xx) * 4; k = O[i] + ',' + O[i + 1] + ',' + O[i + 2]; count[k] = (count[k] || 0) + 1; if (count[k] > best) { best = count[k]; own = [O[i], O[i + 1], O[i + 2]]; } }
        if (!own) return;
        [0, 1, w - 2, w - 1].forEach(function (ex) {
          var odd = [];
          for (yy = sp[0]; yy < sp[1]; yy++) { i = (yy * OW + ox + ex) * 4; var r = O[i], gg = O[i + 1], b = O[i + 2]; if (Math.max(r, gg, b) - Math.min(r, gg, b) > 40 && Math.max(Math.abs(r - own[0]), Math.abs(gg - own[1]), Math.abs(b - own[2])) > 45) odd.push(i); }
          if (odd.length > .6 * (sp[1] - sp[0])) odd.forEach(function (i) { O[i] = own[0]; O[i + 1] = own[1]; O[i + 2] = own[2]; });
        });
      });
      ox += w;
    });
    /* The writing above the table would be cut, so each group of words is moved: centred when it is alone on its line, kept when it sits over the names, otherwise set against the right edge. */
    var fits = true;
    if (top > 0) {
      for (y = 0; y < top; y++) for (x = 0; x < OW; x++) { var w0 = (y * OW + x) * 4; O[w0] = O[w0 + 1] = O[w0 + 2] = 255; }
      var bands = [], inkRow, cur = null;
      for (y = 0; y < top; y++) { inkRow = false; for (x = 0; x < W && !inkRow; x++) if (lum(x, y) < 150) inkRow = true; if (inkRow) { if (cur && y - cur[1] <= 2) cur[1] = y; else bands.push(cur = [y, y]); } }
      bands.forEach(function (b) {
        var gr = [], c = null, yy, xx, any;
        for (xx = 0; xx < W; xx++) { any = false; for (yy = b[0]; yy <= b[1] && !any; yy++) if (lum(xx, yy) < 150) any = true; if (any) { if (c && xx - c[1] <= 25) c[1] = xx; else gr.push(c = [xx, xx]); } }
        var end = OW - 6;
        gr.slice().reverse().forEach(function (q) {
          var x0 = Math.max(0, q[0] - 1), x1 = Math.min(W, q[1] + 2), w = x1 - x0;
          var nx = gr.length === 1 ? Math.floor((OW - w) / 2) : q[1] < L - 1 && q[1] < end - 10 ? x0 : end - w;
          if (nx < 0) { fits = false; nx = 0; }      // wider than the picture: kept from the left, cut on the right
          for (yy = b[0]; yy <= b[1]; yy++) for (xx = 0; xx < w && nx + xx < OW; xx++) { var s = (yy * W + x0 + xx) * 4, t = (yy * OW + nx + xx) * 4; for (var k = 0; k < 3; k++) O[t + k] = A[s + k] > 205 ? 255 : A[s + k]; }
          end = nx;
        });
      });
    }
    oq.putImageData(out, 0, 0);
    return { cv: o, fits: fits };
  }
  function enlarge(v, maxW) {     // three times the screenshot, less for a large one: a canvas on a phone has a size limit
    var sc = Math.max(1, Math.min(3, (maxW || 6000) / v.width, Math.sqrt(14e6 / (v.width * v.height)))), o = canvas(Math.round(v.width * sc), Math.round(v.height * sc)), q = o.getContext('2d');
    q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(v, 0, 0, o.width, o.height); return o;
  }
  /* src: canvas of the screenshot; g: DutyGrid.analyze() of it; o: { me, rows:[mates], days:[24-hour dates] }
     -> { mine, mates, dates } canvases (mates and dates are null without a 24-hour duty or a mate), cut: true when the heading did not fit the narrow one */
  function make(src, g, o) {
    var out = { mine: enlarge(stack(src, g, [o.me]).cv, o.maxW), mates: null, dates: null, cut: false };
    if (o.rows && o.rows.length) {
      var st = stack(src, g, o.rows.concat([o.me]));
      out.mates = enlarge(st.cv, o.maxW);
      if (o.days && o.days.length) { var n = narrow(st, g, o.days); out.dates = enlarge(n.cv, o.maxW); out.cut = !n.fits; }
    }
    return out;
  }
  window.RosterViews = { mates: mates, make: make };
})();
