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
  /* o: {width,height,mode:'lock'|'table',top,bottom,title,sub,notes,topColor,days:[{iso,d}]}  top/bottom in design units */
  function draw(o) {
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
        if (d.cons && !free) wrap('Consultants: ' + d.cons, 27, 556).slice(0, 3).forEach(function (x) { ln.push([x, 27, 0]); });
        if (d.oc && !free) wrap('On call: ' + d.oc, 27, 556).slice(0, 2).forEach(function (x) { ln.push([x, 27, 0]); });
        stack(ln, 220, y + gap, bh, 'left', 560, f);
        if (free) {                                    // no events that day: the consultants get the events column
          box(812, y + gap, 456, bh, '#1F3A5F');
          var cl = [[d.cons ? 'CONSULTANTS ON DUTY' : 'CONSULTANTS ON CALL', 29, 1]];
          wrap(d.cons, 31, 420).slice(0, d.oc ? 4 : 5).forEach(function (x) { cl.push([x, 31, 0]); });
          if (d.oc) wrap((d.cons ? 'On call: ' : '') + (d.oc || ''), 29, 420).slice(0, d.cons ? 2 : 5).forEach(function (x) { cl.push([x, 29, 0]); });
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
  function ready() { return document.fonts && document.fonts.load ? Promise.all([document.fonts.load('400 30px "Duty Sans"'), document.fonts.load('700 30px "Duty Sans"')]).catch(function () {}) : Promise.resolve(); }
  window.DutyDraw = { draw: draw, ready: ready, TYPES: TYPES, EVENTS: EVENTS, range: range, date: date };
})();
