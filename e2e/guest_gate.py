"""Guest-mode gate checks in a fresh browser (empty storage). Usage: python3 e2e/guest_gate.py [base_url] [outdir]"""
import sys, os
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/workspace/prepnova-guest-shots/'
os.makedirs(OUT, exist_ok=True)
probs = []; errs = []
def ok(c, m):
    print(('ok   ' if c else 'FAIL ') + m)
    if not c: probs.append(m)
def modal(pg, t=4000):
    try: pg.wait_for_selector('.gate-modal', state='visible', timeout=t); return True
    except Exception: return False
def close(pg):
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    if pg.locator('.gate-modal').count(): pg.locator('.modal-bg').first.click(position={'x': 5, 'y': 5}); pg.wait_for_timeout(200)
with sync_playwright() as p:
    b = p.chromium.launch()
    for (w, h, tag) in [(1280, 860, 'desk'), (390, 844, 'mob')]:
        c = b.new_context(viewport={'width': w, 'height': h}); c.add_init_script("localStorage.setItem('lp.notrack','1')"); pg = c.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)))
        # landing: browse freely
        pg.goto(BASE + '#/'); pg.wait_for_selector('.lp-hero', timeout=30000)
        ok(pg.locator('.lp-hero .lp-ctas svg.lucide-lock').count() >= 1, f'{tag}: hero "Start a Real Exam Mock" shows a lock')
        pg.screenshot(path=OUT + f'landing-{tag}.png')
        pg.locator('.lp-hero .lp-ctas a:has-text("Start a Real Exam Mock")').click()
        ok(modal(pg, 8000), f'{tag}: hero CTA opens the sign-up modal immediately')
        ok(pg.locator('.gate-modal .tabs button:has-text("Sign up")').count() == 1 and pg.locator('.gate-modal .tabs button:has-text("Log in")').count() == 1, f'{tag}: modal has Sign up / Log in tabs')
        pg.screenshot(path=OUT + f'modal-hero-{tag}.png')
        ok(pg.evaluate("localStorage.getItem('lp.guest')") == '1', f'{tag}: hero CTA enters guest browsing')
        close(pg)
        # guest banner
        pg.goto(BASE + '#/exams'); pg.wait_for_selector('.exam-card', timeout=30000)
        ok(pg.locator('.guest-bar').count() == 1, f'{tag}: guest banner on catalog')
        pg.locator('.guest-bar .gb-btn').click(); ok(modal(pg), f'{tag}: banner "Sign Up Free" opens modal'); close(pg)
        pg.screenshot(path=OUT + f'catalog-{tag}.png')
        # exam page
        pg.goto(BASE + '#/exam/up-police-constable'); pg.wait_for_selector('button:has-text("Full mock")', timeout=30000)
        ok(pg.locator('.guest-bar').count() == 1, f'{tag}: guest banner on exam page')
        locks = pg.locator('button:has-text("Full mock") .lock-badge, button:has-text("Practice mode") .lock-badge, button:has-text("Mini mock") .lock-badge').count()
        ok(locks >= 3, f'{tag}: lock badges on Full mock / Mini mock / Practice ({locks})')
        ok(pg.locator('.guest-hint').count() == 1, f'{tag}: "sign up free to unlock" hint on exam page')
        pg.screenshot(path=OUT + f'exam-{tag}.png')
        for label in ['Full mock', 'Mini mock', 'Practice mode']:
            pg.locator(f'button:has-text("{label}")').first.click()
            ok(modal(pg, 2500), f'{tag}: "{label}" opens modal immediately (no paper generation wait)')
            ok(pg.locator('.inst, .cbt').count() == 0, f'{tag}: "{label}" did not start the test')
            close(pg)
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
        # landing preview "Try" buttons
        pg.evaluate("localStorage.clear()"); pg.goto(BASE + '#/'); pg.reload(); pg.wait_for_selector('.lp-switch', timeout=30000)
        ok(pg.locator('.lp-switch-foot .lp-btn svg.lucide-lock').count() == 1, f'{tag}: preview "Try ... mock" shows a lock')
        c.close()
    b.close()
print('page errors:', errs[:6]); ok(not errs, 'no page errors')
print('PROBLEMS:' if probs else 'ALL OK', probs); sys.exit(1 if probs else 0)
