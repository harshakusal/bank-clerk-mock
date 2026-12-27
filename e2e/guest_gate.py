"""Guest free-mock checks in a fresh browser (empty storage). Usage: python3 e2e/guest_gate.py [base_url] [outdir]
A guest can take one full mock of any catalog exam without sign-up; it counts as used on submit; later mocks ask for a free account.
Mini mocks, practice, custom tests, quizzes, challenges and AI stay locked. Never signs up (no account is created)."""
import sys, os
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/workspace/prepnova-guest-shots/'
os.makedirs(OUT, exist_ok=True)
probs = []; errs = []
def ok(c, m):
    print(('ok   ' if c else 'FAIL ') + m, flush=True)
    if not c: probs.append(m)
def modal(pg, t=4000):
    try: pg.wait_for_selector('.gate-modal', state='visible', timeout=t); return True
    except Exception: return False
def close(pg):
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    if pg.locator('.gate-modal').count(): pg.locator('.modal-bg').first.click(position={'x': 5, 'y': 5}); pg.wait_for_timeout(200)
def begin(pg, timeout=90000):
    pg.wait_for_selector('.inst, .cbt, .gate-modal', timeout=timeout)
    if pg.locator('.inst').count():
        pg.click('.inst-foot button:has-text("Next")'); pg.check('.inst-agree input'); pg.click('button:has-text("I am ready to begin")')
    pg.wait_for_selector('.cbt', timeout=20000)
def submit(pg):
    if pg.locator('button.act-submit:visible').count():
        pg.locator('button.act-submit:visible').first.click()
    else:
        if pg.locator('.pal-btn:visible').count() and pg.locator('.cbt-side.open').count() == 0:
            pg.locator('.pal-btn:visible').first.click(); pg.wait_for_timeout(300)
        pg.locator('.submit-btn:visible').first.click()
    pg.wait_for_selector('.modal')
    pg.locator('.modal button:has-text("Yes, submit")').first.click()
    pg.wait_for_selector('text=Section-wise', timeout=30000)
def fm(pg):
    try: return pg.evaluate("JSON.parse(localStorage.getItem('lp.guest.freeMock') || 'null')")
    except Exception: return None

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for (w, h, tag) in [(1280, 860, 'desk'), (390, 844, 'mob')]:
        c = b.new_context(viewport={'width': w, 'height': h}); c.add_init_script("localStorage.setItem('lp.notrack','1')"); pg = c.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        # landing: hero "Start a mock" goes to the catalog as a guest
        pg.goto(BASE + '#/'); pg.wait_for_selector('.lp-hero', timeout=30000)
        pg.screenshot(path=OUT + f'landing-{tag}.png')
        hero = pg.locator('.lp-hero .lp-hero-links a:has-text("Start a mock")')
        ok(hero.count() >= 1, f'{tag}: hero has "Start a mock" button')
        ok(hero.locator('svg.lucide-lock').count() == 0, f'{tag}: hero "Start a mock" has no lock')
        hero.first.click(); pg.wait_for_selector('.exam-card', timeout=30000)
        ok('#/exams' in pg.url, f'{tag}: hero "Start a mock" opens the catalog ({pg.url})')
        ok(not modal(pg, 1200), f'{tag}: hero "Start a mock" does not open the sign-up modal')
        ok(pg.evaluate("localStorage.getItem('lp.guest')") == '1', f'{tag}: hero CTA enters guest browsing')
        # fresh signed-out visitor opening the catalog / exam page directly enters as guest
        c2 = b.new_context(viewport={'width': w, 'height': h}); pg2 = c2.new_page()
        pg2.goto(BASE + '#/exam/ssc-cgl-t1'); pg2.wait_for_selector('button:has-text("Full mock")', timeout=30000)
        ok('#/login' not in pg2.url and pg2.locator('button:has-text("Full mock")').count() >= 1, f'{tag}: signed-out #/exam/... opens as guest')
        pg2.goto(BASE + '#/exams'); pg2.wait_for_selector('.exam-card', timeout=30000)
        ok('#/login' not in pg2.url, f'{tag}: signed-out #/exams opens as guest')
        c2.close()
        # guest banner
        ok(pg.locator('.guest-bar').count() == 1, f'{tag}: guest banner on catalog')
        bt = pg.locator('.guest-bar').inner_text()
        ok('free' in bt.lower(), f'{tag}: banner mentions the free mock ({bt.strip()[:90]!r})')
        pg.locator('.guest-bar .gb-btn').click(); ok(modal(pg), f'{tag}: banner "Sign Up Free" opens modal')
        ok(pg.locator('.gate-modal .tabs button:has-text("Sign up")').count() == 1 and pg.locator('.gate-modal .tabs button:has-text("Log in")').count() == 1, f'{tag}: modal has Sign up / Log in tabs')
        close(pg)
        pg.screenshot(path=OUT + f'catalog-{tag}.png')
        # exam page
        pg.goto(BASE + '#/exam/up-police-constable'); pg.wait_for_selector('button:has-text("Full mock")', timeout=30000)
        ok(pg.locator('.guest-bar').count() == 1, f'{tag}: guest banner on exam page')
        ok(pg.locator('button:has-text("Full mock") .lock-badge').count() == 0, f'{tag}: Full mock has no lock before the free mock is used')
        locks = pg.locator('button:has-text("Practice mode") .lock-badge, button:has-text("Mini mock") .lock-badge').count()
        ok(locks >= 2, f'{tag}: lock badges on Mini mock / Practice ({locks})')
        ok(pg.locator('.guest-hint').count() == 1, f'{tag}: guest hint on exam page')
        pg.screenshot(path=OUT + f'exam-{tag}.png')
        for label in ['Mini mock', 'Practice mode']:
            pg.locator(f'button:has-text("{label}")').first.click()
            ok(modal(pg, 2500), f'{tag}: "{label}" opens modal immediately (no paper generation wait)')
            ok(pg.locator('.inst, .cbt').count() == 0, f'{tag}: "{label}" did not start the test')
            close(pg)
        pg.locator('button:has-text("Customise this exam")').first.click(); pg.wait_for_timeout(1200)
        pg.locator('button:visible:has-text("Start test")').first.click()
        ok(modal(pg, 3000), f'{tag}: custom test ("Customise this exam" → Start test) asks for sign-up')
        ok(pg.locator('.inst, .cbt').count() == 0, f'{tag}: custom test did not start')
        close(pg)
        pg.goto(BASE + '#/exam/up-police-constable'); pg.wait_for_selector('button:has-text("Full mock")', timeout=30000)
        # nav
        nav_locks = pg.locator('.side .nav-lock, .bottom-nav .bn-lock').count()
        ok(nav_locks >= 2, f'{tag}: lock badges in navigation ({nav_locks})')
        for route, name in [('flashcards', 'Flashcards'), ('doubt', 'Doubt solver'), ('analytics', 'Analytics')]:
            pg.goto(BASE + '#/' + route); pg.wait_for_timeout(900)
            ok(pg.locator('.gate-page').count() == 1 and pg.locator('.gate-page svg.lucide-lock').count() >= 1, f'{tag}: {name} shows locked sign-up card for guests')
        pg.goto(BASE + '#/home'); pg.wait_for_timeout(900)
        ok(pg.locator('.lock-badge').count() >= 3, f'{tag}: dashboard gated buttons show locks')
        pg.locator('button:has-text("Quick 10")').first.click(); ok(modal(pg, 2500), f'{tag}: dashboard Quick 10 opens modal'); close(pg)
        pg.screenshot(path=OUT + f'dashboard-{tag}.png')
        # the one free full mock
        pg.goto(BASE + '#/exam/up-police-constable'); pg.wait_for_selector('button:has-text("Full mock")', timeout=30000)
        pg.locator('button:has-text("Full mock")').first.click()
        try: begin(pg); started = True
        except Exception: started = False
        ok(started and pg.locator('.gate-modal').count() == 0, f'{tag}: guest starts a full mock without sign-up')
        s = fm(pg); ok(bool(s) and not s.get('used'), f'{tag}: free mock recorded as started, not used ({s})')
        pg.screenshot(path=OUT + f'free-mock-{tag}.png')
        if started:
            for i in range(4):
                pg.locator('.opt').nth(i % 4).click(); pg.locator('button.act-save').first.click(); pg.wait_for_timeout(300)
                if pg.locator('.modal:visible').count(): pg.locator('.modal button:has-text("No, go back")').first.click()
            submit(pg)
        ok('#/report/' in pg.url, f'{tag}: guest sees the result ({pg.url})')
        s = fm(pg); ok(bool(s) and s.get('used') is True, f'{tag}: free mock counts as used on submit ({s})')
        ok(pg.locator('[data-guest-save]').count() == 1 and 'Sign up free to save this result and keep practising' in pg.locator('[data-guest-save]').inner_text(), f'{tag}: result offers "Sign up free to save this result and keep practising"')
        pg.screenshot(path=OUT + f'result-{tag}.png')
        rid = pg.url
        pg.reload(); pg.wait_for_selector('text=Section-wise', timeout=30000)
        ok('#/login' not in pg.url and pg.locator('[data-guest-save]').count() == 1, f'{tag}: guest report reopens as guest after reload')
        # second mock asks for sign-up
        pg.goto(BASE + '#/exam/ssc-cgl-t1'); pg.wait_for_selector('button:has-text("Full mock")', timeout=30000)
        ok(pg.locator('button:has-text("Full mock") .lock-badge').count() >= 1, f'{tag}: Full mock shows a lock after the free mock is used')
        pg.locator('button:has-text("Full mock")').first.click()
        ok(modal(pg, 3000), f'{tag}: second full mock asks for sign-up')
        ok(pg.locator('.inst, .cbt').count() == 0, f'{tag}: second full mock did not start')
        if pg.locator('.gate-modal').count():
            mt = pg.locator('.gate-modal').inner_text(); ok('used your one free mock' in mt, f'{tag}: modal explains the free mock is used')
        pg.screenshot(path=OUT + f'second-mock-{tag}.png')
        close(pg)
        bt = pg.locator('.guest-bar').inner_text() if pg.locator('.guest-bar').count() else ''
        ok('used' in bt.lower(), f'{tag}: banner says the free mock is used ({bt.strip()[:90]!r})')
        c.close()
    b.close()
print('page errors:', errs[:6]); ok(not errs, 'no page errors')
print('PROBLEMS:' if probs else 'ALL OK', probs); sys.exit(1 if probs else 0)
