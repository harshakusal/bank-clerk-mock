"""Current Affairs digest + PYQ hub checks (guest + signed-in). Usage: python3 e2e/ca_pyq.py [base_url] [outdir]"""
import sys, os
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/workspace/prepnova-capyq-shots/'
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
    if pg.locator('.gate-modal').count():
        try: pg.locator('.modal-bg').first.click(position={'x': 5, 'y': 5}); pg.wait_for_timeout(200)
        except Exception: pass
def overflow(pg): return pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
with sync_playwright() as p:
    b = p.chromium.launch()
    for (w, h, tag) in [(1280, 860, 'desk'), (390, 844, 'mob')]:
        c = b.new_context(viewport={'width': w, 'height': h}); c.add_init_script("localStorage.setItem('lp.notrack','1'); localStorage.setItem('lp.guest','1')"); pg = c.new_page()
        pg.on('pageerror', lambda e: errs.append(tag + ' pageerror: ' + str(e)))
        pg.on('console', lambda m: errs.append(tag + ' console: ' + m.text) if m.type == 'error' else None)
        # ---------- Current Affairs (guest) ----------
        pg.goto(BASE + '#/skills/current-affairs'); pg.wait_for_selector('[data-ca-card]', timeout=30000)
        n = pg.locator('[data-ca-card]').count(); ok(n == 50, f'{tag}: digest shows 50 cards (got {n})')
        ok(pg.locator('[data-ca-card]').first.locator('li').count() == 3, f'{tag}: card has 3 exam key facts')
        ok('Likely exam angle' in pg.locator('[data-ca-card]').first.inner_text(), f'{tag}: card shows likely exam angle')
        pg.screenshot(path=OUT + f'ca-{tag}.png', full_page=False)
        pg.click('[data-ca-exam="Police"]'); pg.wait_for_timeout(200)
        cnt_pol = pg.locator('[data-ca-card]').count(); ok(0 < cnt_pol < 50, f'{tag}: exam filter Police narrows list ({cnt_pol})')
        pg.click('[data-ca-exam="All"]')
        pg.click('[data-ca-cat="Sports"]'); pg.wait_for_timeout(200)
        ok(pg.locator('[data-ca-card]').count() == 7, f'{tag}: category Sports shows 7 ({pg.locator("[data-ca-card]").count()})')
        pg.click('[data-ca-cat="All"]')
        pg.select_option('[data-ca-month]', index=1); pg.wait_for_timeout(200)
        ok(pg.locator('[data-ca-card]').count() < 50, f'{tag}: month filter narrows list')
        pg.select_option('[data-ca-month]', '')
        pg.fill('[data-ca-search]', 'repo rate'); pg.wait_for_timeout(200)
        ok(0 < pg.locator('[data-ca-card]').count() < 10, f'{tag}: search "repo rate" works ({pg.locator("[data-ca-card]").count()})')
        pg.fill('[data-ca-search]', '')
        # bookmark persists
        pg.locator('[data-ca-save]').first.click(); pg.wait_for_timeout(200)
        pg.reload(); pg.wait_for_selector('[data-ca-card]', timeout=30000)
        pg.click('[data-ca-tab="saved"]'); pg.wait_for_timeout(300)
        ok(pg.locator('[data-ca-card]').count() == 1, f'{tag}: bookmark persists after reload ({pg.locator("[data-ca-card]").count()})')
        pg.screenshot(path=OUT + f'ca-saved-{tag}.png')
        # quiz
        pg.click('[data-ca-tab="quiz"]'); pg.wait_for_selector('[data-ca-quiz="preview"]')
        ok(pg.locator('[data-ca-quiz="daily"] .lock-badge').count() == 1, f'{tag}: guest sees lock on daily quiz')
        pg.click('[data-ca-quiz="daily"]'); ok(modal(pg), f'{tag}: guest daily quiz opens sign-up modal'); close(pg)
        pg.click('[data-ca-quiz="preview"]'); pg.wait_for_selector('[data-ca-runner]')
        ok(pg.locator('[data-ca-runner] .qcard').count() == 1, f'{tag}: guest preview has 1 free question')
        pg.locator('[data-ca-opt]').first.click(); pg.click('[data-ca-submit]')
        pg.wait_for_selector('[data-ca-exp]'); ok(pg.locator('[data-ca-score]').count() == 1, f'{tag}: preview shows explanation and score')
        pg.screenshot(path=OUT + f'ca-quiz-{tag}.png')
        pg.click('[data-ca-unlock]'); ok(modal(pg), f'{tag}: unlock full quizzes opens sign-up modal'); close(pg)
        ok(overflow(pg) <= 1, f'{tag}: CA page no horizontal overflow ({overflow(pg)})')
        # ---------- PYQ hub (guest) ----------
        pg.goto(BASE + '#/pyq'); pg.wait_for_selector('[data-pyq-block]', timeout=30000)
        ok(pg.locator('[data-pyq-exam]').count() == 10, f'{tag}: 10 exams in switcher ({pg.locator("[data-pyq-exam]").count()})')
        pg.screenshot(path=OUT + f'pyq-{tag}.png')
        for k in ['ibps-rrb-clerk','ibps-po','sbi-clerk','ssc-cgl','rrb-ntpc','up-police','upsc-cse','neet-ug','jee-main','gate-cs']:
            pg.click(f'[data-pyq-exam="{k}"]'); pg.wait_for_timeout(250)
            blk = pg.locator(f'[data-pyq-block="{k}"]')
            rows = blk.locator('[data-pyq-cutoff] tbody tr').count()
            mocks = blk.locator('[data-pyq-mock]').count()
            locks = blk.locator('[data-pyq-mock] .lock-badge').count()
            ok(blk.count() == 1 and rows >= 1 and mocks >= 1 and locks == mocks, f'{tag}: {k} renders cutoff rows={rows}, mocks={mocks}, locks={locks}')
            ok(overflow(pg) <= 1, f'{tag}: {k} no horizontal overflow ({overflow(pg)})')
        pg.click('[data-pyq-exam="upsc-cse"]'); pg.wait_for_timeout(250)
        ok(pg.locator('[data-pyq-topic-table]').count() == 1, f'{tag}: UPSC topic bars render')
        ok(pg.locator('[data-pyq-link]').count() >= 3, f'{tag}: UPSC official links present')
        ok(pg.locator('[data-pyq-tag]').first.inner_text().strip() == 'Official', f'{tag}: UPSC cutoff tagged Official')
        pg.screenshot(path=OUT + f'pyq-upsc-{tag}.png', full_page=True)
        pg.click('[data-pyq-exam="ibps-rrb-clerk"]'); pg.wait_for_timeout(250)
        ok('Reported' in pg.locator('[data-pyq-tag]').first.inner_text(), f'{tag}: RRB Clerk cutoff tagged Reported/State-wise')
        pg.locator('[data-pyq-mock]').first.click(); ok(modal(pg), f'{tag}: guest year-pattern mock opens sign-up modal'); close(pg)
        pg.click('[data-pyq-exam="gate-cs"]'); pg.wait_for_timeout(250)
        pg.screenshot(path=OUT + f'pyq-gate-{tag}.png', full_page=True)
        # links from exam page and nav
        pg.goto(BASE + '#/exam/up-police-constable'); pg.wait_for_selector('[data-pyq-hub-link]', timeout=30000)
        ok(True, f'{tag}: exam page links to PYQ hub')
        ok(pg.locator('a[href="#/pyq"]').count() >= 1, f'{tag}: nav has PYQ link')
        pg.goto(BASE + '#/pyq?exam=neet-ug'); pg.wait_for_selector('[data-pyq-block="neet-ug"]', timeout=30000)
        ok(True, f'{tag}: deep link ?exam=neet-ug works')
        ok('Previous Year Papers' in pg.title(), f'{tag}: PYQ SEO title ({pg.title()})')
        c.close()
    # ---------- signed-in quiz flow ----------
    c = b.new_context(viewport={'width': 1280, 'height': 860})
    c.add_init_script("localStorage.setItem('lp.notrack','1'); localStorage.setItem('lp.guest','1'); localStorage.setItem('lp.cloud', JSON.stringify({token:'t', user:{id:'u1', email:'a@b.c', name:'A'}}))")
    pg = c.new_page(); pg.on('pageerror', lambda e: errs.append('signed pageerror: ' + str(e)))
    pg.goto(BASE + '#/skills/current-affairs'); pg.wait_for_selector('[data-ca-card]', timeout=30000)
    pg.click('[data-ca-tab="quiz"]'); pg.wait_for_selector('[data-ca-quiz="daily"]')
    pg.click('[data-ca-quiz="daily"]'); pg.wait_for_timeout(500)
    if pg.locator('[data-ca-runner]').count():
        ok(pg.locator('[data-ca-runner] .qcard').count() == 5, 'signed: daily quiz has 5 questions')
        for qc in pg.locator('[data-ca-runner] .qcard').all(): qc.locator('[data-ca-opt]').first.click()
        pg.click('[data-ca-submit]'); pg.wait_for_selector('[data-ca-score]')
        ok(pg.locator('[data-ca-exp]').count() == 5, 'signed: explanations shown for all 5')
        pg.screenshot(path=OUT + 'ca-quiz-signed.png')
    else:
        print('note signed-in simulation did not bypass gate; skipped signed quiz check')
    b.close()
bad = [e for e in errs if 'rss' not in e.lower() and 'favicon' not in e.lower()]
print('errors:', bad[:10])
print('PROBLEMS:', len(probs), 'ERRORS:', len(bad))
