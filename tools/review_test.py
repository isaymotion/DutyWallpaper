"""Browser test of 1.6.0: On call or leave?, the kept screenshot, Count my 16-hour duties, long names on tablets.
Start a server first:  (cd APP_DIR && python3 -m http.server 8765 &)
Usage: python3 tools/review_test.py SCREENSHOT NAMES.txt YYYY-MM OUT_DIR [NOTES.txt]      Ends with PASS review and kept screenshot."""
import sys, os, json, base64
from playwright.sync_api import sync_playwright
shot, names, month, out = sys.argv[1], open(sys.argv[2]).read(), sys.argv[3], sys.argv[4]
notes = open(sys.argv[5]).read() if len(sys.argv) > 5 else ''
os.makedirs(out, exist_ok=True); bad = []; U = 'http://localhost:8765/'
def check(ok, what): print(('ok   ' if ok else 'FAIL ') + what); ok or bad.append(what)
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, service_workers='block'); pg = c.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    def tap(sel):
        pg.eval_on_selector(sel, "e=>e.scrollIntoView({block:'center'})"); q = pg.locator(sel).bounding_box(); pg.mouse.click(q['x'] + q['width'] / 2, q['y'] + q['height'] / 2)
    pg.goto(U + '#/import'); pg.wait_for_selector('#gr-month'); pg.wait_for_timeout(300)
    check(pg.inner_text('#gr-last') == '', 'no last screenshot at first')
    pg.fill('#gr-month', month); pg.fill('#gr-names', names)
    if notes: pg.evaluate("document.getElementById('gr-rm').open=true"); pg.fill('#gr-notes', notes)
    pg.wait_for_timeout(100); pg.set_input_files('#gr-img', shot); pg.wait_for_selector('.gcal .gday'); pg.wait_for_timeout(900)
    print(pg.inner_text('#gr-oc summary')); keys = pg.eval_on_selector_all('[data-oc]', 'e=>e.map(x=>x.dataset.oc)'); check(len(keys) > 0, '%d unclear cells shown' % len(keys))
    pg.evaluate("document.getElementById('gr-oc').open=true"); pg.wait_for_timeout(200)
    names_l = [x for x in names.split('\n') if x]; key = keys[0]; row, day = map(int, key.split('-'))
    short = pg.evaluate("a=>DutyParse.shortNames(a)", names_l)[row]; print('unticked:', short, day + 1)
    def oncall(): return pg.evaluate("a=>[...document.querySelectorAll('#im-out ul.dlist:not(.nlist) li')].filter(x=>x.innerText.includes(a)).map(x=>[...x.querySelectorAll('small')].map(s=>s.textContent).filter(t=>t.startsWith('On call')).join()).join('|')", pg.evaluate("a=>new Date(a[0],a[1]-1,a[2]).toLocaleDateString('en-US',{month:'short',day:'numeric'})", [int(month[:4]), int(month[5:]), day + 1]) )
    before = oncall(); tap('#oc-' + key); pg.wait_for_timeout(200); after = oncall()
    check(short in before and short not in after, 'an unticked cell is not on call: %r -> %r' % (before, after))
    check(not pg.is_checked('#oc-' + key), 'the tick stays off'); check(pg.evaluate("document.documentElement.scrollWidth<=window.innerWidth+1"), 'no sideways scroll')
    pg.locator('#im-out').screenshot(path=out + '/review_oncall.png'); pg.locator('#gr-oc').screenshot(path=out + '/oncall.png')
    d16 = pg.eval_on_selector_all('.gday', "e=>e.findIndex(x=>x.classList.contains('gday--R'))"); tap('.gday[data-d="%d"]' % d16)      # 8 -> activity ... make it 16: R,Y,x,'',B,P
    for _ in range(4): tap('.gday[data-d="%d"]' % d16)
    check('gday--P' in pg.get_attribute('.gday[data-d="%d"]' % d16, 'class'), 'day %d changed to 16 hours' % (d16 + 1))
    tap('#gr-vgo'); pg.wait_for_selector('#gr-vsave'); w = lambda: pg.evaluate("document.querySelectorAll('#gr-vout figure img')[2].naturalWidth")
    w1 = w(); tap('#gr-v16'); pg.wait_for_timeout(1500); w2 = w(); check(w2 > w1, 'the 16-hour date adds a column: %d -> %d' % (w1, w2)); print(pg.inner_text('#gr-vout figure:nth-of-type(3) figcaption'))
    tap('#gr-add'); pg.wait_for_function("location.hash==='#/schedule'")
    d = json.loads(pg.evaluate("localStorage.getItem('dw:v1:days')"))['%s-%02d' % (month, day + 1)]; check(short not in d['oc'], 'leave is not saved as on call: %r' % d['oc'])
    pg.goto('about:blank'); pg.goto(U + '#/import'); pg.wait_for_selector('#gr-reopen'); pg.locator('#gr-card').screenshot(path=out + '/last.png')
    pg.fill('#gr-month', '2026-11'); tap('#gr-reopen'); pg.wait_for_selector('.gcal .gday'); pg.wait_for_timeout(700)
    check(pg.input_value('#gr-month') == month, 'the month comes back'); check('gday--P' in pg.get_attribute('.gday[data-d="%d"]' % d16, 'class'), 'the corrected day comes back')
    pg.evaluate("document.getElementById('gr-oc').open=true"); pg.wait_for_timeout(200)
    check(not pg.is_checked('#oc-' + key), 'the leave mark comes back'); tap('#gr-vgo'); pg.wait_for_selector('#gr-vsave'); check(len(pg.query_selector_all('#gr-vout figure')) == 3, 'pictures made from the kept screenshot')
    check(pg.evaluate("Object.keys(localStorage).every(k=>localStorage[k].length<60000)"), 'the screenshot is not in localStorage')
    tap('#gr-forget'); pg.wait_for_timeout(300); pg.get_by_role('button', name='Delete', exact=True).last.click(); pg.wait_for_timeout(500); check(pg.inner_text('#gr-last') == '', 'deleted')
    tap('.gday[data-d="1"]'); pg.wait_for_timeout(800); pg.reload(); pg.wait_for_selector('#gr-month'); pg.wait_for_timeout(500); check(pg.inner_text('#gr-last') == '', 'a correction after deleting does not bring it back')
    # long names on tablets: a made-up week
    import datetime
    base = datetime.date(int(month[:4]), int(month[5:]), 4); days = {}
    for i, (t, post, ev) in enumerate([('act', 'PPMH Residency Bootcamp', ''), ('act', 'Governance Bootcamp and Leadership Summit', ''), ('act', 'Otorhinolaryngological Conference', ''), ('h8', '', 'Bataan Foundation Day (Non-working holiday)'), ('h24', '', ''), ('act', 'Training', ''), ('off', '', '')]):
        days[(base + datetime.timedelta(days=i)).isoformat()] = {'type': t, 'post': post, 'time': '7:00 AM \u2192 5:00 PM' if t != 'off' else '', 'with': 'Santos' if t == 'h24' else '', 'cons': 'Garcia 8h, Cruz 24h' if t != 'off' else '', 'oc': '', 'ev': [{'title': ev, 'time': '', 'note': '', 'color': 'navy'}] if ev else []}
    pg.evaluate("s=>localStorage.setItem('dw:v1:days',s)", json.dumps(days))
    for dev in ('2064x2752t', '1280x2048t'):
        for fit in ('landscape', 'portrait'):
            pg.evaluate("k=>{var c=JSON.parse(localStorage.getItem('dw:v1:cfg')||'{}');Object.assign(c,k);localStorage.setItem('dw:v1:cfg',JSON.stringify(c))}", {'phone': dev, 'start': base.isoformat(), 'n': 7, 'mode': 'lock', 'view': 'week', 'fit': fit, 'fitSet': 1})
            pg.evaluate("()=>{window.__t=[];if(!window.__f){window.__f=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(s){window.__t.push(s);return window.__f.apply(this,arguments)}}}")
            pg.evaluate("location.hash='#/schedule'"); pg.wait_for_timeout(300); pg.evaluate("window.__t=[];location.hash='#/wallpaper'"); pg.wait_for_selector('#wp-img'); pg.wait_for_function("document.getElementById('wp-img').src.startsWith('blob:')"); pg.wait_for_timeout(500)
            t = pg.evaluate("window.__t"); cut = [x for x in t if x.endswith('\u2026')]; check(not cut and not any('PPMH RES' in x for x in t), '%s %s: no name cut %s' % (dev, fit, cut))
            data = pg.evaluate("async()=>{const r=await fetch(document.getElementById('wp-img').src);const b=await r.blob();return await new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(b)})}")
            open('%s/long_%s_%s.png' % (out, dev, fit), 'wb').write(base64.b64decode(data.split(',')[1]))
    check(not errs, 'page errors: %s' % errs); b.close()
print('FAIL: ' + '; '.join(bad) if bad else 'PASS review and kept screenshot')
