"""Guest gate check. Usage: python3 e2e/gate.py [base]"""
import sys, random, string
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
tag = ''.join(random.choices(string.ascii_lowercase, k=8)); probs = []
def ok(c, m):
    print(('ok   ' if c else 'FAIL ') + m, flush=True)
    if not c: probs.append(m)
INIT = "localStorage.setItem('lp.guest','1'); localStorage.setItem('lp.welcome.v1','1'); localStorage.setItem('lp.notrack','1'); if(!localStorage.getItem('lp.cid'))localStorage.setItem('lp.cid','e2eguest%s')" % tag
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    c = b.new_context(viewport={'width': 390, 'height': 844}); c.add_init_script(INIT); pg = c.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and '401' not in m.text and errs.append(m.text))
    pg.goto(BASE + '#/home'); pg.wait_for_timeout(2500); ok(pg.locator('.gate-modal').count() == 0, 'guest home preview loads without gate')
    pg.goto(BASE + '#/exams'); pg.wait_for_timeout(2000); ok(pg.locator('text=Exam catalog').count() > 0 and pg.locator('text=SSC').count() > 0, 'guest can browse exam catalog')
    pg.goto(BASE + '#/exam/ssc-cgl-t1'); pg.wait_for_selector('button:has-text("Mini mock")', timeout=30000); pg.click('button:has-text("Mini mock")'); pg.wait_for_timeout(1500)
    if pg.locator('.inst').count():
        pg.click('.inst-foot button:has-text("Next")'); pg.check('.inst-agree input'); pg.click('button:has-text("I am ready to begin")'); pg.wait_for_timeout(1500)
    ok(pg.locator('.gate-modal').count() == 1 and pg.locator('.cbt').count() == 0, 'guest starting a mock gets the Create Free Account / Log In gate')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300)
    for r, name in [('flashcards', 'Daily flashcards'), ('doubt', 'Doubt solver'), ('analytics', 'Analytics')]:
        pg.goto(BASE + '#/' + r); pg.wait_for_timeout(1800); ok(pg.locator('.gate-page').count() == 1, f'guest {name} page shows the account gate')
    pg.goto(BASE + '#/flashcards'); pg.wait_for_timeout(1200)
    ok(pg.evaluate('document.documentElement.scrollWidth') <= 390, 'gate page no overflow at 390'); pg.screenshot(path='/workspace/exam-platform-shots-v2/cloud/gate-390.png', full_page=True)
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
    pg.click('.tabs >> text=Solutions'); pg.wait_for_timeout(800); pg.locator('button:has-text("AI Tutor")').first.click(); pg.wait_for_selector('.tutor-short', timeout=90000)
    ok(pg.locator('.tutor-short').count() >= 1, 'after signup: AI Tutor returns a real explanation')
    pg.goto(BASE + '#/doubt'); pg.wait_for_selector('textarea'); pg.fill('textarea', 'What is 25% of 480?'); pg.click('button:has-text("Solve my doubt")'); pg.wait_for_selector('.doubt-ans', timeout=120000)
    ok('120' in pg.locator('.doubt-ans').inner_text(), 'after signup: doubt solver answers 25% of 480 = 120')
    ok(not errs, 'no console/page errors: ' + '; '.join(errs[:3]))
    b.close()
print('GATE E2E ' + ('FAILED: ' + ', '.join(probs) if probs else 'PASSED'))
