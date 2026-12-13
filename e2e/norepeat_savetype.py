"""No-repeat + Save Question Type smoke (desktop + mobile). Usage: python3 e2e/norepeat_savetype.py [base_url]"""
import sys, json
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
probs = []; errs = []
def ok(c, m):
    print(('ok   ' if c else 'FAIL ') + m)
    if not c: probs.append(m)
def begin(pg):
    pg.wait_for_selector('.inst, .cbt', timeout=120000)
    if pg.locator('.inst').count():
        pg.click('.inst-foot button:has-text("Next")'); pg.check('.inst-agree input'); pg.click('button:has-text("I am ready to begin")')
    pg.wait_for_selector('.cbt', timeout=30000)
def paper(pg):
    return pg.evaluate("""() => { const k = Object.keys(localStorage).find(k => k.endsWith('.inprogress')); if (k) return JSON.parse(localStorage.getItem(k)).paper;
        return null; }""")
def norm(s): return ' '.join((s or '').lower().split())
def fp(q): return norm(q['q']) + '||' + norm(q.get('passage') or '') + '||' + (json.dumps(q['table'], sort_keys=True) if q.get('table') else '') + '||' + norm(q['opts'][q['ans']])
def submit(pg):
    pg.evaluate("localStorage.setItem('x','1')")
    btn = pg.locator('.submit-btn')
    if btn.count() and btn.first.is_visible(): btn.first.evaluate('b => b.click()')
    else: pg.locator('.cbt-actions .act-submit').first.evaluate('b => b.click()')
    for _ in range(6):
        pg.wait_for_timeout(300)
        y = pg.locator('button:has-text("Yes, submit")')
        if y.count(): y.first.click(); break
        nx = pg.locator('button:has-text("Yes, next section")')
        if nx.count(): nx.first.click()
    pg.wait_for_url('**/report/**', timeout=30000)

with sync_playwright() as p:
    b = p.chromium.launch()
    for (w, h, tag, exam) in [(1280, 860, 'desk', 'ssc-cgl-t1'), (390, 844, 'mob', 'ssc-cgl-t1')]:
        c = b.new_context(viewport={'width': w, 'height': h}); c.add_init_script("localStorage.setItem('lp.notrack','1')")
        pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(BASE + '#/register'); pg.wait_for_selector('input[name=email]')
        pg.fill('input[name=name]', 'NR Test'); pg.fill('input[name=email]', f'nr-{tag}@test.dev'); pg.fill('input[name=password]', 'secret123')
        pg.click('button:has-text("Create account")'); pg.wait_for_selector('text=Quick 10-Q test', timeout=30000)
        papers = []
        for m in (1, 2):
            pg.goto(BASE + '#/exam/' + exam); pg.wait_for_selector('button:has-text("Full mock")', timeout=30000)
            pg.locator('button:has-text("Full mock")').first.click()
            pg.wait_for_selector('.inst, .cbt', timeout=120000)
            if pg.locator('.inst').count():
                fr = pg.locator('[data-freshness]')
                ok(fr.count() == 1, f'{tag}: mock {m} instructions show freshness badge: ' + (fr.first.inner_text()[:90] if fr.count() else 'MISSING'))
            begin(pg)
            pp = None
            for _ in range(20):
                pp = paper(pg)
                if pp: break
                pg.wait_for_timeout(500)
            papers.append(pp)
            if m == 1:
                st = pg.locator('.cbt [data-save-type]')
                ok(st.count() >= 1, f'{tag}: CBT shows "Save type" on the question')
                st.first.click(); pg.wait_for_timeout(300)
                ok(pg.locator('.cbt [data-save-type][aria-pressed="true"]').count() >= 1, f'{tag}: Save type toggles to saved in CBT')
            submit(pg)
        a = {fp(q) for q in papers[0]['questions']}; bb = {fp(q) for q in papers[1]['questions']}
        ok(len(a & bb) == 0, f'{tag}: {exam} mock 1 ({len(a)}) vs mock 2 ({len(bb)}) overlapping questions = {len(a & bb)}')
        # report save type
        pg.wait_for_selector('text=Solutions', timeout=30000)
        pg.locator('text=Solutions').first.click(); pg.wait_for_selector('.qcard', timeout=15000)
        rst = pg.locator('.qcard [data-save-type]')
        ok(rst.count() >= 1, f'{tag}: Report solutions show "Save type"')
        saved_before = pg.evaluate("() => { const k = Object.keys(localStorage).find(k => k.endsWith('.qtypes')); return k ? JSON.parse(localStorage.getItem(k)).length : 0 }")
        # pick a question whose type is not yet saved
        for i in range(rst.count()):
            if rst.nth(i).get_attribute('aria-pressed') != 'true': rst.nth(i).click(); break
        pg.wait_for_timeout(300)
        pg.goto(BASE + '#/revision'); pg.wait_for_selector('[data-saved-types]', timeout=15000)
        n = pg.locator('[data-saved-type]').count()
        ok(n >= 1 and n >= saved_before, f'{tag}: Saved Question Types listed in Revision list ({n})')
        pg.locator('[data-practice-type]').first.click()
        pg.wait_for_selector('.cbt', timeout=60000); pg.wait_for_timeout(5000)
        tp = paper(pg)
        ok(tp and len(tp['questions']) > 0 and 'Type practice' in tp['title'], f'{tag}: "Practice this type" launches a drill ({tp and tp["title"]}, {tp and len(tp["questions"])} Qs)')
        pg.goto(BASE + '#/settings'); pg.wait_for_timeout(1500)
        ok(pg.locator('[data-seen-settings]').count() == 1, f'{tag}: settings has no-repeat history card')
        c.close()
    b.close()
print('page errors:', errs)
print('FAILED: ' + '; '.join(probs) if probs or errs else 'ALL NO-REPEAT / SAVE-TYPE CHECKS PASSED')
sys.exit(1 if probs or errs else 0)
