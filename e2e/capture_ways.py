# Screenshots: multi-method Learn, a worked example with ways, Solve-my-problem (live AI), mobile 390/360; overflow checks.
import sys
from playwright.sync_api import sync_playwright
from PIL import Image
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
OUT = '/workspace/exam-platform-shots-v2/ways/'; RAW = '/workspace/landing-assets/'
errs = []
def over(pg, tag):
    w = pg.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
    if w > 1: errs.append(f'{tag}: horizontal overflow {w}px')
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, vp in [('desk', {'width': 1280, 'height': 860}), ('m390', {'width': 390, 'height': 844}), ('m360', {'width': 360, 'height': 780})]:
        cx = b.new_context(viewport=vp, device_scale_factor=1.5 if name == 'desk' else 2); pg = cx.new_page()
        pg.on('pageerror', lambda e: errs.append(f'pageerror {e}'))
        pg.goto(BASE); pg.evaluate("localStorage.setItem('lp.guest','1'); sessionStorage.setItem('lp.welcome.closed','1')"); pg.reload(); pg.wait_for_timeout(1500)
        pg.goto(BASE + '#/topic/quant/Percentages'); pg.wait_for_selector('.ways'); pg.wait_for_timeout(800)
        pg.evaluate("document.querySelector('.ways').closest('.card').scrollIntoView({block:'start'})"); pg.evaluate("window.scrollBy(0,-70)"); pg.wait_for_timeout(300)
        pg.screenshot(path=OUT + f'{name}-learn-ways.png'); over(pg, name + ' learn')
        if name == 'desk': pg.screenshot(path=RAW + 'd-ways.png')
        # worked example ways
        for t in ['Percentages', 'Simplification']:
            pg.goto(BASE + '#/topic/quant/' + t); pg.wait_for_selector('button:has-text("Show solution")', timeout=30000)
            pg.locator('button:has-text("Show solution")').last.click(); pg.wait_for_selector('.sol .ways'); pg.wait_for_timeout(400)
            pg.evaluate("document.querySelectorAll('.sol .ways')[0].closest('.qcard').scrollIntoView({block:'start'})"); pg.evaluate("window.scrollBy(0,-70)")
            tb = pg.locator('.sol .ways-tab.on'); pg.wait_for_timeout(300)
            pg.screenshot(path=OUT + f'{name}-example-{t}.png'); over(pg, name + ' ex ' + t)
            print(name, t, 'example ways:', pg.locator('.sol .ways-tab').count(), pg.locator('.sol .ways-head b').inner_text())
        ex = pg.locator('.nomatch-xyz')
        if ex.count():
            ex.first.scroll_into_view_if_needed(); pg.evaluate("window.scrollBy(0,-160)")
            tabs = pg.locator('.sol .ways').first.locator('.ways-tab')
            if tabs.count() > 1: tabs.nth(tabs.count() - 1).click()
            pg.wait_for_timeout(300); pg.screenshot(path=OUT + f'{name}-example-ways.png')
        if False:
            pg.locator('.sol .ways').first.scroll_into_view_if_needed(); pg.evaluate("window.scrollBy(0,-200)"); pg.wait_for_timeout(300)
            pg.screenshot(path=OUT + f'{name}-simplification-ways.png'); over(pg, name + ' simp')
        if name != 'm360':
            pg.goto(BASE + '#/solve'); pg.wait_for_selector('#solve-q')
            pg.fill('#solve-q', 'A shopkeeper marks a product 40% above cost and gives a 15% discount. What is his profit %?\n(a) 19% (b) 25% (c) 21% (d) 17%')
            pg.click('button:has-text("Show me all the ways")')
            try:
                pg.wait_for_selector('.solve-res, .note-warn', timeout=95000)
            except Exception: errs.append(name + ' solve: no result in 95s')
            pg.wait_for_timeout(500)
            if pg.locator('.solve-res').count():
                pg.locator('.solve-res').scroll_into_view_if_needed(); pg.evaluate("window.scrollBy(0,-120)")
                print(name, 'SOLVE answer:', pg.locator('.solve-ans b').inner_text() if pg.locator('.solve-ans b').count() else '-', '| ways:', pg.locator('.solve-res .ways-tab').count())
            else: print(name, 'SOLVE error:', pg.locator('.note-warn').inner_text() if pg.locator('.note-warn').count() else '?')
            pg.screenshot(path=OUT + f'{name}-solve.png', full_page=(name != 'desk')); over(pg, name + ' solve')
            if name == 'desk' and pg.locator('.solve-res').count(): pg.screenshot(path=RAW + 'd-solve.png')
        cx.close()
    b.close()
for n in ['d-ways', 'd-solve']:
    try:
        im = Image.open(RAW + n + '.png').convert('RGB'); h = round(im.height * 1100 / im.width); im.resize((1100, h), Image.LANCZOS).save('public/shots/' + n + '.webp', 'WEBP', quality=78, method=6)
    except FileNotFoundError: print('missing', n)
print('ERRORS:', errs or 'none')
