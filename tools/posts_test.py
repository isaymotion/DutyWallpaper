"""1.7.0: My posts for the year. Reads a roster, checks the post of every day added, the review line, a split month, and the fill button.
Usage: python3 tools/posts_test.py SCREENSHOT NAMES.txt YYYY-MM   (the server of the app must run on port 8765; made-up posts only, never her own)"""
import sys, json
from playwright.sync_api import sync_playwright
shot, names, month = sys.argv[1], open(sys.argv[2]).read(), sys.argv[3]
y, m = month.split('-'); MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][int(m) - 1]
POSTS = '%s %s: Post A (1-15), Post B (16-31)\nnot a month line\n' % (MON, y)
URL = 'http://127.0.0.1:8765/'; bad = []
def check(ok, what): print(('ok   ' if ok else 'FAIL ') + what); ok or bad.append(what)
DUTY = ('h8', 'h16', 'h24')
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={'width': 430, 'height': 932}, service_workers='block'); pg = c.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    def add(posts):
        pg.goto(URL + '#/import'); pg.wait_for_selector('#gr-month'); pg.fill('#gr-month', month); pg.evaluate("document.getElementById('gr-nm').open=true"); pg.fill('#gr-names', names)
        pg.evaluate("document.getElementById('gr-ps').open=true"); pg.fill('#gr-posts', posts); pg.wait_for_timeout(900)
        read = pg.inner_text('#gr-pread')
        pg.set_input_files('#gr-img', shot); pg.wait_for_selector('.gcal .gday'); pg.wait_for_timeout(900)
        line = pg.inner_text('#gr-post')
        pg.evaluate("document.getElementById('gr-add').scrollIntoView({block:'center'})"); bb = pg.locator('#gr-add').bounding_box()
        pg.mouse.click(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2); pg.wait_for_function("location.hash==='#/schedule'")
        return read, line, json.loads(pg.evaluate("localStorage.getItem('dw:v1:days')"))
    # 1. no posts: nothing is written, and the review says so
    pg.goto(URL); pg.evaluate("localStorage.clear()")
    read, line, days = add('')
    check(all(not d.get('post') for d in days.values() if d['type'] in DUTY), 'no posts typed: duty days have no post')
    check('No post for' in line, 'review says there is no post yet: ' + line)
    # 2. the fill button puts the posts on the days already saved
    pg.goto(URL + '#/import'); pg.wait_for_selector('#gr-month'); pg.evaluate("document.getElementById('gr-ps').open=true"); pg.fill('#gr-posts', POSTS); pg.wait_for_timeout(900)
    check('Not read: not a month line' in pg.inner_text('#gr-pread'), 'a line that is not a month is named as not read')
    pg.click('#gr-pfill'); say = pg.inner_text('#gr-psay'); days2 = json.loads(pg.evaluate("localStorage.getItem('dw:v1:days')"))
    def right(dd): return all((d.get('post', '') == ('Post A' if int(k[8:]) <= 15 else 'Post B')) for k, d in dd.items() if d['type'] in DUTY)
    n = sum(1 for d in days2.values() if d['type'] in DUTY)
    check(right(days2) and ('%d duty days' % n) in say, 'fill button: %d duty days got Post A or Post B by date (%s)' % (n, say))
    check(all(days2[k].get('post', '') == days[k].get('post', '') for k in days if days[k]['type'] not in DUTY), 'days off and activities unchanged by the fill button')
    pg.click('#gr-pfill'); check('Nothing to change' in pg.inner_text('#gr-psay'), 'second press changes nothing')
    # 3. a new read with posts saved: every duty day carries its post
    pg.evaluate("localStorage.removeItem('dw:v1:days')")
    read, line, days3 = add(POSTS)
    check(right(days3), 'added from the screenshot: duty days carry the post of their date')
    check('Post A' in line and 'Post B' in line and '1–15' in line, 'review line: ' + line)
    acts = [d for d in days3.values() if d['type'] == 'act']; check(all('Post' not in d.get('post', '') for d in acts), 'activity days keep their own name (%d)' % len(acts))
    check(json.loads(pg.evaluate("localStorage.getItem('dw:v1:roster')")).get('posts') == POSTS, 'posts are saved with the roster settings (in the backup)')
    check(not errs, 'page errors: %s' % errs); b.close()
print('PASS posts' if not bad else 'FAIL ' + '; '.join(bad)); sys.exit(1 if bad else 0)
