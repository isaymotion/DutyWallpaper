/* Reads a screenshot of a roster grid (one row per doctor, one column per day) on the device, by colour.
   Blue = 24 h, purple = 16 h, red = 8 h, yellow = other activity; white cells are off, on call or leave.
   No text is read: names come from the list the user keeps in the app, and the user checks the result.
   analyze(img, nDays) takes {width, height, data} (RGBA, as from getImageData). */
(function () {
  'use strict';
  function cls(r, g, b) {
    if (b > 150 && g < 82 && r > 65 && r < 215) return 'P';
    if (b > 160 && r < 125 && g >= 82 && g < 180 && b - r > 70) return 'B';
    if (r > 210 && g > 195 && b < 125) return 'Y';
    if (r > 150 && g < 115 && b < 105 && r - g > 65) return 'R';
    if (r > 226 && g > 226 && b > 226) return 'w';
    if (r < 100 && g < 100 && b < 100) return 'k';
    return '?';
  }
  function analyze(img, nDays) {
    var W = img.width, H = img.height, D = img.data, out = { cells: [], rows: [], warnings: [], error: '' };
    function at(x, y) { var i = (y * W + x) * 4; return cls(D[i], D[i + 1], D[i + 2]); }
    function colour(c) { return c === 'B' || c === 'P' || c === 'R' || c === 'Y'; }
    var cx = new Int32Array(W), cy = new Int32Array(H), x, y, c;
    // Count only solid colour: screen text has thin coloured fringes that are not cells.
    for (y = 0; y < H - 3; y++) for (x = 0; x < W - 3; x++) { c = at(x, y); if (colour(c) && at(x + 3, y) === c && at(x, y + 3) === c && at(x + 3, y + 3) === c) { cx[x]++; cy[y]++; } }
    var Y0 = -1, Y1 = -1, need = Math.max(8, W * 0.03);
    for (y = 0; y < H; y++) if (cy[y] >= need) { if (Y0 < 0) Y0 = y; Y1 = y; }
    if (Y0 < 0 || Y1 - Y0 < 40) { out.error = 'No coloured duty table was found in that picture. Use a screenshot that shows the whole table, with all the days.'; return out; }

    // The day columns sit between two thick black vertical lines: take the pair with the most colour between them.
    function darkCol(x) { var n = 0; for (var yy = Y0; yy <= Y1; yy++) if (at(x, yy) === 'k') n++; return n / (Y1 - Y0 + 1) > 0.6; }
    var edges = [-1], L = 0, R = W, best = -1, i, sum;
    for (x = 0; x < W; x++) if (darkCol(x)) edges.push(x);
    edges.push(W);
    for (i = 0; i < edges.length - 1; i++) {
      if (edges[i + 1] - edges[i] < 2) continue;
      for (sum = 0, x = edges[i] + 1; x < edges[i + 1]; x++) sum += cx[x];
      if (sum > best) { best = sum; L = edges[i] + 1; R = edges[i + 1]; }
    }
    if (L === 0 || R === W) out.warnings.push('The edges of the day columns were not clear in this picture. Check every day below against the picture.');
    if (R - L < 120) { out.error = 'The day columns could not be found. Use a screenshot that shows the whole table, with all the days.'; return out; }

    // Rows: thick black lines split the table into groups; inside a group every row has the same height.
    function darkRow(y) { var n = 0; for (var xx = L; xx < R; xx++) if (at(xx, y) === 'k') n++; return n / (R - L) > 0.6; }
    // Lengths of same-colour stretches; writing inside a cell does not end a stretch.
    function runsOf(get, a, b, into) {
      var cur = '', len = 0, hold = 0, k;
      for (var t = a; t <= b; t++) {
        k = t < b ? get(t) : 'w';
        if (k === cur) { len += hold + 1; hold = 0; }
        else if (cur && (k === 'k' || k === '?')) hold++;
        else { if (cur && len >= 5) into.push(len); cur = colour(k) ? k : ''; len = cur ? 1 : 0; hold = 0; }
      }
    }
    function single(list) {          // the length of one cell: the shortest length that is common
      var best = 0, v, n, i2, pick = 0, cnt = {};
      list.forEach(function (r) { for (var d = -1; d <= 1; d++) cnt[r + d] = (cnt[r + d] || 0) + 1; });
      for (v in cnt) if (cnt[v] > best) best = cnt[v];
      Object.keys(cnt).map(Number).sort(function (a, b) { return a - b; }).some(function (q) { if (cnt[q] >= best * 0.5) { pick = q; return true; } });
      return pick;
    }
    var vr = [];
    for (i = 0; i < nDays; i++) {
      var xm = Math.round(L + (i + 0.14) * (R - L) / nDays) + 3;
      runsOf(function (yy) { return at(xm, yy); }, Y0, Y1 + 1, vr);
    }
    if (vr.length < 8) { out.error = 'The rows of the table could not be told apart. Use a sharper screenshot, not a photo of a screen.'; return out; }
    var rowH = single(vr) + 1;
    var cuts = [], top = Y0, end = Y1 + 1;
    for (y = Y0 + 2; y >= Math.max(0, Y0 - 6); y--) if (darkRow(y)) { top = y + 1; break; }
    while (top < H && darkRow(top)) top++;
    for (y = top + 3; y <= Math.min(H - 1, Y1 + 6); y++) if (darkRow(y)) { if (!cuts.length || y - cuts[cuts.length - 1][1] > 1) cuts.push([y, y]); else cuts[cuts.length - 1][1] = y; }
    if (!cuts.length || cuts[cuts.length - 1][1] < Y1 - 2) cuts.push([end, end]);
    var gaps = [], from = top, bands = [];
    cuts.forEach(function (c) { gaps.push([from, c[0]]); from = c[1] + 1; });
    var bestH = rowH, bestErr = 1e9;      // fine-tune the row height so every group holds a whole number of rows
    for (var h = rowH * 0.85; h <= rowH * 1.2; h += 0.1) {
      var err = 0; gaps.forEach(function (g) { var gp = g[1] - g[0], n = Math.max(1, Math.round(gp / h)); err += Math.abs(gp - n * h); });
      if (err < bestErr - 1e-6) { bestErr = err; bestH = h; }
    }
    rowH = bestH;
    gaps.forEach(function (g) {
      var gap = g[1] - g[0], n = Math.round(gap / rowH);
      for (var j = 0; j < n; j++) bands.push({ y0: Math.round(g[0] + j * gap / n), y1: Math.round(g[0] + (j + 1) * gap / n) });
    });
    if (bands.length < 2) { out.error = 'The rows of the table could not be told apart. Use a sharper screenshot, not a photo of a screen.'; return out; }
    var med = rowH;

    // Does the width fit the number of days in the month?
    var runs = [];
    bands.forEach(function (b) {
      var ym = (b.y0 + b.y1) >> 1;
      runsOf(function (xx) { return at(xx, ym); }, L, R, runs);
    });
    if (runs.length > 8) {
      var n = Math.round((R - L) / (single(runs) + 1));
      if (Math.abs(n - nDays) >= 2 && n >= 20 && n <= 40) out.warnings.push('This picture seems to have ' + n + ' day columns, but the month you chose has ' + nDays + '. Check the month, and that the picture shows every day.');
    }

    var cw = (R - L) / nDays;
    bands.forEach(function (b) {
      var h = b.y1 - b.y0, row = [];
      for (var d = 0; d < nDays; d++) {
        var x0 = L + d * cw, cnt = { B: 0, P: 0, R: 0, Y: 0 }, tot = 0, xx, yy, k;
        for (yy = Math.round(b.y0 + h * 0.2); yy < Math.round(b.y1 - h * 0.2); yy++) for (xx = Math.round(x0 + cw * 0.22); xx < Math.round(x0 + cw * 0.78); xx++) { k = at(xx, yy); if (k !== 'k') tot++; if (cnt[k] !== undefined) cnt[k]++; }
        var bestK = 'B'; ['P', 'R', 'Y'].forEach(function (q) { if (cnt[q] > cnt[bestK]) bestK = q; });
        if (tot && cnt[bestK] > tot * 0.3) { row.push(bestK); continue; }
        var a = -1, z = -1;                         // white cell: how wide is the writing?
        for (xx = Math.round(x0 + 1); xx < Math.round(x0 + cw - 1); xx++) for (yy = b.y0 + 2; yy < b.y1 - 2; yy++) { i = (yy * W + xx) * 4; if (D[i] < 120 && D[i + 1] < 120 && D[i + 2] < 120) { if (a < 0) a = xx; z = xx; break; } }
        row.push(a < 0 ? '' : (z - a + 1) / cw > 0.52 ? 'o' : 'x');
      }
      out.cells.push(row); out.rows.push(b);
    });
    out.left = L; out.right = R; out.cw = cw; out.rowH = med;
    return out;
  }
  window.DutyGrid = { analyze: analyze };
})();
