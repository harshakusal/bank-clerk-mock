"""Day-3 feature checks: quiz of the day, weak-topic shortcut, revision list (bookmarks), test series, sticky start bar. Usage: python3 e2e/day3_features.py [base] [outdir]"""
import sys, os
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/workspace/exam-platform-shots-v2/2026-12-06-day3/'
os.makedirs(OUT, exist_ok=True); probs = []
INIT = "localStorage.setItem('lp.guest','1'); localStorage.setItem('lp.welcome.v1','1'); localStorage.setItem('lp.notrack','1')"
def ok(c, m):
    print(('ok   ' if c else 'FAIL ') + m)
    if not c: probs.append(m)
def begin(pg):
    pg.wait_for_selector('.inst, .cbt', timeout=90000)
    if pg.locator('.inst').count():
        pg.click('.inst-foot button:has-text("Next")'); pg.check('.inst-agree input'); pg.click('button:has-text("I am ready to begin")')
    pg.wait_for_selector('.cbt', timeout=20000)
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    for name, vp, dsf in (('m360', {'width': 360, 'height': 780}, 2), ('desk', {'width': 1366, 'height': 860}, 1)):
        c = b.new_context(viewport=vp, device_scale_factor=dsf); c.add_init_script(INIT); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        W = vp['width']
        pg.goto(BASE); pg.wait_for_selector('.qp-grid', timeout=20000); pg.wait_for_timeout(500)
        ok(pg.locator('.qp-card').count() == 3, f'{name} quick-practice cards on home'); ok(pg.evaluate('document.documentElement.scrollWidth') <= W, f'{name} home no overflow')
        pg.screenshot(path=OUT + f'after-{name}-home.png')
        # quiz of the day twice -> same questions
        pg.click('.qp-card:has-text("Quiz of the day")'); begin(pg); q1 = pg.locator('.cbt-q').inner_text()[:400]; n1 = pg.locator('.cbt-side .grid-p .pq').count()
        ok(n1 == 10, f'{name} quiz of the day has 10 questions')
        if name == 'm360': pg.screenshot(path=OUT + 'after-m360-quiz-of-day.png')
        pg.reload(); pg.wait_for_timeout(1500)
        pg.goto(BASE); pg.wait_for_selector('.qp-grid'); pg.evaluate("localStorage.removeItem('lp.u.guest.inprogress')")
        pg.reload(); pg.wait_for_selector('.qp-grid'); pg.click('.qp-card:has-text("Quiz of the day")'); begin(pg); q2 = pg.locator('.cbt-q').inner_text()[:400]
        ok(q1 == q2, f'{name} quiz of the day is the same set when reopened')
        c.close()
        c = b.new_context(viewport=vp, device_scale_factor=dsf); c.add_init_script(INIT); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        # bookmarks: practice mode, bookmark Q1, see it in revision list
        pg.goto(BASE + '#/topic/quant/Percentages?tab=practice'); pg.wait_for_timeout(1500)
        pg.click('button.card.hover:has-text("Graded")')
        begin(pg); pg.click('.bm-btn'); pg.wait_for_timeout(300)
        ok(pg.locator('.bm-btn.on').count() == 1, f'{name} bookmark toggles on in practice mode')
        pg.evaluate("localStorage.removeItem('lp.u.guest.inprogress')"); pg.goto(BASE + '#/revision'); pg.reload(); pg.wait_for_selector('.qcard', timeout=10000)
        ok(pg.locator('.qcard').count() == 1, f'{name} revision list shows saved question'); ok(pg.evaluate('document.documentElement.scrollWidth') <= W, f'{name} revision no overflow')
        pg.click('button:has-text("Show answer")'); pg.wait_for_timeout(300); pg.screenshot(path=OUT + f'after-{name}-revision-list.png')
        pg.click('button:has-text("Remove")'); pg.wait_for_selector('text=Nothing saved yet'); pg.screenshot(path=OUT + f'after-{name}-revision-empty.png')
        # test series
        pg.goto(BASE + '#/exam/ibps-po-pre'); pg.wait_for_selector('.series-grid', timeout=15000)
        ok(pg.locator('.series-item').count() == 10, f'{name} test series shows 10 mocks'); ok(pg.evaluate('document.documentElement.scrollWidth') <= W, f'{name} exam page no overflow')
        if name == 'm360':
            ok(pg.locator('.start-bar').is_visible(), 'sticky start bar visible on phone'); pg.wait_for_timeout(700); pg.screenshot(path=OUT + 'after-m360-exam.png')
        pg.locator('.series-item').nth(2).scroll_into_view_if_needed(); pg.screenshot(path=OUT + f'after-{name}-test-series.png')
        pg.locator('.series-item').nth(2).click(); begin(pg); a = pg.locator('.cbt-q').inner_text()[:300]
        pg.goto(BASE + '#/exam/ibps-po-pre'); pg.evaluate("localStorage.removeItem('lp.u.guest.inprogress')"); pg.reload(); pg.wait_for_selector('.series-grid')
        pg.locator('.series-item').nth(2).click(); begin(pg); a2 = pg.locator('.cbt-q').inner_text()[:300]
        ok(a == a2, f'{name} series Mock 3 is the same paper each time')
        c.close()
    ok(len(errs) == 0, 'no page errors ' + ';'.join(errs)[:300])
    b.close()
print('RESULT:', 'ALL PASSED' if not probs else f'FAILED {probs}')
