"""Phone-sized browser test of the roster screenshot flow.
Start a server first:  (cd APP_DIR && python3 -m http.server 8765 &)
Usage: python3 tools/ui_test.py SCREENSHOT NAMES.txt YYYY-MM OUT_DIR [NOTES.txt]
NOTES.txt (1.4.0): the Notes/Remarks lines; yellow days must then be named, holidays added as events.
Prints the calendar read for the row matching the saved surname (default Navarro), the duty mates list,
adds it to the schedule and saves a wallpaper PNG for the first 7 days of the month."""
import sys, json, base64
from playwright.sync_api import sync_playwright
shot, names, month, out = sys.argv[1], open(sys.argv[2]).read(), sys.argv[3], sys.argv[4]
notes = open(sys.argv[5]).read() if len(sys.argv) > 5 else ''
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=2, service_workers='block'); pg = c.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://localhost:8765/#/import'); pg.wait_for_selector('#gr-month')
    pg.fill('#gr-month', month); pg.fill('#gr-names', names); pg.wait_for_timeout(100)
    if notes: pg.evaluate("document.getElementById('gr-rm').open=true"); pg.fill('#gr-notes', notes); pg.wait_for_timeout(100)
    pg.set_input_files('#gr-img', shot); pg.wait_for_selector('.gcal .gday'); pg.wait_for_timeout(900)
    print('status:', pg.inner_text('#im-status'))
    print('row:', pg.eval_on_selector('#gr-row', 'e=>e.options[e.selectedIndex].text'))
    print('cal:', ' '.join(pg.eval_on_selector_all('.gday', 'els=>els.map(e=>e.querySelector("b").textContent)')))
    print(pg.inner_text('.dlist') if pg.query_selector('.dlist') else 'no 24h or 16h duty')
    if notes: print('from the notes:\n' + pg.inner_text('.nlist')); print('yellow day boxes:', pg.eval_on_selector_all('[data-run]', 'e=>e.map(x=>x.value)'))
    pg.locator('#im-out').screenshot(path=out + '/review.png')
    # tap with the mouse at the button's place: locator.click() scrolls sticky bars and can miss
    pg.evaluate("document.getElementById('gr-add').scrollIntoView({block:'center'})"); bb = pg.locator('#gr-add').bounding_box()
    pg.mouse.click(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2); pg.wait_for_function("location.hash==='#/schedule'")
    d = json.loads(pg.evaluate("localStorage.getItem('dw:v1:days')")); print('days saved:', len(d))
    for k in sorted(d):                                  # 1.2.0: consultants on every duty day, on call kept; mates only on 24h and 16h days
        if d[k]['type'] in ('h8', 'act') and d[k].get('with'): errs.append(k + ': resident listed on an 8h or activity day')
    if notes:
        acts = {k: d[k]['post'] for k in sorted(d) if d[k]['type'] == 'act'}; hol = {k: [v['title'] for v in d[k]['ev']] for k in sorted(d) if d[k]['ev']}
        print('activity days:', json.dumps(acts)); print('holiday events:', json.dumps(hol))
        all(acts.values()) or errs.append('a yellow day has no name from the notes')
    k8 = next(k for k in sorted(d) if d[k]['type'] == 'h8' and k > month + '-03'); k24 = next(k for k in sorted(d) if d[k]['type'] == 'h24')
    print('8h day:', k8, json.dumps(d[k8])); print('24h day:', k24, json.dumps(d[k24]))
    print('8h days with consultants:', sum(1 for k in d if d[k]['type'] == 'h8' and d[k].get('cons')), 'of', sum(1 for k in d if d[k]['type'] == 'h8'))
    d[k24]['ev'] = [{'title': 'Didactics', 'time': '1:00 PM', 'note': '', 'color': 'green'}]    # a day with an event: consultants and on call move to small lines
    pg.evaluate("s=>localStorage.setItem('dw:v1:days',s)", json.dumps(d))
    pg.evaluate("s=>{var c=JSON.parse(localStorage.getItem('dw:v1:cfg')||'{}');c.start=s;c.n=7;localStorage.setItem('dw:v1:cfg',JSON.stringify(c))}", month + '-04')
    pg.goto('http://localhost:8765/#/schedule'); pg.goto('http://localhost:8765/#/wallpaper'); pg.wait_for_timeout(300); pg.reload(); pg.wait_for_selector('#wp-img')
    pg.wait_for_function("document.getElementById('wp-img').src.startsWith('blob:')"); pg.wait_for_timeout(500)
    data = pg.evaluate("async()=>{const r=await fetch(document.getElementById('wp-img').src);const b=await r.blob();return await new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(b)})}")
    open(out + '/wallpaper.png', 'wb').write(base64.b64decode(data.split(',')[1]))
    print('page errors:', errs); b.close()
