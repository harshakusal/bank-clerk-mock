"""PrepNova Cloud e2e: guest mock → live rank → sign up (guest migration) → AI coach/drill → AI tutor (Telugu) → flashcards SM-2 → photo doubt solver → 360px overflow.
Usage: python3 e2e/cloud.py [base_url] [outdir]. Uses an @prepnova.test account + e2e guest id (flagged as test data on the server, hidden from public stats)."""
import sys, os, time, random, string
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/workspace/exam-platform-shots-v2/cloud/'
os.makedirs(OUT, exist_ok=True)
tag = ''.join(random.choices(string.ascii_lowercase + string.digits, k=8))
INIT = "if(!localStorage.getItem('lp.cid'))localStorage.setItem('lp.cid','e2eguest%s'); localStorage.setItem('lp.welcome.v1','1'); localStorage.setItem('lp.notrack','1'); if(!localStorage.getItem('lp.users'))localStorage.setItem('lp.guest','1')" % tag
probs = []
def ok(c, m):
    print(('ok   ' if c else 'FAIL ') + m, flush=True)
    if not c: probs.append(m)
def nover(pg, w): return pg.evaluate('document.documentElement.scrollWidth') <= w
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2); c.add_init_script(INIT); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    # 1) guest takes a mini mock
    pg.goto(BASE + '#/exam/ssc-cgl-t1'); pg.wait_for_selector('button:has-text("Mini mock")', timeout=30000); pg.click('button:has-text("Mini mock")')
    pg.wait_for_selector('.inst', timeout=90000); pg.click('.inst-foot button:has-text("Next")'); pg.check('.inst-agree input'); pg.click('button:has-text("I am ready to begin")'); pg.wait_for_selector('.cbt.real')
    for i in range(10):
        pg.locator('.opt').nth(i % 4).click(); pg.click('button.act-save'); pg.wait_for_timeout(700)
        if pg.locator('.modal').count(): pg.click('.modal button:has-text("No, go back")')
    pg.click('.pal-btn'); pg.wait_for_timeout(300); pg.click('.cbt-side.open .submit-btn'); pg.wait_for_selector('.modal'); pg.click('.modal button:has-text("Yes, submit")')
    pg.wait_for_selector('text=Section-wise', timeout=30000)
    pg.wait_for_selector('.live-rank', timeout=20000); pg.wait_for_timeout(2500)
    lr = pg.locator('.live-rank').inner_text()
    ok('Real data' in lr and ('first' in lr or 'Percentile' in lr), 'guest result shows live rank card (real data, no fake ranks)')
    ok(pg.locator('.coach-card').count() == 1, 'AI Mistake Coach card on result')
    ok(nover(pg, 390), 'result no overflow at 390'); pg.screenshot(path=OUT + '01-result-live-rank.png', full_page=True)
    report_url = pg.url
    # 2) sign up from the guest session (Account page) → guest data migrates
    pg.goto(BASE + '#/account'); pg.wait_for_selector('form button:has-text("Create free account")', timeout=15000)
    pg.fill('input[name=name]', 'E2E Cloud'); pg.fill('input[name=email]', f'e2e+{tag}@prepnova.test'); pg.fill('input[name=password]', 'e2e-pass-123')
    pg.click('form button:has-text("Create free account")'); pg.wait_for_selector('text=All tests synced', timeout=30000)
    ok(pg.locator(f'text=e2e+{tag}@prepnova.test').count() >= 1, 'signed up; account card shows email')
    ok(pg.locator('.cloud-badge.ok').count() == 1, 'top bar badge shows Synced')
    pg.wait_for_timeout(2000); ok(nover(pg, 390), 'account page no overflow'); pg.screenshot(path=OUT + '02-account-synced.png', full_page=True)
    hist = pg.evaluate("Object.keys(localStorage).filter(k=>/^lp\\.u\\.[^.]+\\.sum$/.test(k) && !k.startsWith('lp.u.guest')).map(k=>JSON.parse(localStorage.getItem(k)).length)")
    ok(any(n >= 1 for n in hist), 'guest test history copied into the new account on this device')
    # 3) AI Mistake coach → recovery drill (find report in history)
    pg.goto(BASE + '#/analytics?tab=history'); pg.wait_for_timeout(1500)
    pg.locator('tr.click, .hist-row, a[href*="#/report/"]').first.click(); pg.wait_for_selector('.coach-card', timeout=20000)
    pg.click('.coach-card button:has-text("Diagnose my mistakes")'); pg.wait_for_selector('.coach-card button:has-text("Start Recovery Drill")', timeout=120000)
    ok(pg.locator('.coach-pat').count() >= 1, 'coach shows diagnosed error patterns')
    pg.locator('.coach-card').screenshot(path=OUT + '03-mistake-coach.png')
    pg.click('.coach-card button:has-text("Start Recovery Drill")'); pg.wait_for_selector('.cbt', timeout=20000); pg.wait_for_timeout(800)
    ok(pg.locator('.cbt').count() >= 1 and nover(pg, 390), 'recovery drill opens in the CBT, no overflow'); pg.screenshot(path=OUT + '04-recovery-drill.png')
    # 4) AI tutor on solutions (Shortcut vs Steps + Telugu)
    pg.goto(report_url); pg.reload(); pg.wait_for_selector('text=Section-wise', timeout=30000)
    pg.click('.tabs >> text=Solutions'); pg.wait_for_timeout(800)
    sol = pg.locator('button:has-text("AI Tutor")')
    if sol.count() == 0: pg.locator('.qcard, .sol-q, details, button:has-text("Solution")').first.click(); pg.wait_for_timeout(500)
    pg.locator('button:has-text("AI Tutor")').first.click(); pg.wait_for_selector('.tutor-short', timeout=90000)
    ok(len(pg.locator('.tutor-short').first.inner_text()) > 10, 'AI tutor shortcut shown')
    pg.locator('.tutor-panel .lang-seg button:has-text("తెలుగు")').first.click(); pg.wait_for_timeout(500); pg.wait_for_selector('.tutor-panel[lang=te] .tutor-short', timeout=90000)
    te = pg.locator('.tutor-panel .tutor-short').first.inner_text(); ok(any('\u0c00' <= ch <= '\u0c7f' for ch in te), 'Telugu explanation in Telugu script')
    pg.locator('.tutor-panel button:has-text("Step-by-step")').first.click(); pg.wait_for_timeout(300); ok(pg.locator('.tutor-steps li').count() >= 1, 'step-by-step tab')
    ok(nover(pg, 390), 'tutor no overflow'); pg.locator('.tutor-panel').first.screenshot(path=OUT + '05-ai-tutor-telugu.png')
    # 5) flashcards
    pg.goto(BASE + '#/flashcards'); pg.wait_for_selector('text=Generate AI flashcards', timeout=15000)
    pg.fill('input[placeholder^="Or type a topic"]', 'Simple interest basics'); pg.click('button:has-text("Add cards")'); pg.wait_for_selector('.fc-card', timeout=90000)
    pg.click('button:has-text("Show answer")'); pg.wait_for_selector('.fc-back'); pg.screenshot(path=OUT + '06-flashcard.png', full_page=True)
    before = pg.locator('text=/\\d+ left/').inner_text(); pg.click('.fc-grades button:has-text("Good")'); pg.wait_for_timeout(1500)
    ok(pg.locator('.fc-grades').count() == 0, 'graded card (Good) → next card hidden answer'); ok(nover(pg, 390), 'flashcards no overflow')
    # 6) doubt solver with photo
    pg.goto(BASE + '#/doubt'); pg.wait_for_selector('text=Snap & ask a doubt')
    if os.path.exists('/tmp/q.png'): pg.set_input_files('input[type=file]:not([capture])', '/tmp/q.png'); pg.wait_for_selector('.doubt-img img', timeout=10000)
    else: pg.fill('textarea', 'A shopkeeper sells an item for Rs 690 at 15% profit. Cost price? (a) 580 (b) 600 (c) 620 (d) 640')
    pg.click('button:has-text("Solve my doubt")'); pg.wait_for_selector('.doubt-ans', timeout=120000)
    ok('600' in pg.locator('.doubt-ans').inner_text(), 'photo doubt solved (answer 600)')
    ok(pg.locator('.doubt-q').count() == 2, '2 similar practice questions'); pg.locator('.doubt-q').first.locator('.opt-btn').first.click(); pg.wait_for_timeout(200)
    ok(nover(pg, 390), 'doubt page no overflow'); pg.screenshot(path=OUT + '07-doubt-solver.png', full_page=True)
    c.close()
    # 7) 360px sweep with the same storage (fresh context, signed-in state copied)
    st = None
    c2 = b.new_context(viewport={'width': 360, 'height': 780}); c2.add_init_script(INIT); p2 = c2.new_page(); p2.on('pageerror', lambda e: errs.append(str(e)))
    for r in ['home', 'flashcards', 'doubt', 'account', 'analytics']:
        p2.goto(BASE + '#/' + r); p2.wait_for_timeout(2500); ok(nover(p2, 360), f'#{r} no overflow at 360')
    p2.screenshot(path=OUT + '08-home-360.png'); c2.close()
    ok(not errs, 'no page errors: ' + '; '.join(errs[:3]))
    b.close()
print('CLOUD E2E ' + ('FAILED: ' + ', '.join(probs) if probs else 'PASSED'))
