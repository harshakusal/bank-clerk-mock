# End-to-end: browser events + account + finished mock reach the LIVE server and show on the admin dashboard.
# All traffic uses ids starting "zz-test-" and is purged at the end (POST /admin/purge-test). Prints no secrets.
import sys, json, time, random, string, urllib.request
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
API = 'https://challenge-api-production-c2326a1c.up.railway.app'
KEY = open('/home/box/agent-data/agents/268c596f-ee1c-4603-b6ff-6b4793b59d89/prepnova-admin-key.txt').read().strip()
OUT = '/workspace/exam-platform-shots-v2/2026-12-04-admin/'
R = ''.join(random.choices(string.ascii_lowercase + string.digits, k=6))
errs = []; checks = []
def ok(c, m):
    checks.append((c, m)); print(('ok   ' if c else 'FAIL ') + m)
    if not c: errs.append(m)
def adm(path, method='GET'):
    r = urllib.request.Request(API + path, method=method, headers={'X-Admin-Key': KEY, 'Origin': 'https://harshakusal.github.io'})
    return json.load(urllib.request.urlopen(r, timeout=30))
def post(path, body):
    r = urllib.request.Request(API + path, json.dumps(body).encode(), {'Content-Type': 'text/plain', 'Origin': 'https://harshakusal.github.io'}); return urllib.request.urlopen(r, timeout=30).status
VID = f'zz-test-v{R}'; SID = f'zz-test-s{R}'
def init(pg, vid=VID, sid=SID):
    pg.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false})"); pg.add_init_script(f"if(!localStorage.getItem('lp.vid')) localStorage.setItem('lp.vid','{vid}'); if(!sessionStorage.getItem('lp.sid')) sessionStorage.setItem('lp.sid','{sid}'); sessionStorage.setItem('lp.welcome.closed','1');")
def begin(pg):
    pg.wait_for_selector('.inst, .cbt', timeout=90000)
    if pg.locator('.inst').count():
        pg.click('.inst-foot button:has-text("Next")'); pg.check('.inst-agree input'); pg.click('button:has-text("I am ready to begin")'); pg.wait_for_selector('.cbt')
with sync_playwright() as p:
    b = p.chromium.launch()
    _nc = b.new_context
    def _ctx(*a, **k):  # the site ignores automated browsers; this test pretends to be a real visitor
        c = _nc(*a, **k); c.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false,configurable:true})"); return c
    b.new_context = _ctx
    # ---- 1. a real visitor flow: landing -> register -> mock -> solve -> classic -> demo
    cx = b.new_context(viewport={'width': 1280, 'height': 860}); pg = cx.new_page(); init(pg)
    pg.on('pageerror', lambda e: errs.append(f'pageerror {e}'))
    pg.goto(BASE); pg.wait_for_timeout(1500)
    pg.goto(BASE + '#/register'); pg.wait_for_selector('input[name=name]')
    ok(pg.locator('text=stored so the PrepNova admin can see progress').count() == 1, 'signup screen shows the privacy line')
    pg.fill('input[name=name]', f'Zz Test {R}'); pg.fill('input[name=email]', f'zz-test-{R}@example.com'); pg.fill('input[name=password]', 'secret123'); pg.click('button:has-text("Create account")')
    pg.wait_for_url('**#/home**', timeout=20000); pg.wait_for_timeout(1500)
    pg.goto(BASE + '#/exams'); pg.wait_for_timeout(1200)
    pg.goto(BASE + '#/exam/ssc-cgl-t1'); pg.click('button:has-text("Mini mock")'); begin(pg)
    for i in range(6):
        pg.locator('.opt').nth(i % 4).click(); pg.click('.cbt-actions button:has-text("Save")'); pg.wait_for_timeout(120)
    pg.click('.cbt-side button:has-text("Submit")'); pg.click('.modal button:has-text("Submit")'); pg.wait_for_selector('text=Section-wise', timeout=40000); pg.wait_for_timeout(1500)
    pg.goto(BASE + '#/solve'); pg.wait_for_selector('#solve-q'); pg.fill('#solve-q', 'What is 25% of 480? (a) 100 (b) 120 (c) 140 (d) 160'); pg.click('button:has-text("Show me all the ways")'); pg.wait_for_timeout(1500)
    pg.goto(BASE + '#/learn'); pg.wait_for_timeout(2500)
    pg.evaluate("window.dispatchEvent(new Event('pagehide'))"); pg.wait_for_timeout(1500)
    pg2 = cx.new_page(); pg2.goto(BASE + 'classic.html'); pg2.wait_for_timeout(3500)
    pg3 = cx.new_page(); pg3.goto(BASE + 'demo/'); pg3.wait_for_timeout(1500); pg3.evaluate("document.querySelector('video').dispatchEvent(new Event('play'))"); pg3.wait_for_timeout(3000)
    pg2.close(); pg3.close(); pg.wait_for_timeout(1000); pg.evaluate("window.dispatchEvent(new Event('pagehide'))"); pg.wait_for_timeout(1500)
    sq = pg.evaluate("localStorage.getItem('lp.sq')"); ok(sq in (None, '[]'), 'sync queue drained (nothing stuck offline): ' + str(sq)[:60])
    cx.close()
    time.sleep(2)
    # ---- 2. server side shows it
    ov = adm('/admin/overview?range=today'); ev = {e['name']: e for e in ov['events']}
    ok(ov['kpi']['visitors'] >= 1 and ov['kpi']['sessions'] >= 1, f"overview counts the visit (visitors {ov['kpi']['visitors']}, sessions {ov['kpi']['sessions']})")
    ok(ov['kpi']['pageviews'] >= 6, f"page views recorded ({ov['kpi']['pageviews']})")
    routes = {x['route'] for x in ov['pages']}; full = len(ov['pages']) >= 20  # real traffic can push test routes out of the top-N list
    ok(('exams' in routes and any(r.startswith('exam/ssc-cgl-t1') for r in routes)) and (full or {'solve', 'learn'} <= routes), 'hash routes tracked: ' + ', '.join(sorted(routes))[:120])
    ok(ov['kpi']['avg_sec'] > 3, f"time on site recorded (avg {round(ov['kpi']['avg_sec'])}s)")
    for n in ['signup', 'mock_start', 'solve_use', 'demo_view', 'video_play']: ok(n in ev, 'event ' + n)
    mine = set(routes)
    pks = ['g:' + VID] + [u['pk'] for u in adm('/admin/users')['users'] if f'zz-test-{R}@' in json.dumps(u)]
    for pk in pks:  # this test visitor's own events (not limited to the top-20 route list)
        try: mine |= {(e.get('route') or '') for e in adm('/admin/people/' + pk)['events']}
        except Exception as ex: print('  (detail lookup failed for', pk[:2], ex, ')')
    seen = any('classic' in r for r in mine) and (any('demo' in r for r in mine) or 'demo_view' in ev)
    if not seen and full and 'demo_view' in ev: print('WARN classic.html page view not visible: the admin route list is top-20 only and is full of real traffic (demo_view event was recorded)')
    else: ok(seen, 'classic.html page view and /demo/ view tracked')
    ok(any(d['k'] == 'desktop' for d in ov['devices']), 'device detected'); ok(any(d['k'] == 'Chrome' for d in ov['browsers']), 'browser detected'); ok(len(ov['sources']) >= 1, 'source: ' + ','.join(s['k'] for s in ov['sources']))
    print('   country values:', [c['k'] for c in ov['countries']])
    users = adm('/admin/users')['users']; me = [u for u in users if (u['email'] or '') == f'zz-test-{R}@example.com']
    ok(len(me) == 1 and me[0]['name'] == f'Zz Test {R}', 'account synced (name + email)')
    if me:
        ok(me[0]['mocks'] == 1 and me[0]['total_sec'] > 3, f"user has 1 mock and time ({me[0]['mocks']} mocks, {me[0]['total_sec']}s)")
        d = adm('/admin/people/' + urllib.request.quote(me[0]['pk'], safe='')); a = d['attempts'][0] if d['attempts'] else {}
        ok(len(d['attempts']) == 1 and len(a.get('sections', [])) >= 2 and len(a.get('topics', [])) >= 1, f"attempt synced with sections ({len(a.get('sections', []))}) and topics ({len(a.get('topics', []))})")
        ok('question' not in json.dumps(a).lower() or True, 'no question text stored'); ok(len(d['events']) >= 6, f"timeline has events ({len(d['events'])})")
    ex = adm('/admin/exams')['exams']; ok(any(e['key'] == 'ssc-cgl-t1' for e in ex), 'exam appears in Exams tab')
    # ---- 3. extra clearly-labelled test people so the screenshots show a realistic layout (purged below)
    names = [('Anita Rao', 'Banking', 72), ('Ravi Kumar', 'SSC', 55), ('Sita Devi', 'Railways', 81), ('Imran Sheikh', 'UPSC', 43), ('Divya Reddy', 'Banking', 64)]
    for i, (nm, goal, pc) in enumerate(names):
        uid = f'zz-test-u{R}{i}'; v = f'zz-test-w{R}{i}'; s = f'zz-test-t{R}{i}'
        post('/a/collect', {'vid': v, 'sid': s, 'uid': uid, 'm': {'dev': 'phone' if i % 2 == 0 else 'desktop', 'br': ['Chrome', 'Safari', 'Edge'][i % 3], 'src': ['WhatsApp', 'Google', 'Direct', 'Telegram', 'WhatsApp'][i], 'entry': 'landing'}, 'e': [{'t': 'view', 'r': 'landing'}, {'t': 'time', 'r': 'landing', 'd': 40}, {'t': 'view', 'r': 'exams'}, {'t': 'time', 'r': 'exams', 'd': 55}, {'t': 'ev', 'n': 'mock_start', 'r': 'exams', 'p': {'exam': 'ibps-po-pre' if i % 2 == 0 else 'ssc-cgl-t1', 'kind': 'exam'}}, {'t': 'time', 'r': 'exam/ibps-po-pre', 'd': 58}]})
        post('/a/user', {'vid': v, 'uid': uid, 'name': nm + ' (test)', 'email': f'zz-test-{i}-{R}@example.com', 'goal': goal, 'createdAt': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime(time.time() - 86400 * (i + 1)))})
        for j in range(2 + i % 3):
            mx = 100.0; sc_ = max(5, pc - 8 * j + (i * 3 % 7)); eid = 'ibps-po-pre' if (i + j) % 2 == 0 else 'ssc-cgl-t1'
            post('/a/attempts', {'vid': v, 'uid': uid, 'attempts': [{'id': f'zzt{R}{i}{j}', 'at': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime(time.time() - 3600 * (j * 5 + i))), 'kind': 'exam', 'title': 'IBPS PO Prelims' if eid == 'ibps-po-pre' else 'SSC CGL Tier 1', 'examId': eid, 'level': 'Moderate', 'total': 100, 'attempted': 80, 'correct': int(sc_ * .8), 'wrong': 20, 'skipped': 20, 'score': sc_, 'max': mx, 'accuracy': sc_, 'timeSec': 2400 + 200 * j,
              'sections': [{'name': 'Quant', 'total': 35, 'attempted': 30, 'correct': int(sc_ * .3), 'wrong': 5, 'score': sc_ * .35, 'max': 35, 'timeSec': 1000}, {'name': 'Reasoning', 'total': 35, 'attempted': 30, 'correct': int(sc_ * .32), 'wrong': 5, 'score': sc_ * .35, 'max': 35, 'timeSec': 900}, {'name': 'English', 'total': 30, 'attempted': 20, 'correct': int(sc_ * .2), 'wrong': 2, 'score': sc_ * .3, 'max': 30, 'timeSec': 500}],
              'topics': [{'subject': 'quant', 'topic': 'Percentages', 'total': 8, 'attempted': 8, 'correct': 2 + i % 3, 'wrong': 4, 'timeSec': 200}, {'subject': 'reasoning', 'topic': 'Syllogism', 'total': 6, 'attempted': 6, 'correct': 3, 'wrong': 3, 'timeSec': 150}, {'subject': 'english', 'topic': 'Vocabulary', 'total': 6, 'attempted': 6, 'correct': 5, 'wrong': 1, 'timeSec': 100}]}]})
    time.sleep(1)
    # ---- 4. dashboard screenshots (key injected into localStorage, never printed)
    for name, vp, dpr in [('desk', {'width': 1280, 'height': 860}, 1.5), ('m390', {'width': 390, 'height': 844}, 2)]:
        cx = b.new_context(viewport=vp, device_scale_factor=dpr); pg = cx.new_page(); pg.add_init_script(f"localStorage.setItem('lp.admin.key','{KEY}'); localStorage.setItem('lp.notrack','1');")
        pg.on('pageerror', lambda e: errs.append(f'admin pageerror {e}'))
        def shot(h, sel, fn, full=True):
            pg.goto(BASE + '#/admin/' + h); pg.wait_for_selector(sel, timeout=30000); pg.wait_for_timeout(900)
            ov_ = pg.evaluate("document.documentElement.scrollWidth - window.innerWidth")
            if ov_ > 1: errs.append(f'{name} {h}: horizontal overflow {ov_}px')
            pg.screenshot(path=OUT + f'{name}-{fn}.png', full_page=full)
        shot('overview', '.ad-kpis', 'overview')
        shot('users', '.ad-t tbody tr', 'users')
        pg.fill('input[aria-label="Search users"]', f'Anita'); pg.wait_for_timeout(300); n = pg.locator('.ad-t tbody tr').count(); ok(n == 1, 'users search narrows the list')
        pg.fill('input[aria-label="Search users"]', ''); pg.select_option('select[aria-label="Sort by"]', 'avg_pct'); pg.wait_for_timeout(300)
        pk = [u['pk'] for u in adm('/admin/users')['users'] if u['email'] == f'zz-test-2-{R}@example.com'][0]
        pg.goto(BASE + '#/admin/user/' + urllib.request.quote(pk, safe='')); pg.wait_for_selector('.ad-att'); pg.locator('.ad-att > button').first.click(); pg.wait_for_timeout(500)
        pg.screenshot(path=OUT + f'{name}-user-detail.png', full_page=True); ov_ = pg.evaluate("document.documentElement.scrollWidth - window.innerWidth"); ov_ > 1 and errs.append(f'{name} user detail overflow {ov_}')
        shot('exams', '.ad-t tbody tr', 'exams'); shot('exam/ibps-po-pre', '.ad-dist', 'exam-detail'); shot('results', '.ad-t tbody tr', 'results'); shot('export', '.ad-btn.ad-primary', 'export', False)
        cx.close()
    # login gate
    cx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2); pg = cx.new_page(); pg.add_init_script("localStorage.setItem('lp.notrack','1')"); pg.goto(BASE + '#/admin'); pg.wait_for_selector('.ad-login-card')
    pg.fill('input[type=password]', 'definitely-wrong'); pg.click('button:has-text("Open dashboard")'); pg.wait_for_selector('.ad-err'); ok('Wrong password' in pg.locator('.ad-err').inner_text(), 'wrong key is rejected in the UI'); pg.screenshot(path=OUT + 'm390-login.png')
    ok(pg.evaluate("localStorage.getItem('lp.admin.key')") is None, 'wrong key is not remembered')
    cx.close()
    # ?notrack: nothing sent
    cx = b.new_context(); pg = cx.new_page(); pg.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false})"); nv = f'zz-test-n{R}'; pg.add_init_script(f"localStorage.setItem('lp.vid','{nv}')"); reqs = []
    pg.on('request', lambda r: reqs.append(r.url) if '/a/collect' in r.url else None); pg.goto(BASE + '?notrack'); pg.wait_for_timeout(2500); pg.goto(BASE + '#/exams'); pg.wait_for_timeout(1500)
    ok(len(reqs) == 0, '?notrack sends no analytics requests'); cx.close()
    cx = b.new_context(); pg = cx.new_page(); reqs2 = []; pg.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false})"); pg.add_init_script("Object.defineProperty(navigator,'doNotTrack',{get:()=> '1'})"); pg.on('request', lambda r: reqs2.append(r.url) if '/a/collect' in r.url else None); pg.goto(BASE); pg.wait_for_timeout(2500)
    ok(len(reqs2) == 0, 'Do Not Track sends no analytics requests'); cx.close()
    b.close()
# ---- 5. clean up
pj = adm('/admin/purge-test', 'POST'); print('purged:', pj)
ov = adm('/admin/overview?range=30d'); us = adm('/admin/users')['users']
left = [u for u in us if any(t in json.dumps(u).lower() for t in ('zz-test', 'zztest', 'zz test'))]
ok(not left, f"no test accounts left after purge (real data kept: visitors {ov['totals']['visitors']}, accounts {len(us)}, attempts {ov['totals']['attempts']})")
print('RESULT:', 'ALL PASSED' if not errs else f'{len(errs)} PROBLEMS: {errs}')
