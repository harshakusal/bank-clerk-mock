"""Live screenshot of an AI-generated (tagged) question at 390px. Usage: python3 e2e/ai_similar_shot.py [base_url]"""
import sys
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
OUT = '/workspace/exam-platform-shots-v2/2026-12-05-ai/m390-ai-tagged-question.png'
with sync_playwright() as p:
    b = p.chromium.launch(); cx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2); pg = cx.new_page()
    pg.add_init_script("localStorage.setItem('lp.guest','1'); localStorage.setItem('lp.welcome.v1','1'); localStorage.setItem('lp.notrack','1')")
    pg.goto(BASE + '#/topic/quant/Percentages?tab=practice'); pg.wait_for_selector('.ai-fab', timeout=20000); pg.wait_for_timeout(1500)
    for attempt in range(3):
        pg.click('.ai-fab'); pg.wait_for_selector('.ai-panel')
        pg.click('.ai-q:has-text("Give a similar question")')
        pg.wait_for_selector('.ai-msg.assistant:not(.ai-busy)', timeout=150000); pg.wait_for_timeout(500)
        if pg.locator('.ai-panel .b-ai').count():
            pg.locator('.ai-panel .b-ai').last.scroll_into_view_if_needed(); pg.screenshot(path=OUT)
            print('ok tagged question:', pg.locator('.ai-panel .b-ai').last.inner_text()); break
        print('attempt', attempt, 'no question:', pg.locator('.ai-msg.assistant').last.inner_text()[:150].replace('\n', ' '))
        pg.keyboard.press('Escape'); pg.wait_for_timeout(5000)
    b.close()
