"""Exam-style CBT checks + phone screenshots (2026-12-05 evening). Usage: python3 e2e/real_cbt.py [base_url] [outdir]"""
import sys, re, os
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/workspace/exam-platform-shots-v2/2026-12-05-real/'
os.makedirs(OUT, exist_ok=True)
probs = []
INIT = "localStorage.setItem('lp.guest','1'); localStorage.setItem('lp.welcome.v1','1'); localStorage.setItem('lp.notrack','1')"
def ok(c, m):
    print(('ok   ' if c else 'FAIL ') + m)
    if not c: probs.append(m)
def pstat(pg, i):
    c = pg.locator('.cbt-side .grid-p .pq').nth(i).get_attribute('class'); return c
def nover(pg, w): return pg.evaluate('document.documentElement.scrollWidth') <= w
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    def ctx(w, h, dsf=2):
        c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dsf); c.add_init_script(INIT); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); return c, pg
    # ---------- phone: RRB Clerk prelims (sectional, puzzles) ----------
    c, pg = ctx(390, 844)
    pg.goto(BASE + '#/exam/ibps-rrb-clerk-pre'); pg.wait_for_selector('button:has-text("Full mock")', timeout=30000)
    ok(pg.locator('.seg button.on:has-text("Exam-level")').count() == 1, 'Exam-level is the default difficulty')
    ok(nover(pg, 390), 'exam page (4 difficulty buttons) no overflow at 390')
    pg.click('button:has-text("Full mock")'); pg.wait_for_selector('.inst', timeout=90000)
    ok(pg.locator('.inst .es-tag:has-text("Exam-style interface")').count() == 1, 'instructions labelled Exam-style interface')
    pg.screenshot(path=OUT + '01-instructions.png')
    pg.click('.inst-foot button:has-text("Next")'); pg.wait_for_timeout(300)
    ok(nover(pg, 390), 'instructions no overflow')
    pg.screenshot(path=OUT + '02-instructions-declaration.png', full_page=True)
    pg.check('.inst-agree input'); pg.click('button:has-text("I am ready to begin")'); pg.wait_for_selector('.cbt.real', timeout=20000)
    ok(nover(pg, 390), 'CBT no overflow at 390')
    ok(pg.locator('.cbt-top .timer').inner_text().strip() != '', 'timer shown')
    ok(pg.locator('.cbt-secs button[disabled]').count() >= 1, 'other sections locked (sectional timing)')
    pg.screenshot(path=OUT + '03-cbt-question-section-timer.png')
    # real-exam saving rules
    pg.locator('.opt').nth(1).click(); pg.wait_for_timeout(150)
    ok(pg.locator('.unsaved').count() == 1, 'selecting shows "not saved yet"')
    ok('na' in pstat(pg, 0).split(), 'selected-but-unsaved answer is NOT counted (Q1 still Not Answered)')
    pg.click('button.act-save'); pg.wait_for_timeout(150)
    ok('an' in pstat(pg, 0).split(), 'Save & Next saves (Q1 Answered)')
    pg.locator('.opt').nth(2).click(); pg.locator('.cbt-side .grid-p .pq').nth(0).evaluate('e => e.click()'); pg.wait_for_timeout(150)
    ok('na' in pstat(pg, 1).split(), 'palette jump does not save (Q2 Not Answered)')
    pg.locator('.cbt-side .grid-p .pq').nth(1).evaluate('e => e.click()'); pg.wait_for_timeout(100)
    pg.locator('.opt').nth(0).click(); pg.click('button.act-mark'); pg.wait_for_timeout(150)
    ok('am' in pstat(pg, 1).split(), 'Mark for Review & Next with an answer = Answered & Marked')
    pg.click('button.act-mark'); pg.wait_for_timeout(150)
    ok('mk' in pstat(pg, 2).split(), 'Mark for Review without answer = Marked')
    pg.locator('.opt').nth(3).click(); pg.click('button.act-save'); pg.locator('.cbt-side .grid-p .pq').nth(3).evaluate('e => e.click()'); pg.wait_for_timeout(100)
    pg.click('button.act-clear'); pg.wait_for_timeout(100)
    ok('na' in pstat(pg, 3).split(), 'Clear Response removes the saved answer')
    pg.click('.pal-btn'); pg.wait_for_timeout(400)
    pg.screenshot(path=OUT + '04-palette-legend.png')
    pg.locator('.cbt-side.open button[aria-label="Close"]').click(); pg.wait_for_timeout(300)
    # find a puzzle / DI style question in this section
    found = False
    for k in range(38):
        t = pg.locator('.cbt-q').inner_text()
        if re.search(r'floor|sits|seated|facing|arrang|box|puzzle|table|chart', t, re.I) and len(t) > 300: found = True; break
        pg.click('button.act-save'); pg.wait_for_timeout(120)
        if pg.locator('.modal').count(): pg.click('.modal button:has-text("No, go back")'); break
    ok(found, 'found a puzzle/arrangement question in the reasoning section')
    pg.screenshot(path=OUT + '05-hard-puzzle-question.png', full_page=False)
    c.close()
    # ---------- phone: GPAT header ----------
    c, pg = ctx(390, 844)
    pg.goto(BASE + '#/exam/gpat'); pg.wait_for_selector('button:has-text("Full mock")', timeout=30000); pg.click('button:has-text("Full mock")')
    pg.wait_for_selector('.inst', timeout=90000); pg.click('.inst-foot button:has-text("Next")'); pg.check('.inst-agree input'); pg.click('button:has-text("I am ready to begin")'); pg.wait_for_selector('.cbt.real')
    ttl = pg.locator('.cbt-top .title .show-sm')
    ok(ttl.inner_text().strip() == 'GPAT' and pg.evaluate("(() => { const e = document.querySelector('.cbt-top .title'); return e.scrollWidth <= e.clientWidth + 1; })()"), 'GPAT header shows short name without truncation')
    pg.screenshot(path=OUT + '06-gpat-header.png')
    c.close()
    # ---------- phone: SSC CGL mini mock → submit summary → result ----------
    c, pg = ctx(390, 844)
    pg.goto(BASE + '#/exam/ssc-cgl-t1'); pg.wait_for_selector('button:has-text("Mini mock")', timeout=30000); pg.click('button:has-text("Mini mock")')
    pg.wait_for_selector('.inst', timeout=90000); pg.click('.inst-foot button:has-text("Next")'); pg.check('.inst-agree input'); pg.click('button:has-text("I am ready to begin")'); pg.wait_for_selector('.cbt.real')
    for i in range(10):
        pg.locator('.opt').nth(i % 4).click(); pg.click('button.act-mark' if i == 4 else 'button.act-save'); pg.wait_for_timeout(80)
        if pg.locator('.modal').count(): pg.click('.modal button:has-text("No, go back")')
    pg.click('.pal-btn'); pg.wait_for_timeout(300); pg.click('.cbt-side.open .submit-btn'); pg.wait_for_selector('.modal')
    ok(pg.locator('.modal th:has-text("Not visited")').count() == 1, 'submit summary has Not visited column')
    pg.screenshot(path=OUT + '07-submit-summary.png')
    pg.click('.modal button:has-text("Yes, submit")'); pg.wait_for_selector('text=Section-wise', timeout=30000); pg.wait_for_timeout(1500)
    ok(pg.locator('th:has-text("Est. target")').count() == 1 and pg.locator('text=not an official cutoff').count() >= 1, 'result shows estimated (not official) sectional target')
    ok(pg.locator('text=By difficulty').count() == 1, 'result shows accuracy by difficulty')
    ok(pg.locator('text=/Percentile [0-9]/').count() == 0 or pg.locator('text=real attempts').count() >= 1, 'no fake percentile')
    ok(nover(pg, 390), 'result page no overflow')
    pg.screenshot(path=OUT + '08-result.png', full_page=True)
    pg.click('.tabs >> text=Solutions'); pg.wait_for_timeout(600); pg.screenshot(path=OUT + '09-solutions.png')
    c.close()
    # ---------- desktop ----------
    c, pg = ctx(1366, 860, 1)
    pg.goto(BASE + '#/exam/ibps-po-pre'); pg.wait_for_selector('button:has-text("Full mock")', timeout=30000); pg.click('button:has-text("Full mock")')
    pg.wait_for_selector('.inst', timeout=90000); pg.click('.inst-foot button:has-text("Next")'); pg.check('.inst-agree input'); pg.click('button:has-text("I am ready to begin")'); pg.wait_for_selector('.cbt.real')
    ok(pg.locator('.viewin select').count() == 1, 'desktop has View in (English) selector')
    pg.locator('.opt').nth(0).click(); pg.click('button.act-save')
    pg.screenshot(path=OUT + 'desk-01-cbt.png')
    pg.click('.pal-toggle'); pg.wait_for_timeout(200); ok(not pg.locator('.cbt-side').is_visible(), 'palette collapses'); pg.screenshot(path=OUT + 'desk-02-palette-collapsed.png'); pg.click('.pal-toggle')
    pg.click('.cbt-side button:has-text("Question Paper")'); pg.wait_for_selector('.qp-list'); ok(pg.locator('.qp-item').count() >= 20, 'question paper view lists the section'); pg.screenshot(path=OUT + 'desk-03-question-paper.png'); pg.keyboard.press('Escape')
    c.close()
    c, pg = ctx(1366, 860, 1)
    pg.goto(BASE + '#/topic/quant/Percentages'); pg.wait_for_timeout(2500)
    hs = pg.evaluate("[...document.querySelectorAll('.lpc .step .n')].map(e => e.getBoundingClientRect().height)")
    ok(len(hs) == 3 and max(hs) < 22, f'topic step labels on one line on desktop {hs}')
    pg.screenshot(path=OUT + 'desk-04-topic-steps.png')
    c.close()
    ok(len(errs) == 0, 'no page errors ' + ';'.join(errs)[:300])
    b.close()
print('RESULT:', 'ALL PASSED' if not probs else f'FAILED {probs}')
