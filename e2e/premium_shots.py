"""Premium-pass screenshots. Usage: python3 e2e/premium_shots.py prefix [base] [outdir]"""
import sys, os
from playwright.sync_api import sync_playwright
PRE = sys.argv[1]; BASE = sys.argv[2] if len(sys.argv) > 2 else 'http://localhost:4173/'
OUT = sys.argv[3] if len(sys.argv) > 3 else '/workspace/exam-platform-shots-v2/2026-12-06-day3/'
os.makedirs(OUT, exist_ok=True)
INIT = "localStorage.setItem('lp.guest','1'); localStorage.setItem('lp.welcome.v1','1'); localStorage.setItem('lp.notrack','1')"
PAGES = [('home', ''), ('catalog', '#/exams'), ('exam', '#/exam/ibps-po-pre'), ('learn', '#/learn'), ('topic', '#/topic/quant/Percentages?tab=practice')]
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, vp, dsf in (('m360', {'width': 360, 'height': 780}, 2), ('desk', {'width': 1366, 'height': 860}, 1)):
        c = b.new_context(viewport=vp, device_scale_factor=dsf); c.add_init_script(INIT); pg = c.new_page()
        for pn, h in PAGES:
            pg.goto(BASE + h); pg.wait_for_timeout(2200)
            pg.screenshot(path=OUT + f'{PRE}-{name}-{pn}.png', full_page=(name == 'm360' and pn in ('home',)))
        c.close()
    b.close()
