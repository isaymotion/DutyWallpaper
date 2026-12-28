"""Phone-sized browser test of the roster screenshot flow.
Start a server first:  (cd APP_DIR && python3 -m http.server 8765 &)
Usage: python3 tools/ui_test.py SCREENSHOT NAMES.txt YYYY-MM OUT_DIR
Prints the calendar read for the row matching the saved surname (default Navarro), the duty mates list,
adds it to the schedule and saves a wallpaper PNG for the first 7 days of the month."""
import sys, json, base64
from playwright.sync_api import sync_playwright
shot, names, month, out = sys.argv[1], open(sys.argv[2]).read(), sys.argv[3], sys.argv[4]
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=2, service_workers='block'); pg = c.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://localhost:8765/#/import'); pg.wait_for_selector('#gr-month')
    pg.fill('#gr-month', month); pg.fill('#gr-names', names); pg.wait_for_timeout(100)
    pg.set_input_files('#gr-img', shot); pg.wait_for_selector('.gcal .gday'); pg.wait_for_timeout(900)
    print('status:', pg.inner_text('#im-status'))
    print('row:', pg.eval_on_selector('#gr-row', 'e=>e.options[e.selectedIndex].text'))
    print('cal:', ' '.join(pg.eval_on_selector_all('.gday', 'els=>els.map(e=>e.querySelector("b").textContent)')))
    print(pg.inner_text('.dlist') if pg.query_selector('.dlist') else 'no 24h or 16h duty')
    pg.locator('#im-out').screenshot(path=out + '/review.png')
    # tap with the mouse at the button's place: locator.click() scrolls sticky bars and can miss
    pg.evaluate("document.getElementById('gr-add').scrollIntoView({block:'center'})"); bb = pg.locator('#gr-add').bounding_box()
    pg.mouse.click(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2); pg.wait_for_function("location.hash==='#/schedule'")
    d = json.loads(pg.evaluate("localStorage.getItem('dw:v1:days')")); print('days saved:', len(d))
    pg.evaluate("s=>{var c=JSON.parse(localStorage.getItem('dw:v1:cfg')||'{}');c.start=s;c.n=7;localStorage.setItem('dw:v1:cfg',JSON.stringify(c))}", month + '-04')
    pg.goto('http://localhost:8765/#/schedule'); pg.goto('http://localhost:8765/#/wallpaper'); pg.wait_for_timeout(300); pg.reload(); pg.wait_for_selector('#wp-img')
    pg.wait_for_function("document.getElementById('wp-img').src.startsWith('blob:')"); pg.wait_for_timeout(500)
    data = pg.evaluate("async()=>{const r=await fetch(document.getElementById('wp-img').src);const b=await r.blob();return await new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(b)})}")
    open(out + '/wallpaper.png', 'wb').write(base64.b64decode(data.split(',')[1]))
    print('page errors:', errs); b.close()
