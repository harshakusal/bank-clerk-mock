"""Guest gate check. Usage: python3 e2e/gate.py [base]"""
import sys, os, random, string, json
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
tag = ''.join(random.choices(string.ascii_lowercase, k=8)); probs = []
def ok(c, m):
    print(('ok   ' if c else 'FAIL ') + m, flush=True)
    if not c: probs.append(m)
INIT = "localStorage.setItem('lp.guest','1'); localStorage.setItem('lp.welcome.v1','1'); localStorage.setItem('lp.notrack','1'); if(!localStorage.getItem('lp.cid'))localStorage.setItem('lp.cid','e2eguest%s')" % tag
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome'); errs = []
    c = b.new_context(viewport={'width': 390, 'height': 844}); c.add_init_script(INIT)
    CORS = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*'}
    def stub_signup(route):
        if route.request.method == 'OPTIONS': return route.fulfill(status=204, headers=CORS)
        route.fulfill(status=200, headers=CORS, content_type='application/json', body=json.dumps({'token': 'e2e-stub-token', 'user': {'id': 'e2e-stub', 'email': f'gate+{tag}@prepnova.test', 'name': 'Gate Test', 'target_exam': None, 'language': 'en', 'created_at': '2026-01-01T00:00:00Z'}, 'migrated': {'attempts': 0, 'flashcards': 0}}))
    c.route('**/api/auth/signup', stub_signup)
    def no_real_token(route):  # the stub token is not a real session: never send it to the production backend
        if '/api/ai/' in route.request.url:  # AI needs a real account; answer locally so a 401 does not clear the stub session
            if route.request.method == 'OPTIONS': return route.fulfill(status=204, headers=CORS)
            return route.fulfill(status=403, headers=CORS, content_type='application/json', body=json.dumps({'error': 'AI skipped in e2e (stubbed sign-up)'}))
        h = dict(route.request.headers); h.pop('authorization', None); route.continue_(headers=h)
    c.route(lambda u: 'prepnova-core-production' in u and '/api/auth/signup' not in u, no_real_token)
    pg = c.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and '401' not in m.text and '403' not in m.text and errs.append(m.text))
    pg.goto(BASE + '#/home'); pg.wait_for_timeout(2500); ok(pg.locator('.gate-modal').count() == 0, 'guest home preview loads without gate')
    pg.goto(BASE + '#/exams'); pg.wait_for_timeout(2000); ok(pg.locator('text=Exam catalog').count() > 0 and pg.locator('text=SSC').count() > 0, 'guest can browse exam catalog')
    pg.goto(BASE + '#/exam/ssc-cgl-t1'); pg.wait_for_selector('button:has-text("Mini mock")', timeout=30000); pg.click('button:has-text("Mini mock")'); pg.wait_for_timeout(1500)
    if pg.locator('.inst').count():
        pg.click('.inst-foot button:has-text("Next")'); pg.check('.inst-agree input'); pg.click('button:has-text("I am ready to begin")'); pg.wait_for_timeout(1500)
    ok(pg.locator('.gate-modal').count() == 1 and pg.locator('.cbt').count() == 0, 'guest starting a mini mock gets the Create Free Account / Log In gate')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    # one free full mock without sign-up; it counts as used on submit; the next full mock asks for an account
    pg.click('button:has-text("Full mock")'); pg.wait_for_selector('.inst, .cbt', timeout=90000)
    ok(pg.locator('.gate-modal').count() == 0, 'guest can start one full mock without sign-up')
    if pg.locator('.inst').count():
        pg.click('.inst-foot button:has-text("Next")'); pg.check('.inst-agree input'); pg.click('button:has-text("I am ready to begin")')
    pg.wait_for_selector('.cbt', timeout=20000)
    for i in range(3):
        pg.locator('.opt').nth(i % 4).click(); pg.locator('button.act-save').first.click(); pg.wait_for_timeout(300)
        if pg.locator('.modal:visible').count(): pg.locator('.modal button:has-text("No, go back")').first.click()
    if pg.locator('button.act-submit:visible').count(): pg.locator('button.act-submit:visible').first.click()
    else:
        pg.locator('.pal-btn:visible').first.click(); pg.wait_for_timeout(300); pg.locator('.submit-btn:visible').first.click()
    pg.wait_for_selector('.modal'); pg.locator('.modal button:has-text("Yes, submit")').first.click(); pg.wait_for_selector('text=Section-wise', timeout=30000)
    ok(pg.evaluate("JSON.parse(localStorage.getItem('lp.guest.freeMock') || '{}').used") is True, 'free full mock counts as used on submit')
    ok(pg.locator('[data-guest-save]').count() == 1, 'guest result offers sign-up to save the result')
    pg.goto(BASE + '#/exam/ssc-cgl-t1'); pg.wait_for_selector('button:has-text("Full mock")', timeout=30000); pg.click('button:has-text("Full mock")'); pg.wait_for_timeout(1500)
    ok(pg.locator('.gate-modal').count() == 1 and pg.locator('.inst, .cbt').count() == 0, 'after the free mock, a second full mock asks for a free account')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    for r, name in [('flashcards', 'Daily flashcards'), ('doubt', 'Doubt solver'), ('analytics', 'Analytics')]:
        pg.goto(BASE + '#/' + r); pg.wait_for_timeout(1800); ok(pg.locator('.gate-page').count() == 1, f'guest {name} page shows the account gate')
    pg.goto(BASE + '#/flashcards'); pg.wait_for_timeout(1200)
    ok(pg.evaluate('document.documentElement.scrollWidth') <= 390, 'gate page no overflow at 390'); os.makedirs('/workspace/exam-platform-shots-v2/cloud', exist_ok=True); pg.screenshot(path='/workspace/exam-platform-shots-v2/cloud/gate-390.png', full_page=True)
    # sign up inside the gate
    pg.locator('.gate-page button:has-text("Create Free Account")').first.click()
    pg.fill('.gate-page input[name=name]', 'Gate Test'); pg.fill('.gate-page input[name=email]', f'gate+{tag}@prepnova.test'); pg.fill('.gate-page input[name=password]', 'gate-pass-123')
    pg.click('.gate-page form button:has-text("Create free account")'); pg.wait_for_timeout(5000)
    pg.goto(BASE + '#/flashcards'); pg.wait_for_selector('text=Generate AI flashcards', timeout=15000); ok(pg.locator('.gate-page').count() == 0, 'after signup: flashcards unlocked')
    pg.goto(BASE + '#/doubt'); pg.wait_for_timeout(1500); ok(pg.locator('button:has-text("Solve my doubt")').count() == 1, 'after signup: doubt solver unlocked')
    pg.goto(BASE + '#/analytics'); pg.wait_for_timeout(1500); ok(pg.locator('.gate-page').count() == 0, 'after signup: analytics unlocked')
    pg.goto(BASE + '#/exam/ssc-cgl-t1'); pg.wait_for_selector('button:has-text("Mini mock")', timeout=30000); pg.click('button:has-text("Mini mock")')
    pg.wait_for_selector('.inst', timeout=90000); pg.click('.inst-foot button:has-text("Next")'); pg.check('.inst-agree input'); pg.click('button:has-text("I am ready to begin")'); pg.wait_for_selector('.cbt', timeout=20000)
    ok(pg.locator('.cbt').count() >= 1 and pg.locator('.gate-modal').count() == 0, 'after signup: mock test starts')
    for i in range(6):
        pg.locator('.opt').nth(i % 4 if i % 2 else (i + 1) % 4).click(); pg.click('button.act-save'); pg.wait_for_timeout(400)
        if pg.locator('.modal').count(): pg.click('.modal button:has-text("No, go back")')
    pg.click('.pal-btn'); pg.wait_for_timeout(300); pg.click('.cbt-side.open .submit-btn'); pg.wait_for_selector('.modal'); pg.click('.modal button:has-text("Yes, submit")')
    pg.wait_for_selector('text=Section-wise', timeout=30000); pg.wait_for_selector('.live-rank', timeout=20000)
    ok(pg.locator('.coach-card').count() == 1, 'after signup: result shows Live Rank + Mistake Coach')
    # AI Tutor and the doubt solver need a real cloud account token, which only a real sign-up on the production
    # backend would give; the sign-up above is stubbed, so check that both AI panels open instead of calling the AI.
    pg.click('.tabs >> text=Solutions'); pg.wait_for_timeout(800); pg.locator('button:has-text("AI Tutor")').first.click(); pg.wait_for_timeout(1500)
    ok(pg.locator('[class*=tutor]').count() >= 1, 'after signup: AI Tutor panel opens on Solutions')
    pg.goto(BASE + '#/doubt'); pg.wait_for_selector('textarea'); ok(pg.locator('.gate-page').count() == 0, 'after signup: doubt solver page opens')
    print('skip: AI Tutor answer and doubt solver answer checks need a real account (not created on production)')
    ok(not errs, 'no console/page errors: ' + '; '.join(errs[:3]))
    b.close()
print('GATE E2E ' + ('FAILED: ' + ', '.join(probs) if probs else 'PASSED'))
