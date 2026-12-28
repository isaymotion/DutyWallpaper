"""Tablet wallpapers and "Several pictures at once" (1.3.0).
Start a server first:  (cd APP_DIR && python3 -m http.server 8765 &)
Usage: python3 tools/tablet_test.py OUT_DIR [DAYS.json]
Without DAYS.json a made-up January 2027 is used (placeholder names only; this repository is public).
Saves one PNG per device, way of holding and view, checks their sizes, then runs the batch for a phone and two tablets."""
import sys, json, base64, struct, datetime
from playwright.sync_api import sync_playwright
out = sys.argv[1]
ROW = 'RxxRRRBYYYRRRRRxxBRRRBxxRRRRRBx'; TYPE = {'R': 'h8', 'B': 'h24', 'Y': 'act', 'x': 'off'}
def made_up():
    d = {}
    for i, c in enumerate(ROW):
        day = datetime.date(2027, 1, i + 1); nx = day + datetime.timedelta(days=1); we = day.weekday() >= 5
        t = '' if c == 'x' else '7:00 AM – 5:00 PM' if c in 'RY' else ('8:00 AM' if we else '7:00 AM') + ' → ' + nx.strftime('%a') + (' 8:00 AM' if nx.weekday() >= 5 else ' 5:00 PM')
        d[day.isoformat()] = {'type': TYPE[c], 'post': 'Residency Bootcamp' if c == 'Y' else '', 'time': t, 'with': 'Res15, Res21 16h' if c == 'B' else '',
                              'cons': '' if c == 'x' else 'Psy1 24h, Psy2 8h, Psy4 8h, Psy5 8h, Psy6 8h, Psy7 8h, Psy9 8h, Neuro2 8h' if i % 5 == 0 else 'Psy1 8h, Psy3 act, Neuro1 8h', 'oc': '' if c == 'x' else 'Psy8, Neuro3', 'ev': []}
    d['2027-01-19']['ev'] = [{'title': 'Didactics', 'time': '1:00 PM', 'note': 'Conference room', 'color': 'green'}]
    d['2027-01-21']['ev'] = [{'title': 'Journal club', 'time': '3:00 PM', 'note': '', 'color': 'purple'}, {'title': 'Case conference', 'time': '4:00 PM', 'note': '', 'color': 'pink'}]
    return d
days = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else made_up()
def size(png): return struct.unpack('>II', png[16:24])
GET = "async u=>{const r=await fetch(u);const b=await r.blob();return await new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(b)})}"
fails = []
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=2, service_workers='block'); pg = c.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://localhost:8765/#/'); pg.evaluate("s=>localStorage.setItem('dw:v1:days',s)", json.dumps(days))
    def cfg(**kw): pg.evaluate("k=>{var c=JSON.parse(localStorage.getItem('dw:v1:cfg')||'{}');Object.assign(c,k);localStorage.setItem('dw:v1:cfg',JSON.stringify(c))}", kw)
    def shot(name, want):
        pg.goto('http://localhost:8765/#/schedule'); pg.goto('http://localhost:8765/#/wallpaper'); pg.wait_for_selector('#wp-img')
        pg.wait_for_function("document.getElementById('wp-img').src.startsWith('blob:')"); pg.wait_for_timeout(250)
        png = base64.b64decode(pg.evaluate("()=>(" + GET + ")(document.getElementById('wp-img').src)").split(',')[1]); open(out + '/' + name + '.png', 'wb').write(png)
        ok = size(png) == want; print(('ok   ' if ok else 'FAIL ') + name, size(png)); ok or fails.append(name)
    cfg(start='2027-01-18', n=7, mode='lock', devs=[], bweeks='4')
    # 1.4.1: a square saved by 1.3.0 or 1.4.0 (no fitSet) becomes Sideways; after that the tests choose the shape themselves
    cfg(phone='2064x2752t', fit='both', view='week'); shot('ipad13-saved-square-becomes-sideways', (2752, 2064))
    cfg(fitSet=1)
    for dev, nm, w, h in (('2064x2752t', 'ipad13', 2064, 2752), ('1280x2048t', 'redmi97', 1280, 2048)):
        for fit, want in (('both', (h, h)), ('portrait', (w, h)), ('landscape', (h, w))):
            for view in ('week', 'month'):
                cfg(phone=dev, fit=fit, view=view, start='2027-01-18' if view == 'week' else '2027-01-04'); shot(nm + '-' + fit + '-' + view, want)
    cfg(phone='2064x2752t', fit='both', view='week', start='2027-01-18', pv='l'); shot('ipad13-both-week-again', (2752, 2752))
    pg.locator('.wpleft').screenshot(path=out + '/preview-sideways.png')
    cfg(phone='1290x2796', start='2027-01-18'); shot('iphone-week', (1290, 2796))          # the phone picture must not change
    # several at once: phone + two tablets, 4 weeks from Jan 11. Jan 11 to Feb 7: the 4th week (Feb 1-7) has no duties and is left out
    cfg(phone='1290x2796', devs=['2064x2752t', '1280x2048t'], bweeks='4', start='2027-01-11', fit='both', view='week')
    pg.goto('http://localhost:8765/#/schedule'); pg.goto('http://localhost:8765/#/wallpaper'); pg.wait_for_selector('#b-go')
    print('devices:', pg.inner_text('#b-sum'))
    pg.evaluate("document.getElementById('b-go').scrollIntoView({block:'center'})"); bb = pg.locator('#b-go').bounding_box(); pg.mouse.click(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2)
    pg.wait_for_selector('#b-save', timeout=120000); n = pg.locator('.bgrid img').count(); print('batch pictures:', n, '|', pg.inner_text('#b-status')); print('button:', pg.inner_text('#b-save'))
    caps = pg.eval_on_selector_all('.bgrid figcaption', 'e=>e.map(x=>x.textContent)'); print('\n'.join(caps))
    n == 9 or fails.append('batch should make 9 pictures (3 devices x 3 weeks with duties), made %d' % n)
    'Feb 1' in pg.inner_text('#b-status') or fails.append('the empty week was not reported')
    for i, u in enumerate(pg.eval_on_selector_all('.bgrid img', 'e=>e.map(x=>x.src)')):
        open(out + '/batch-%d.png' % i, 'wb').write(base64.b64decode(pg.evaluate(GET, u).split(',')[1]))
    pg.locator('#b-out').screenshot(path=out + '/batch-list.png')
    with pg.expect_download() as dl: pg.evaluate("document.getElementById('b-save').click()")      # desktop path: one download per picture
    pg.wait_for_function("document.getElementById('b-status').textContent.startsWith('Saved 9')", timeout=20000); print('saved:', pg.inner_text('#b-status'), '| first file:', dl.value.suggested_filename)
    cfg(view='month'); pg.goto('http://localhost:8765/#/schedule'); pg.goto('http://localhost:8765/#/wallpaper'); pg.wait_for_selector('#b-go')
    bb = None; pg.evaluate("document.getElementById('b-go').click()"); pg.wait_for_selector('#b-save', timeout=120000); n = pg.locator('.bgrid img').count()
    print('batch with 4 weeks on one picture:', n); n == 5 or fails.append('month batch should make 5 (3 phone weeks + 1 per tablet), made %d' % n)
    print('page errors:', errs); b.close()
print('FAIL: ' + '; '.join(fails + errs) if fails or errs else 'PASS tablets and batch')
