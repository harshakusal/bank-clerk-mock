# Find worked examples that show the new topic methods and screenshot them (desktop + 390).
import sys
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
D = '/workspace/exam-platform-shots-v2/2026-12-04/'
WANT = [('reasoning', 'Order & Ranking', 'Draw the row'), ('maths', 'Complex Numbers', 'Pythagorean triple'), ('chemistry', 'Equilibrium & pH', 'Read the exponent'), ('physics', 'Optics', 'Direct formula')]
errs = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, vp in [('desk', {'width': 1280, 'height': 860}), ('m390', {'width': 390, 'height': 844})]:
        cx = b.new_context(viewport=vp, device_scale_factor=1.5 if name == 'desk' else 2); pg = cx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(BASE); pg.evaluate("localStorage.setItem('lp.guest','1'); sessionStorage.setItem('lp.welcome.closed','1')"); pg.reload(); pg.wait_for_timeout(1000)
        for subj, topic, tab in WANT:
            pg.goto(BASE + f'#/topic/{subj}/' + topic.replace('&', '%26').replace(' ', '%20')); found = False
            for attempt in range(8):
                pg.wait_for_selector('button:has-text("Show solution")', timeout=30000)
                for k in range(pg.locator('button:has-text("Show solution")').count()): pg.locator('button:has-text("Show solution")').first.click(); pg.wait_for_timeout(80)
                t = pg.locator(f'.sol .ways-tab:has-text("{tab}")')
                if t.count():
                    t.first.click(); pg.wait_for_timeout(250)
                    pg.evaluate(f"(() => {{ const el=[...document.querySelectorAll('.sol .ways-tab.on')].find(e=>e.textContent.includes({tab!r})); el.closest('.qcard').scrollIntoView({{block:'start'}}); }})()"); pg.evaluate("window.scrollBy(0,-70)"); pg.wait_for_timeout(250)
                    pg.screenshot(path=D + f'{name}-method-{tab.split()[0].lower()}.png'); found = True
                    print(name, topic, '→', pg.locator('.sol .ways-tab.on').first.inner_text().replace('\n', ' '), '|', pg.locator('.sol .ways-body ol').filter(has_text='Answer').first.inner_text()[:160].replace('\n', ' | ')); break
                pg.click('button:has-text("New examples")'); pg.wait_for_timeout(500)
            if not found: print(name, topic, 'not seen in 8 tries')
        cx.close()
    b.close()
print('ERRORS:', errs or 'none')
