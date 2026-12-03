# Journey pages: IBPS PO, UPSC, SSC GD (physical), JEE (counselling) — desktop + 390 + 360; overflow + page errors; optional live AI mock interview.
import sys
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
LIVE = 'github.io' in BASE
OUT = '/workspace/exam-platform-shots-v2/journeys/' + ('live-' if LIVE else '')
errs = []
def over(pg, tag):
    w = pg.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
    if w > 1: errs.append(f'{tag}: horizontal overflow {w}px')
def top(pg, sel):
    pg.evaluate(f"document.querySelector({sel!r}).scrollIntoView({{block:'start'}})"); pg.evaluate("window.scrollBy(0,-70)"); pg.wait_for_timeout(300)
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, vp in [('desk', {'width': 1280, 'height': 860}), ('m390', {'width': 390, 'height': 844}), ('m360', {'width': 360, 'height': 780})]:
        cx = b.new_context(viewport=vp, device_scale_factor=1.5 if name == 'desk' else 2); pg = cx.new_page()
        pg.on('pageerror', lambda e: errs.append(f'pageerror {e}'))
        pg.goto(BASE); pg.evaluate("localStorage.setItem('lp.guest','1'); sessionStorage.setItem('lp.welcome.closed','1')"); pg.reload(); pg.wait_for_timeout(1200)
        pg.goto(BASE + '#/exam/ibps-po-pre'); pg.wait_for_selector('.jr-steps'); top(pg, '.jr-steps'); pg.evaluate("window.scrollBy(0,-60)")
        pg.screenshot(path=OUT + f'{name}-exam-ibps-po-stepper.png'); over(pg, name + ' exam page')
        pg.goto(BASE + '#/journey/ibps-po-pre'); pg.wait_for_selector('.jr-steps'); pg.wait_for_timeout(400)
        pg.screenshot(path=OUT + f'{name}-ibps-po-prelims.png', full_page=True); over(pg, name + ' ibps prelims')
        pg.locator('.jr-step').nth(3).click(); pg.wait_for_selector('.jr-qa'); pg.wait_for_timeout(300)
        pg.screenshot(path=OUT + f'{name}-ibps-po-interview.png', full_page=True); over(pg, name + ' ibps interview')
        pg.locator('.jr-tip').first.click(); assert pg.locator('.jr-tip.on').count() == 1
        pg.locator('.jr-step').nth(2).click(); pg.wait_for_selector('textarea'); pg.wait_for_timeout(300)
        pg.screenshot(path=OUT + f'{name}-ibps-po-descriptive.png'); over(pg, name + ' ibps desc')
        pg.goto(BASE + '#/journey/upsc-cse-gs1'); pg.wait_for_selector('.jr-steps'); pg.wait_for_timeout(300)
        pg.screenshot(path=OUT + f'{name}-upsc-prelims.png'); over(pg, name + ' upsc')
        pg.locator('.jr-step').nth(1).click(); pg.wait_for_selector('textarea'); pg.wait_for_timeout(300)
        pg.screenshot(path=OUT + f'{name}-upsc-mains.png', full_page=True); over(pg, name + ' upsc mains')
        pg.locator('.jr-step').nth(2).click(); pg.wait_for_selector('.jr-qa'); pg.wait_for_timeout(300)
        pg.screenshot(path=OUT + f'{name}-upsc-interview.png', full_page=True)
        if name == 'desk':
            pg.goto(BASE + '#/journey/ssc-gd?stage=1'); pg.wait_for_selector('.table'); pg.screenshot(path=OUT + 'desk-ssc-gd-physical.png', full_page=True)
            pg.goto(BASE + '#/journey/jee-main?stage=2'); pg.wait_for_selector('.jr-list'); pg.screenshot(path=OUT + 'desk-jee-josaa.png', full_page=True)
            pg.goto(BASE + '#/journeys'); pg.wait_for_selector('.jr-card-steps'); pg.screenshot(path=OUT + 'desk-journeys-index.png', full_page=True)
            for ex in ['rrb-group-d', 'cat', 'neet-ug', 'ctet-p1', 'police-ts-ap-pre', 'c10-maths', 'placement-aptitude', 'cds-gk', 'sbi-clerk-pre']:
                pg.goto(BASE + '#/journey/' + ex); pg.wait_for_selector('.jr-steps')
                for k in range(pg.locator('.jr-step').count()): pg.locator('.jr-step').nth(k).click(); pg.wait_for_timeout(120)
            if LIVE:
                pg.goto(BASE + '#/journey/ibps-po-pre?stage=3'); pg.wait_for_selector('button:has-text("Start mock interview")'); pg.click('button:has-text("Start mock interview")')
                pg.fill('.jr-turn ~ div textarea, textarea', 'I am Ravi from Guntur. I completed B.Com in 2022. I like helping people and I handled accounts at a small shop, so I want a banking career.')
                pg.click('button:has-text("Submit answer")')
                try: pg.wait_for_selector('.jr-fb', timeout=90000); print('mock interview feedback OK:', pg.locator('.jr-fb').first.inner_text()[:200].replace('\n', ' | '))
                except Exception: errs.append('mock interview: no feedback')
                pg.wait_for_timeout(500); top(pg, '.jr-turn'); pg.screenshot(path=OUT + 'desk-mock-interview.png')
        cx.close()
    b.close()
print('ERRORS:', errs or 'none')
