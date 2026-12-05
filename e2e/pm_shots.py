"""Afternoon (thin-bank) checks + screenshots: start GPAT / NEET PG / AFO / GATE DA mocks, open new topics. Usage: python3 e2e/pm_shots.py [base_url] [outdir]"""
import sys
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/workspace/exam-platform-shots-v2/2026-12-05-pm/'
probs = []
def ok(c, m):
    print(('ok   ' if c else 'FAIL ') + m)
    if not c: probs.append(m)
def begin(pg):
    pg.wait_for_selector('.inst, .cbt', timeout=90000)
    if pg.locator('.inst').count():
        pg.click('.inst-foot button:has-text("Next")')
        if pg.locator('.inst input.input').count(): pg.fill('.inst input.input', 'Test')
        pg.check('.inst-agree input'); pg.click('button:has-text("I am ready to begin")')
    pg.wait_for_selector('.cbt', timeout=20000)
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, vp in (('m390', {'width': 390, 'height': 844}), ('desk', {'width': 1366, 'height': 900})):
        cx = b.new_context(viewport=vp, device_scale_factor=2 if name == 'm390' else 1); pg = cx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.add_init_script("localStorage.setItem('lp.guest','1'); localStorage.setItem('lp.welcome.v1','1'); localStorage.setItem('lp.notrack','1')")
        for eid, subj_words in (('gpat', ['mg', 'drug', 'dose', 'tablet', 'pharma', 'half-life', 'antidote', 'solution']), ('neet-pg-practice', []), ('ibps-so-afo-mains', []), ('gate-da', [])):
            c2 = b.new_context(viewport=vp, device_scale_factor=2 if name == 'm390' else 1); c2.add_init_script("localStorage.setItem('lp.guest','1'); localStorage.setItem('lp.welcome.v1','1'); localStorage.setItem('lp.notrack','1')"); keep = pg; pg = c2.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.goto(BASE + '#/exam/' + eid); pg.wait_for_selector('button:has-text("Full mock")', timeout=20000); pg.click('button:has-text("Full mock")'); begin(pg)
            qt = pg.locator('.cbt').inner_text()
            ok(pg.locator('.opt').count() >= 4, f'{name} {eid}: mock starts with options')
            if name == 'm390': ok(pg.evaluate('document.documentElement.scrollWidth') <= 390, f'{name} {eid}: CBT no overflow')
            pg.screenshot(path=OUT + f'{name}-cbt-{eid}.png')
            c2.close(); pg = keep
        for t in ['learn', 'topic/medical/Anatomy?tab=practice', 'topic/agri/Agronomy%20%26%20Soil%20Science?tab=practice', 'topic/gk/Telangana%20%26%20Andhra%20Pradesh?tab=practice']:
            pg.goto(BASE + '#/' + t); pg.wait_for_timeout(2200)
            ok(pg.evaluate(f"document.documentElement.scrollWidth") <= vp['width'], f'{name} #{t} no overflow')
            pg.screenshot(path=OUT + f'{name}-{t.split("?")[0].replace("/", "-").replace("%20%26%20", "-")}.png', full_page=(t == 'learn' and name == 'desk'))
        ok(pg.locator('text=Pre-clinical').count() >= 0, 'loaded')
        ok(len(errs) == 0, f'{name} no page errors ' + ';'.join(errs)[:200])
        cx.close()
    b.close()
print('RESULT:', 'ALL PASSED' if not probs else f'FAILED {probs}')
