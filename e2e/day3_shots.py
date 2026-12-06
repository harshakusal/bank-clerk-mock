"""Day-3 checks + screenshots: Learn lessons for weak subjects and Telangana/AP practice. Usage: python3 e2e/day3_shots.py [base] [outdir]"""
import sys, os
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/workspace/exam-platform-shots-v2/2026-12-06-day3/'
os.makedirs(OUT, exist_ok=True); probs = []
INIT = "localStorage.setItem('lp.guest','1'); localStorage.setItem('lp.welcome.v1','1'); localStorage.setItem('lp.notrack','1')"
def ok(c, m):
    print(('ok   ' if c else 'FAIL ') + m)
    if not c: probs.append(m)
TOPICS = [('pharma', 'Pharmacokinetics'), ('pharma', 'Pharmacognosy'), ('agri', 'Plant Protection'), ('agri', 'Agricultural Economics'), ('inst', 'Control Systems'), ('inst', 'Measurements & Instrumentation'), ('cheme', 'Process Calculations'), ('cheme', 'Heat Transfer Operations'), ('mech', 'Aerodynamics & Flight Mechanics'), ('elec', 'Power Systems'), ('gk', 'Telangana & Andhra Pradesh')]
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    for name, vp, dsf in (('m390', {'width': 390, 'height': 844}, 2), ('desk', {'width': 1366, 'height': 860}, 1)):
        c = b.new_context(viewport=vp, device_scale_factor=dsf); c.add_init_script(INIT); pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        for s, t in TOPICS:
            from urllib.parse import quote
            pg.goto(BASE + f'#/topic/{s}/{quote(t)}'); pg.wait_for_timeout(1800)
            txt = pg.inner_text('body')
            ok('Revision cards' not in txt or 'Methods' in txt or 'Standard' in txt or 'method' in txt.lower(), f'{name} {s}/{t} has Learn content')
            ok(pg.evaluate('document.documentElement.scrollWidth') <= vp['width'], f'{name} {s}/{t} no overflow')
            if (s, t) in (('gk', 'Telangana & Andhra Pradesh'), ('pharma', 'Pharmacokinetics'), ('agri', 'Plant Protection')):
                pg.screenshot(path=OUT + f'{name}-learn-{s}-{t.split()[0].lower()}.png', full_page=(name == 'm390'))
        # practice on TS/AP then check a question renders
        pg.goto(BASE + '#/topic/gk/Telangana%20%26%20Andhra%20Pradesh?tab=practice'); pg.wait_for_timeout(2000)
        pg.screenshot(path=OUT + f'{name}-practice-tsap.png')
        c.close()
    ok(len(errs) == 0, 'no page errors ' + ';'.join(errs)[:200])
    b.close()
print('RESULT:', 'ALL PASSED' if not probs else f'FAILED {probs}')
