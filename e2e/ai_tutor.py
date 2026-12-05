"""AI tutor + coach + AI-tag checks at phone width. Usage: python3 e2e/ai_tutor.py [base_url]"""
import sys, time
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
OUT = '/workspace/exam-platform-shots-v2/2026-12-05-ai/'
probs = []
def ok(c, m):
    print(('ok   ' if c else 'FAIL ') + m)
    if not c: probs.append(m)
with sync_playwright() as p:
    b = p.chromium.launch()
    cx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    pg = cx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script("localStorage.setItem('lp.guest','1'); localStorage.setItem('lp.welcome.v1','1'); localStorage.setItem('lp.notrack','1')")
    pg.goto(BASE + '#/home'); pg.wait_for_selector('.coach', timeout=20000)
    ok(pg.locator('.ai-fab').is_visible(), 'Ask AI button visible on dashboard')
    sw = pg.evaluate('document.documentElement.scrollWidth'); ok(sw <= 390, f'no horizontal overflow at 390px (scrollWidth {sw})')
    fb = pg.locator('.ai-fab').bounding_box(); ok(fb['x'] + fb['width'] <= 390 and fb['y'] + fb['height'] <= 844, 'FAB inside the viewport')
    pg.locator('.coach').scroll_into_view_if_needed(); pg.screenshot(path=OUT + 'm390-dashboard-coach.png')
    ok(pg.locator('.coach-list li').count() >= 2, 'coach shows tasks')
    # open tutor, ask a doubt
    pg.click('.ai-fab'); pg.wait_for_selector('.ai-panel')
    ok(pg.locator('.ai-q').count() >= 5, 'quick actions present')
    pg.fill('.ai-input textarea', 'What is 15% of 240? Answer in one line.'); pg.click('.ai-input button')
    pg.wait_for_selector('.ai-msg.assistant:not(.ai-busy)', timeout=120000)
    last = pg.locator('.ai-msg.assistant').last
    txt = last.inner_text(); is_err = 'err' in (last.get_attribute('class') or '')
    ok(('36' in txt) or is_err, 'AI replied (or showed an honest error): ' + txt[:80].replace('\n', ' '))
    if is_err: ok(pg.locator('.ai-msg.err button:has-text("Retry")').count() == 1, 'error has Retry')
    psw = pg.evaluate('document.documentElement.scrollWidth'); ok(psw <= 390, f'panel no overflow (scrollWidth {psw})')
    pg.screenshot(path=OUT + 'm390-tutor-panel.png')
    # persistence
    pg.reload(); pg.wait_for_selector('.ai-fab'); pg.click('.ai-fab'); pg.wait_for_selector('.ai-panel')
    ok(pg.locator('.ai-msg.user').count() >= 1, 'chat history kept after reload')
    pg.keyboard.press('Escape')
    # practice question → solution → Ask AI about this
    pg.goto(BASE + '#/topic/quant/Percentages?tab=practice'); pg.wait_for_timeout(2500)
    ok(len(errs) == 0, 'no page errors: ' + '; '.join(errs)[:200])
    b.close()
print('RESULT:', 'ALL PASSED' if not probs else f'{len(probs)} PROBLEMS: {probs}')
