"""Catalog branch chips + Build-with-AI card at 390px. Usage: python3 e2e/catalog_branch.py [base_url]"""
import sys
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
OUT = '/workspace/exam-platform-shots-v2/2026-12-05-ai/'
probs = []
def ok(c, m):
    print(('ok   ' if c else 'FAIL ') + m)
    if not c: probs.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(); cx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2); pg = cx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script("localStorage.setItem('lp.guest','1'); localStorage.setItem('lp.welcome.v1','1'); localStorage.setItem('lp.notrack','1')")
    pg.goto(BASE + '#/exams'); pg.wait_for_selector('.ai-build-cta', timeout=20000)
    ok(pg.locator('.ai-build-cta').is_visible(), 'Build-with-AI card visible')
    ok(pg.evaluate('document.documentElement.scrollWidth') <= 390, 'no overflow')
    pg.screenshot(path=OUT + 'm390-catalog-top.png')
    pg.click('.branch-chips .chip:has-text("Civil")'); pg.wait_for_timeout(400)
    names = pg.locator('.exam-card h4').all_inner_texts()
    ok(len(names) >= 10 and all(('Civil' in n) or ('CE' in n) or ('ESE' in n and 'Paper I' in n) or ('Combined' in n or 'combined' in n) or ('AE / AEE' in n) for n in names), f'civil filter: {len(names)} exams')
    pg.screenshot(path=OUT + 'm390-catalog-civil.png')
    pg.click('.branch-chips .chip:has-text("Civil")')
    pg.fill('.card input.input', 'mechanical ssc je'); pg.wait_for_timeout(400)
    ok(pg.locator('.exam-card h4:has-text("SSC JE Paper I — Mechanical")').count() == 1, 'search finds SSC JE Mechanical')
    pg.fill('.card input.input', 'zzqx exam'); pg.wait_for_timeout(300)
    ok(pg.locator('a:has-text("Build it with AI")').count() >= 1, 'empty result offers Build it with AI')
    ok(len(errs) == 0, 'no page errors ' + ';'.join(errs)[:200])
    b.close()
print('RESULT:', 'ALL PASSED' if not probs else 'FAILED ' + str(probs))
