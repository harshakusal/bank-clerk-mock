# Solve my problem: photo → on-device OCR → (live only) AI solve. Desktop + 390 + 360.
import sys
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
LIVE = 'github.io' in BASE
D = '/workspace/exam-platform-shots-v2/2026-12-04/'; IMG = D + 'sample-question-photo.jpg'
errs = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, vp in [('desk', {'width': 1280, 'height': 860}), ('m390', {'width': 390, 'height': 844}), ('m360', {'width': 360, 'height': 780})]:
        cx = b.new_context(viewport=vp, device_scale_factor=1.5 if name == 'desk' else 2); pg = cx.new_page()
        pg.on('pageerror', lambda e: errs.append(f'pageerror {e}'))
        pg.goto(BASE); pg.evaluate("localStorage.setItem('lp.guest','1'); sessionStorage.setItem('lp.welcome.closed','1')"); pg.reload(); pg.wait_for_timeout(1000)
        pg.goto(BASE + '#/solve'); pg.wait_for_selector('#solve-q')
        pg.set_input_files('[data-testid=solve-file]', IMG)
        try: pg.wait_for_selector('text=Text read from your photo', timeout=120000)
        except Exception: errs.append(name + ': OCR did not finish'); pg.screenshot(path=D + f'{name}-solve-photo-FAIL.png'); continue
        t = pg.input_value('#solve-q'); print(name, 'OCR:', t.replace('\n', ' | '))
        for w in ['train', '240', '12', 'km/h']:
            if w not in t: errs.append(f'{name}: OCR missed "{w}"')
        ov = pg.evaluate("() => document.documentElement.scrollWidth - window.innerWidth")
        if ov > 1: errs.append(f'{name}: overflow {ov}px')
        pg.screenshot(path=D + f'{name}-solve-photo-read.png', full_page=(name != 'desk'))
        if LIVE:
            pg.click('button:has-text("Show me all the ways")')
            try: pg.wait_for_selector('.solve-res', timeout=95000); print(name, 'answer:', pg.locator('.solve-ans b').inner_text(), '| ways', pg.locator('.solve-res .ways-tab').count())
            except Exception: errs.append(name + ': AI did not answer'); 
            pg.wait_for_timeout(400); pg.screenshot(path=D + f'{name}-solve-photo-answer.png', full_page=(name != 'desk'))
        cx.close()
    b.close()
print('ERRORS:', errs or 'none')
