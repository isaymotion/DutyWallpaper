"""Browser test of the roster pictures (1.5.0, js/views.js): the three compressed views cut from the roster screenshot.
Start a server first:  (cd APP_DIR && python3 -m http.server 8765 &)
Usage: python3 tools/views_test.py SCREENSHOT NAMES.txt YYYY-MM OUT_DIR [NOTES.txt] [REF_DIR]
Saves app_roster_*.png in OUT_DIR and prints who is in the pictures and why. With REF_DIR (pictures made by the skill's
roster_views.py from the same screenshot) each picture must have the same size and nearly the same pixels. Ends with PASS roster pictures."""
import sys, os, json, base64, io
from playwright.sync_api import sync_playwright
shot, names, month, out = sys.argv[1], open(sys.argv[2]).read(), sys.argv[3], sys.argv[4]
notes = open(sys.argv[5]).read() if len(sys.argv) > 5 and sys.argv[5] != '-' else ''
ref = sys.argv[6] if len(sys.argv) > 6 else ''
os.makedirs(out, exist_ok=True); bad = []
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=2, service_workers='block'); pg = c.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://localhost:8765/#/import'); pg.wait_for_selector('#gr-month')
    pg.fill('#gr-month', month); pg.fill('#gr-names', names); pg.wait_for_timeout(100)
    if notes: pg.evaluate("document.getElementById('gr-rm').open=true"); pg.fill('#gr-notes', notes); pg.wait_for_timeout(100)
    pg.set_input_files('#gr-img', shot); pg.wait_for_selector('.gcal .gday'); pg.wait_for_timeout(900)
    pg.evaluate("document.getElementById('gr-vgo').scrollIntoView({block:'center'})"); bb = pg.locator('#gr-vgo').bounding_box()
    pg.mouse.click(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2); pg.wait_for_selector('#gr-vsave')
    print('status:', pg.inner_text('#gr-vsay')); print('button:', pg.inner_text('#gr-vsave'))
    for li in pg.eval_on_selector_all('#gr-vout .nlist li', "e=>e.map(x=>x.querySelector('b').textContent+': '+x.querySelector('small').textContent)"): print('  ' + li)
    pics = pg.evaluate("""async()=>{const o=[];for(const i of document.querySelectorAll('#gr-vout figure img')){const r=await fetch(i.src),b=await r.blob();
      o.push({label:i.alt,shown:i.width,data:await new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(b)})})}return o}""")
    # a tap on a day repaints the review: the pictures must come back by themselves, from the changed row
    d0 = pg.locator('.gday').first; d0.scroll_into_view_if_needed(); d0.click(); pg.wait_for_selector('#gr-vsave'); again = len(pg.query_selector_all('#gr-vout figure'))
    wide = pg.evaluate("document.documentElement.scrollWidth>window.innerWidth+1")
    pg.locator('#im-out').screenshot(path=out + '/review_views.png'); b.close()
from PIL import Image, ImageChops, ImageStat
files = ['roster_navarro.png', 'roster_navarro_dutymates.png', 'roster_navarro_dutymates 2.png']
for k, pc in enumerate(pics):
    im = Image.open(io.BytesIO(base64.b64decode(pc['data'].split(',')[1]))).convert('RGB'); im.save(os.path.join(out, 'app_' + files[k]))
    line = 'ok   app_%s %s shown %d wide' % (files[k], im.size, pc['shown'])
    if ref:
        r = Image.open(os.path.join(ref, files[k])).convert('RGB')
        if r.size != im.size: bad.append('%s: size %s, the skill made %s' % (files[k], im.size, r.size))
        else:
            s = (im.width // 3, im.height // 3); df = ImageChops.difference(im.resize(s, Image.BOX), r.resize(s, Image.BOX)).convert('L')
            mean = ImageStat.Stat(df).mean[0]; far = sum(df.histogram()[60:]) / (s[0] * s[1]); line += ' | against the skill: mean difference %.2f of 255, pixels far off %.3f%%' % (mean, far * 100)
            if mean > 2.5 or far > .004: bad.append('%s differs from the skill picture' % files[k])
    print(line)
if len(pics) != 3: bad.append('%d pictures, not 3' % len(pics))
if again != len(pics): bad.append('after a tap on a day the pictures did not come back')
if wide: bad.append('the page scrolls sideways')
if errs: bad.append('page errors: %s' % errs)
print('FAIL: ' + '; '.join(bad) if bad else 'PASS roster pictures')
