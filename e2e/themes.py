"""Exam-interface theme smoke test. Usage: python3 e2e/themes.py [base_url] [outdir]"""
import sys, os
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/workspace/prepnova-theme-shots/'
os.makedirs(OUT, exist_ok=True)
INIT = "localStorage.setItem('lp.cloud', JSON.stringify({token:'zz-test-token', user:{id:'zz-test-1', name:'Test Candidate', email:'zz-test@prepnova.test', language:'en', target_exam:null, created_at:new Date().toISOString()}})); localStorage.setItem('lp.guest','1'); localStorage.setItem('lp.welcome.v1','1'); localStorage.setItem('lp.notrack','1')"
probs = []; errs = []
def ok(c, m):
    print(('ok   ' if c else 'FAIL ') + m)
    if not c: probs.append(m)
CASES = [('tcs-ion', 'ibps-po-pre'), ('nta-cbt', 'jee-main'), ('upsc-omr', 'up-police-constable'), ('upsc-omr', 'police-ts-ap-pre'), ('gate-cbt', 'gate-cs'), ('tcs-ion', 'rpf-constable')]
def start(pg, eid):
    pg.goto(BASE + '#/exam/' + eid); pg.wait_for_selector('button:has-text("Full mock")', timeout=30000)
    pg.click('button:has-text("Full mock")'); pg.wait_for_selector('.inst', timeout=90000)
    pg.click('.inst-foot button:has-text("Next")'); pg.wait_for_timeout(200)
    pg.check('.inst-agree input'); pg.click('button:has-text("I am ready to begin")'); pg.wait_for_selector('.cbt.real', timeout=20000)
with sync_playwright() as p:
    b = p.chromium.launch()
    def ctx(w, h, guest=True):
        c = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1); c.add_init_script(INIT if guest else "localStorage.setItem('lp.notrack','1')"); c.route('**/prepnova-core-production.up.railway.app/**', lambda r: r.abort()); pg = c.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append('console:' + m.text) if m.type == 'error' and 'favicon' not in m.text and 'Failed to load resource' not in m.text else None); return c, pg
    # landing
    for (w, h, tag) in [(1360, 900, 'desk'), (390, 844, 'mob')]:
        c, pg = ctx(w, h, False); pg.goto(BASE + '#/'); pg.wait_for_selector('.lp-switch', timeout=30000)
        ok(pg.locator('.lp-switch-tabs button').count() == 4, f'landing {tag}: 4 interface tabs')
        for i in range(4):
            pg.locator('.lp-switch-tabs button').nth(i).click(); pg.wait_for_timeout(120)
            ok(pg.locator('.lp-switch .mini').count() == 1, f'landing {tag}: preview {i} renders')
        ok(pg.evaluate('document.documentElement.scrollWidth') <= w, f'landing {tag}: no horizontal overflow')
        ok(pg.locator('h1').count() == 1, f'landing {tag}: exactly one h1')
        pg.locator('.lp-xtabs button:has-text("Police")').click(); pg.wait_for_timeout(150)
        ok(pg.locator('.lp-xcard').count() >= 6 and pg.locator('.lp-xcard:has-text("OMR Paper Mode")').count() >= 1, f'landing {tag}: explorer shows police exams with OMR badge')
        pg.screenshot(path=OUT + f'landing-{tag}.png', full_page=True)
        ok(pg.title().startswith('PrepNova'), f'landing {tag}: title ' + pg.title()[:40]); c.close()
    # catalog badges + seo title
    c, pg = ctx(1280, 900); pg.goto(BASE + '#/exams'); pg.wait_for_selector('.exam-card', timeout=30000)
    ok(pg.locator('.exam-card .ui-badge').count() >= 100, 'catalog cards carry interface badges'); ok(pg.locator('.exam-card:has-text("Police Constable")').count() >= 3, 'catalog lists Police Constable exams')
    pg.goto(BASE + '#/exam/up-police-constable'); pg.wait_for_selector('h1:has-text("UP Police")', timeout=15000); pg.wait_for_timeout(300)
    ok('UP Police Constable' in pg.title(), 'per-exam document.title: ' + pg.title()[:70]); c.close()
    for (w, h, tag) in [(1360, 860, 'desk'), (390, 844, 'mob')]:
        for theme, eid in CASES:
            c, pg = ctx(w, h)
            start(pg, eid)
            ok(pg.locator('.cbt.theme-' + theme).count() == 1, f'{eid} {tag}: root has theme-{theme}')
            ok(pg.evaluate('document.documentElement.scrollWidth') <= w, f'{eid} {tag}: no overflow')
            if theme == 'nta-cbt':
                ok(pg.locator('.nta-strip').count() == 1 and pg.locator('button.act-smark').count() == 1, f'{eid}: NTA strip + Save & Mark button')
                pg.locator('.opt').nth(1).click(); pg.click('button.act-save'); pg.wait_for_timeout(100)
            elif theme == 'upsc-omr':
                if tag == 'mob': pg.click('.pal-btn'); pg.wait_for_timeout(350)
                ok(pg.locator('.omr-sheet .omr-row').count() >= 100, f'{eid} {tag}: OMR sheet rows ' + str(pg.locator('.omr-sheet .omr-row').count()))
                if tag == 'mob': pg.click('.sheet-scrim', position={'x': 20, 'y': 20}); pg.wait_for_timeout(300)
                pg.locator('.opt').nth(2).click(); pg.wait_for_timeout(120)
                ok(pg.locator('.omr-row.cur .bub.fill').count() == 1, f'{eid} {tag}: choosing option fills OMR bubble')
                if tag == 'desk':
                    pg.locator('.omr-row').nth(4).locator('.bub').nth(1).click(); pg.wait_for_timeout(150)
                    ok(pg.locator('.omr-row.cur .omr-no').inner_text().startswith('5'), f'{eid}: bubble click jumps to Q5')
                    ok(pg.locator('.opt.omr-opt.filled').count() == 1, f'{eid}: question option syncs with bubble')
                    pg.locator('.omr-row').nth(4).locator('.bub').nth(1).click(); pg.wait_for_timeout(100)
                    ok(pg.locator('.omr-row.cur .bub.fill').count() == 0, f'{eid}: clicking filled bubble erases it')
            elif theme == 'gate-cbt':
                pg.click('.calc-btn'); pg.wait_for_timeout(200)
                ok(pg.locator('text=Calculator').count() >= 1 and pg.locator('.calc, .calc-pad, [class*=calc]').count() >= 1, f'{eid} {tag}: calculator opens')
            else:
                ok(pg.locator('.sec-info').count() == 1, f'{eid}: section info popover button')
            pg.screenshot(path=OUT + f'{eid}-{tag}.png')
            c.close()
    # submit flow on one
    c, pg = ctx(1280, 800); start(pg, 'up-police-constable'); pg.locator('.opt').nth(0).click(); pg.wait_for_timeout(100)
    pg.click('.submit-btn'); pg.wait_for_selector('button:has-text("Yes, submit")', timeout=10000); pg.click('button:has-text("Yes, submit")'); pg.wait_for_url('**#/report/**', timeout=30000)
    ok(True, 'OMR submit reaches report'); c.close()
    b.close()
print('page errors:', errs[:8])
ok(len(errs) == 0, 'no page/console errors')
print('PROBLEMS:' if probs else 'ALL OK', probs)
sys.exit(1 if probs else 0)
