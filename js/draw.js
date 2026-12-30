/* Draws the wallpaper on a canvas. All sizes are in units of a 1300-wide design, scaled to the phone. */
(function () {
  'use strict';
  var DAY = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var TYPES = { pre: ['PRE-DUTY', '#4C78A8'], duty: ['DUTY', '#C0392B'], from: ['FROM DUTY', '#E67E22'], off: ['OFF', '#6B7785'],
    h24: ['24H DUTY', '#2D72EC'], h16: ['16H DUTY', '#7A2FD6'], h8: ['8H DUTY', '#C0392B'], act: ['ACTIVITY', '#9A6700'] };
  var EVENTS = { purple: '#8E44AD', green: '#17A085', navy: '#1F3A5F', pink: '#B83280' };
  var FACE = '"Duty Sans", Verdana, "DejaVu Sans", sans-serif';
  function date(iso) { var p = iso.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
  function range(a, b) {
    var A = date(a), B = date(b), m = MON[A.getMonth()] + ' ' + A.getDate();
    if (a === b) return m + ', ' + A.getFullYear();
    if (A.getFullYear() !== B.getFullYear()) return m + ', ' + A.getFullYear() + ' – ' + MON[B.getMonth()] + ' ' + B.getDate() + ', ' + B.getFullYear();
    return m + '–' + (A.getMonth() === B.getMonth() ? '' : MON[B.getMonth()] + ' ') + B.getDate() + ', ' + B.getFullYear();
  }
  /* d.cons is "A 8h, B 24h; Activity: C, D": the consultants on duty, then those on another activity (yellow) */
  function consParts(d) { var duty = [], act = ''; String(d.cons || '').split(/;\s*/).forEach(function (p) { if (/^activity:/i.test(p)) act = p; else if (p) duty.push(p); }); return { duty: duty.join('; '), act: act }; }
  /* o: {width,height,mode:'lock'|'table',top,bottom,title,sub,notes,topColor,days:[{iso,d}]}  top/bottom in design units. o.layout 'tab': see tablet() */
  function draw(o) {
    if (o.layout === 'tab') return tablet(o);
    var W = 1300, S = o.width / W, lock = o.mode !== 'table', n = o.days.length;
    var cv = document.createElement('canvas'), g = cv.getContext('2d');
    var head = 190, col = 84, top = lock ? o.top : 0, bottom = lock ? o.bottom : 0, H, rh, k;
    function font(px, b) { g.font = (b ? '700 ' : '400 ') + px + 'px ' + FACE; }
    function wrap(text, px, w) {
      font(px); var out = [];
      String(text || '').split('\n').forEach(function (p) {
        var line = '';
        p.trim().split(/\s+/).forEach(function (x) { var t = line ? line + ' ' + x : x; if (line && g.measureText(t).width > w) { out.push(line); line = x; } else line = t; });
        if (line) out.push(line);
      });
      return out;
    }
    var notes = [], npx = 29;
    var inStrip = lock && bottom >= 200;            // notes sit between the flashlight and camera buttons
    if (inStrip) { for (npx = 29; npx > 17; npx--) { notes = wrap(o.notes, npx, 720); if (notes.length * npx * 1.42 <= bottom - 92) break; } }
    else notes = wrap(o.notes, npx, 1252);
    var nh = inStrip ? 0 : notes.length ? notes.length * 46 + 40 : 0;
    if (lock) {
      H = o.height / S;
      var room = H - top - bottom - nh;
      k = Math.min(1, room / (head + col + 178 * n)); if (k < 1) { head = Math.max(120, head * k); col = Math.max(54, col * k); }
      rh = Math.min(236, (room - head - col) / n);
    } else { rh = 178; H = head + col + rh * n + nh + 24; }
    cv.width = o.width; cv.height = lock ? o.height : Math.round(H * S);
    g.scale(S, S); g.textBaseline = 'middle';
    function box(x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
    function text(s, x, y, px, b, c, al, max) {
      s = String(s || ''); if (!s) return;
      font(px, b); var w = g.measureText(s).width;
if (max && w > max) {
        px = Math.max(px * max / w * .985, 15); font(px, b);
        if (g.measureText(s).width > max) { while (s.length > 2 && g.measureText(s + '…').width > max) s = s.slice(0, -1); s += '…'; }
      }
      g.fillStyle = c; g.textAlign = al || 'left'; g.fillText(s, x, y);
    }
    box(0, 0, W, H, '#FFFFFF');
    if (top) box(0, 0, W, top, o.topColor || '#000000');
    var y = top, hs = head / 190, cs = col / 84;
    box(0, y, W, head, '#1F3A5F');
    text(o.title, W / 2, y + 65 * hs, 50 * hs, 1, '#FFFFFF', 'center', 1230);
    text(range(o.days[0].iso, o.days[n - 1].iso) + (o.sub ? '  •  ' + o.sub : ''), W / 2, y + 128 * hs, 31 * hs, 0, '#D3DFF0', 'center', 1230);
    y += head;
    box(24, y, 1252, col, '#2C3E50');
    text('DATE', 109, y + col / 2, 33 * cs, 1, '#FFFFFF', 'center'); text('DUTY  •  WITH', 499, y + col / 2, 33 * cs, 1, '#FFFFFF', 'center'); text('EVENTS', 1040, y + col / 2, 33 * cs, 1, '#FFFFFF', 'center');
    y += col;
    var tableTop = y, f = Math.min(1.16, rh / 178), gap = Math.min(8, rh * .05);
    function stack(lines, x, yy, h, al, max, scale) {   // [[text,size,bold]], evenly centred
      lines = lines.filter(function (l) { return l[0]; });
      var tot = 0; lines.forEach(function (l) { tot += l[1] * 1.36; });
      var q = Math.min(scale, (h - 8) / tot), yc = yy + (h - tot * q) / 2;
      lines.forEach(function (l) { var lh = l[1] * 1.36 * q; text(l[0], x, yc + lh / 2 + 1, l[1] * q, l[2], '#FFFFFF', al, max); yc += lh; });
    }
    o.days.forEach(function (it, i) {
      var D = date(it.iso), d = it.d || {}, we = D.getDay() % 6 === 0;
      box(24, y, 1252, rh, we ? '#FAF6EA' : i % 2 ? '#F4F6F8' : '#FFFFFF');
      text(DAY[D.getDay()], 109, y + rh * .35, 47 * f, 1, '#1F3A5F', 'center', 160);
      text(MON[D.getMonth()] + ' ' + D.getDate(), 109, y + rh * .66, 37 * f, 0, '#1F3A5F', 'center', 160);
      var bh = rh - 2 * gap, T = TYPES[d.type];
      if (T) {
        box(202, y + gap, 594, bh, T[1]);
        var ln = [[d.type === 'act' && d.post ? String(d.post).toUpperCase() : T[0] + (d.post ? ' (' + d.post + ')' : ''), 37, 1], [d.time, 33, 0], [d.with ? 'With: ' + d.with : '', 33, 1]];
        var free = (d.cons || d.oc) && !(d.ev || []).some(function (e) { return e && (e.title || e.time || e.note); });
        var cp = consParts(d);                          // with an event that day there is room for those on duty and on call only
        if (cp.duty && !free) wrap('Consultants: ' + cp.duty, 27, 556).slice(0, 3).forEach(function (x) { ln.push([x, 27, 0]); });
        if (d.oc && !free) wrap('On call: ' + d.oc, 27, 556).slice(0, 2).forEach(function (x) { ln.push([x, 27, 0]); });
        stack(ln, 220, y + gap, bh, 'left', 560, f);
        if (free) {                                    // no events that day: the consultants get the events column
          box(812, y + gap, 456, bh, '#1F3A5F');
          var cl = [[cp.duty ? 'CONSULTANTS ON DUTY' : d.oc ? 'CONSULTANTS ON CALL' : 'CONSULTANTS', 29, 1]];
          wrap(cp.duty, 31, 420).slice(0, d.oc ? 4 : 5).forEach(function (x) { cl.push([x, 31, 0]); });
          if (d.oc) wrap((cp.duty ? 'On call: ' : '') + (d.oc || ''), 29, 420).slice(0, cp.duty ? 2 : 3).forEach(function (x) { cl.push([x, cp.duty ? 29 : 31, 0]); });
          wrap(cp.act, 26, 420).slice(0, 3).forEach(function (x) { cl.push([x, 26, 0]); });
          stack(cl, 1040, y + gap, bh, 'center', 428, f);
        }
      }
      var ev = (d.ev || []).filter(function (e) { return e && (e.title || e.time || e.note); }), m = ev.length;
      ev.forEach(function (e, j) {
        var eh = (bh - (m - 1) * 6) / m, ey = y + gap + j * (eh + 6);
        box(812, ey, 456, eh, EVENTS[e.color] || EVENTS.purple);
        var ln = [[e.title, 35, 1], [e.time, 33, 0]];
        if (m === 1) String(e.note || '').split('\n').forEach(function (x) { ln.push([x.trim(), 29, 0]); });
        else ln[1][0] = [e.time, String(e.note || '').replace(/\n/g, ', ')].filter(Boolean).join(' • ');
        stack(ln, 1040, ey, eh, 'center', 428, f);
      });
      y += rh;
    });
    g.strokeStyle = '#D3D7DB'; g.lineWidth = 1.4; g.beginPath();
    for (var i = 0; i <= n; i++) { g.moveTo(24, tableTop + i * rh); g.lineTo(1276, tableTop + i * rh); }
    g.moveTo(24, tableTop); g.lineTo(24, y); g.moveTo(1276, tableTop); g.lineTo(1276, y); g.stroke();
    if (inStrip) { var lh = npx * 1.42; notes.forEach(function (s, i) { text(s, W / 2, H - bottom + 28 + lh * (i + .5), npx, 0, '#222222', 'center', 730); }); }
    else notes.forEach(function (s, i) { text(s, 24, y + 46 + i * 46, npx, 0, '#222222'); });
    return cv;
  }
  /* Tablets. o: {layout:'tab', fit:'both'|'portrait'|'landscape', dev:[w,h] upright pixels, topPct, leftPct and botPct (sideways only), view:'week'|'month', topColor, title, sub, notes, days}
     'both' is a square picture. A tablet shows the middle of the wallpaper, upright and sideways, so the table sits in the part seen both ways. */
  function tablet(o) {
    var w = o.dev[0], h = o.dev[1], fit = o.fit, tp = o.topPct || .26, cw, ch, x0, y0, bw, bh, n = o.days.length;
    if (fit === 'portrait') { cw = w; ch = h; x0 = 0; y0 = h * tp; bw = w; bh = h * .965 - y0; }
    else if (fit === 'landscape') { cw = h; ch = w; x0 = h * (o.leftPct || 0); y0 = w * tp; bw = h - x0; bh = w * (o.botPct || .97) - y0; }   // leftPct: the widgets down the left side of an iPad; botPct: the Focus name at the bottom
    else { var ox = (h - w) / 2, pad = w * .012; cw = ch = h; x0 = ox + pad; bw = w - 2 * pad; y0 = Math.max(h * tp, ox + w * tp); bh = ox + w * .97 - y0; }
    var side = fit === 'landscape' && x0 > 0, gap = cw * .011;
    if (side) bw -= gap;
    var cv = document.createElement('canvas'), g = cv.getContext('2d'), asp = bw / bh;
    function round(x, y, w2, h2, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w2, y, x + w2, y + h2, r); g.arcTo(x + w2, y + h2, x, y + h2, r); g.arcTo(x, y + h2, x, y, r); g.arcTo(x, y, x + w2, y, r); g.closePath(); }
    var kind = o.view === 'month' ? 'month' : fit === 'landscape' && n <= 8 ? 'across' : 'rows';
    var W = kind === 'across' ? (bw >= 2400 ? 2200 : 1900) : kind === 'month' ? (asp >= 1.7 ? 2100 : asp >= 1.1 ? 1700 : 1400) : (asp >= 1.1 ? 1700 : 1500);
    var S = bw / W, H = bh / S, m = 24, NAVY = '#1F3A5F';
    cv.width = Math.round(cw); cv.height = Math.round(ch);
    g.fillStyle = o.topColor || '#000000'; g.fillRect(0, 0, cv.width, cv.height);
    if (side) {   // the lock screen widgets get their own rounded panel, as tall as the picture; the table is a matching card beside it
      var gr = g.createLinearGradient(0, gap, 0, y0 + bh); gr.addColorStop(0, '#2B4C78'); gr.addColorStop(1, NAVY);
      round(gap, gap, x0 - 2 * gap, y0 + bh - gap, gap * 1.5); g.fillStyle = gr; g.fill();
      round(x0, y0, bw, bh, gap * 1.5); g.clip();
    }
    g.translate(x0, y0); g.scale(S, S); g.textBaseline = 'middle';
    function font(px, b) { g.font = (b ? '700 ' : '400 ') + px + 'px ' + FACE; }
    function box(x, y, bw2, bh2, c) { g.fillStyle = c; g.fillRect(x, y, bw2, bh2); }
    function text(s, x, y, px, b, c, al, max) {
      s = String(s || ''); if (!s) return;
      font(px, b); var tw = g.measureText(s).width;
      if (max && tw > max) {
        px = Math.max(px * max / tw * .985, 14); font(px, b);
        if (g.measureText(s).width > max) { while (s.length > 2 && g.measureText(s + '…').width > max) s = s.slice(0, -1); s += '…'; }
      }
      g.fillStyle = c; g.textAlign = al || 'left'; g.fillText(s, x, y);
    }
    function wrap(t, px, ww) {
      font(px); var out = [];
      String(t || '').split('\n').forEach(function (p) {
        var line = '';
        p.trim().split(/[ \t]+/).forEach(function (x) { var q = line ? line + ' ' + x : x; if (line && g.measureText(q).width > ww) { out.push(line); line = x; } else line = q; });
        if (line) out.push(line);
      });
      return out;
    }
    function stack(lines, x, yy, hh, al, max, scale) {
      lines = lines.filter(function (l) { return l[0]; });
      var tot = 0; lines.forEach(function (l) { tot += l[1] * 1.36; });
      var q = Math.min(scale, (hh - 8) / tot), yc = yy + (hh - tot * q) / 2;
      lines.forEach(function (l) { var lh = l[1] * 1.36 * q; text(l[0], x, yc + lh / 2 + 1, l[1] * q, l[2], '#FFFFFF', al, max); yc += lh; });
    }
    function items(t, px, ww) {          // a name and its hours stay on one line; what follows a semicolon (consultants on an activity) starts a new line
      return wrap(String(t || '').split(/;\s*/).map(function (part) { return part.split(/,\s*/).map(function (x) { return x.trim().replace(/\s+/g, '\u00a0'); }).filter(Boolean).join(', '); }).filter(Boolean).join('\n'), px, ww);
    }
    function label(d, T) { return d.type === 'act' && d.post ? (String(d.post).replace(/^\s*(PPMH|MMWGH)\s+(?=\S)/i, '')).toUpperCase() : T[0] + (d.post ? ' (' + d.post + ')' : ''); }
    /* An activity's name is written in full: without a leading PPMH or MMWGH (the heading says it), on two lines when one is too narrow, on three when two would make it small. -> stack() lines */
    function two(s, px, ww, scale) {
      s = String(s || '').trim(); if (!s) return [];
      var p, out, fits;
      for (p = px; p >= 11; p--) {
        font(p * scale, 1); if (p === px && g.measureText(s).width <= ww) return [[s, px, 1]];
        out = []; var line = '';
        s.split(/\s+/).forEach(function (x) { var q = line ? line + ' ' + x : x; if (line && g.measureText(q).width > ww) { out.push(line); line = x; } else line = q; });
        out.push(line); fits = out.length <= (p < 25 ? 3 : 2) && out.every(function (l) { return g.measureText(l).width <= ww; });
        if (fits) break;
      }
      if (out.length > 3) out = out.slice(0, 2).concat(out.slice(2).join(' '));
      return out.map(function (l) { return [l, Math.max(11, p), 1]; });
    }
    function title(d, T, px, ww, scale) {      // a duty with a post that is too wide for one line: the duty, then the post under it
      if (d.type === 'act' && d.post) return two(label(d, T), px, ww, scale);
      if (d.post) { font(px * scale, 1); if (g.measureText(label(d, T)).width > ww) return [[T[0], px, 1]].concat(two(String(d.post), Math.round(px * .86), ww, scale)); }
      return [[label(d, T), px, 1]];
    }
    function evName(s) { return String(s || '').replace(/\s*\([^()]*holiday[^()]*\)\s*$/i, '') || String(s || ''); }
    function events(d) { return (d.ev || []).filter(function (e) { return e && (e.title || e.time || e.note); }); }
    var sub = range(o.days[0].iso, o.days[n - 1].iso) + (o.sub ? '  •  ' + o.sub : '');
    box(0, 0, W, fit === 'both' || side || (fit === 'landscape' && o.botPct) ? H : (ch - y0) / S, '#FFFFFF');
    if (kind === 'rows') rows(); else if (kind === 'across') across(); else month();
    return cv;

    /* a row per day, with a column of their own for the consultants */
    function rows() {
      var inW = W - 2 * m, small = H < 1500, head = small ? 128 : 170, col = small ? 64 : 76, y = 0;
      box(0, 0, W, head, NAVY); text(o.title, W / 2, head * .36, 48, 1, '#FFFFFF', 'center', W - 80); text(sub, W / 2, head * .72, 30, 0, '#D3DFF0', 'center', W - 80); y = head;
      var wide = asp >= 1.1, cD = (wide ? .105 : .115) * inW, cU = (wide ? .31 : .365) * inW, cC = (wide ? .335 : .27) * inW, cE = inW - cD - cU - cC, xD = m, xU = m + cD, xC = xU + cU, xE = xC + cC;
      box(m, y, inW, col, '#2C3E50');
      [['DATE', xD + cD / 2], ['DUTY  •  WITH', xU + cU / 2], ['CONSULTANTS', xC + cC / 2], ['EVENTS', xE + cE / 2]].forEach(function (c) { text(c[0], c[1], y + col / 2, 30, 1, '#FFFFFF', 'center'); });
      y += col;
      var notes = wrap(o.notes, 25, W - 80).slice(0, 4), nh = notes.length ? notes.length * 36 + 24 : 0;
      var rh = Math.min(236, (H - y - nh - 6) / n), f = Math.min(1.2, rh / 168), gap = Math.min(7, rh * .05), t0 = y;
      o.days.forEach(function (it, i) {
        var D = date(it.iso), d = it.d || {}, we = D.getDay() % 6 === 0, bh2 = rh - 2 * gap, T = TYPES[d.type];
        box(m, y, inW, rh, we ? '#FAF6EA' : i % 2 ? '#F4F6F8' : '#FFFFFF');
        text(DAY[D.getDay()], xD + cD / 2, y + rh * .35, 45 * f, 1, NAVY, 'center', cD - 16); text(MON[D.getMonth()] + ' ' + D.getDate(), xD + cD / 2, y + rh * .66, 35 * f, 0, NAVY, 'center', cD - 16);
        if (T) { box(xU + 8, y + gap, cU - 12, bh2, T[1]); stack(title(d, T, 37, cU - 52, f).concat([[d.time, 32, 0], [d.with ? 'With: ' + d.with : '', 32, 1]]), xU + 28, y + gap, bh2, 'left', cU - 52, f); }
        if (d.cons || d.oc) {
          box(xC + 4, y + gap, cC - 8, bh2, NAVY); var cl = [], cp = consParts(d);
          items(cp.duty, 29, cC - 44).slice(0, 4).forEach(function (x) { cl.push([x, 29, 0]); });
          if (d.oc) items('On call: ' + d.oc, 27, cC - 44).slice(0, 2).forEach(function (x) { cl.push([x, 27, 1]); });
          items(cp.act, 24, cC - 44).slice(0, 2).forEach(function (x) { cl.push([x, 24, 0]); });
          stack(cl, xC + cC / 2, y + gap, bh2, 'center', cC - 36, f);
        }
        var ev = events(d), k = ev.length;
        ev.forEach(function (e, j) {
          var eh = (bh2 - (k - 1) * 6) / k, ey = y + gap + j * (eh + 6);
          box(xE + 4, ey, cE - 8, eh, EVENTS[e.color] || EVENTS.purple);
          var ln = (k === 1 ? two(evName(e.title), 34, cE - 36, f) : [[evName(e.title), 34, 1]]).concat([[e.time, 31, 0]]);
          if (k === 1) String(e.note || '').split('\n').forEach(function (x) { ln.push([x.trim(), 27, 0]); }); else ln[1][0] = [e.time, String(e.note || '').replace(/\n/g, ', ')].filter(Boolean).join(' • ');
          stack(ln, xE + cE / 2, ey, eh, 'center', cE - 36, f);
        });
        y += rh;
      });
      g.strokeStyle = '#D3D7DB'; g.lineWidth = 1.4; g.beginPath();
      for (var i = 0; i <= n; i++) { g.moveTo(m, t0 + i * rh); g.lineTo(W - m, t0 + i * rh); }
      g.moveTo(m, t0); g.lineTo(m, y); g.moveTo(W - m, t0); g.lineTo(W - m, y); g.stroke();
      notes.forEach(function (s, i) { text(s, W / 2, y + 30 + i * 36, 25, 0, '#222222', 'center', W - 80); });
    }

    /* tablet held sideways: the days across, one column each */
    function across() {
      var gp = 10, cw2 = (W - 2 * m - (n - 1) * gp) / n, head = 96, dh = 88;
      box(0, 0, W, head, NAVY); text(o.title + '   •   ' + sub, W / 2, head / 2, 40, 1, '#FFFFFF', 'center', W - 80);
      var notes = wrap(String(o.notes || '').replace(/\n/g, '  '), 24, W - 70).slice(0, 2), nh = notes.length ? notes.length * 34 + 18 : 0;
      var y = head + 12, hh = H - y - dh - nh - 6, sc = Math.min(1.15, hh / 640), g2 = 6;
      o.days.forEach(function (it, i) {
        var D = date(it.iso), d = it.d || {}, x = m + i * (cw2 + gp), we = D.getDay() % 6 === 0, T = TYPES[d.type], yy = y + dh, ev = events(d), k = ev.length, hasC = d.cons || d.oc;
        box(x, y, cw2, dh, '#2C3E50'); text(DAY[D.getDay()] + '  ' + MON[D.getMonth()] + ' ' + D.getDate(), x + cw2 / 2, y + dh / 2, 36, 1, '#FFFFFF', 'center', cw2 - 20);
        box(x, yy, cw2, hh, we ? '#FAF6EA' : '#F4F6F8');
        var a = hh * (hasC ? .36 : .5), c = hasC ? hh * (k ? .4 : .64) : 0, e = hh - a - c;
        if (T) {
          box(x + g2, yy + g2, cw2 - 2 * g2, a - g2, T[1]); var ln = title(d, T, 36, cw2 - 34, sc);
          wrap(d.time, 29, cw2 - 40).slice(0, 3).forEach(function (s) { ln.push([s, 29, 0]); }); ln.push([d.with ? 'With: ' + d.with : '', 30, 1]);
          stack(ln, x + cw2 / 2, yy + g2, a - g2, 'center', cw2 - 34, sc);
        }
        if (hasC) {
          box(x + g2, yy + a + g2, cw2 - 2 * g2, c - g2, NAVY); var cp = consParts(d), cl = [[cp.duty || !d.oc ? 'CONSULTANTS' : 'ON CALL', 24, 1]];
          cp.duty.split(/[,;]\s*/).filter(Boolean).forEach(function (s) { cl.push([s, 29, 0]); });
          if (d.oc) wrap((cp.duty ? 'On call: ' : '') + d.oc, 26, cw2 - 40).slice(0, 3).forEach(function (s) { cl.push([s, 26, 1]); });
          wrap(cp.act, 23, cw2 - 40).slice(0, 5).forEach(function (s) { cl.push([s, 23, 0]); });
          stack(cl, x + cw2 / 2, yy + a + g2, c - g2, 'center', cw2 - 34, sc);
        }
        ev.forEach(function (v, j) {
          var eh = (e - g2 - k * g2) / k, ey = yy + a + c + g2 + j * (eh + g2);
          box(x + g2, ey, cw2 - 2 * g2, eh, EVENTS[v.color] || EVENTS.purple);
          stack(two(evName(v.title), 32, cw2 - 34, sc).concat([[v.time, 29, 0], [k === 1 ? String(v.note || '').replace(/\n/g, ', ') : '', 24, 0]]), x + cw2 / 2, ey, eh, 'center', cw2 - 34, sc);
        });
      });
      notes.forEach(function (s, i) { text(s, W / 2, y + dh + hh + 26 + i * 34, 24, 0, '#222222', 'center', W - 70); });
    }

    /* several weeks on one picture: a calendar, a line per week. Consultants are left out. */
    function month() {
      var head = 124, wh = 58, wk = Math.ceil(n / 7), cw2 = (W - 2 * m) / 7;
      box(0, 0, W, head, NAVY); text(o.title, W / 2, head * .36, 46, 1, '#FFFFFF', 'center', W - 80); text(sub, W / 2, head * .72, 29, 0, '#D3DFF0', 'center', W - 80);
      var notes = wrap(String(o.notes || '').replace(/\n/g, '  '), 23, W - 70).slice(0, 2), nh = notes.length ? notes.length * 32 + 18 : 0;
      var y = head, hh = (H - head - wh - nh - 6) / wk, sc = Math.min(1.3, cw2 / 200), ds = 44 * Math.min(1, hh / 220);
      box(m, y, W - 2 * m, wh, '#2C3E50');
      for (var j = 0; j < 7; j++) text(DAY[(date(o.days[0].iso).getDay() + j) % 7], m + (j + .5) * cw2, y + wh / 2, 28, 1, '#FFFFFF', 'center');
      y += wh;
      o.days.forEach(function (it, i) {
        var D = date(it.iso), d = it.d || {}, x = m + (i % 7) * cw2, yy = y + Math.floor(i / 7) * hh, we = D.getDay() % 6 === 0, T = TYPES[d.type], ev = events(d).slice(0, 2), eh = 38 * sc;
        box(x, yy, cw2, hh, we ? '#FAF6EA' : '#F4F6F8');
        text(MON[D.getMonth()] + ' ' + D.getDate(), x + 12, yy + ds / 2 + 2, 27 * Math.min(1, ds / 40), 1, NAVY, 'left', cw2 - 20);
        var by = yy + ds, bb = hh - ds - 5 - ev.length * (eh + 4);
        if (T) {
          box(x + 5, by, cw2 - 10, bb, T[1]); var ln = [], lw = (cw2 - 26) / sc;
          wrap(label(d, T), 30, lw).slice(0, 2).forEach(function (s) { ln.push([s, 33, 1]); });
          wrap(d.time, 25, lw).slice(0, 2).forEach(function (s) { ln.push([s, 25, 0]); });
          items(d.with ? 'With: ' + d.with : '', 25, lw).slice(0, 2).forEach(function (s) { ln.push([s, 25, 1]); });
          stack(ln, x + cw2 / 2, by, bb, 'center', cw2 - 22, sc);
        }
        ev.forEach(function (v, q) { var ey = by + bb + 4 + q * (eh + 4); box(x + 5, ey, cw2 - 10, eh, EVENTS[v.color] || EVENTS.purple); text([evName(v.title), v.time].filter(Boolean).join(', '), x + cw2 / 2, ey + eh / 2 + 1, 22 * sc, 1, '#FFFFFF', 'center', cw2 - 22); });
      });
      g.strokeStyle = '#C9CED4'; g.lineWidth = 1.6; g.beginPath();
      for (var r = 0; r <= wk; r++) { g.moveTo(m, y + r * hh); g.lineTo(W - m, y + r * hh); }
      for (var c = 0; c <= 7; c++) { g.moveTo(m + c * cw2, y); g.lineTo(m + c * cw2, y + wk * hh); }
      g.stroke();
      notes.forEach(function (s, i) { text(s, W / 2, y + wk * hh + 26 + i * 32, 23, 0, '#222222', 'center', W - 70); });
    }
  }
  function ready() { return document.fonts && document.fonts.load ? Promise.all([document.fonts.load('400 30px "Duty Sans"'), document.fonts.load('700 30px "Duty Sans"')]).catch(function () {}) : Promise.resolve(); }
  window.DutyDraw = { draw: draw, ready: ready, TYPES: TYPES, EVENTS: EVENTS, range: range, date: date };
})();
