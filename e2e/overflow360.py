"""Mobile overflow sweep at 360px and 390px across key pages (+ tutor panel). Usage: python3 e2e/overflow360.py [base_url] [outdir]"""
import sys
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
OUT = sys.argv[2] if len(sys.argv) > 2 else ''
routes = ['home', 'exams', 'exams?cat=Engineering%20Jobs', 'exam/gpat', 'exam/neet-pg-practice', 'exam/gate-da', 'exam/ibps-so-afo-mains', 'journey/gpat', 'learn', 'topic/pharma/Pharmacokinetics?tab=practice', 'ai', 'create', 'analytics']
probs = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for w in (360, 390):
        cx = b.new_context(viewport={'width': w, 'height': 800}, device_scale_factor=2); pg = cx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.add_init_script("localStorage.setItem('lp.guest','1'); localStorage.setItem('lp.welcome.v1','1'); localStorage.setItem('lp.notrack','1')")
        for r in routes:
            pg.goto(BASE + '#/' + r); pg.wait_for_timeout(1800)
            sw = pg.evaluate('document.documentElement.scrollWidth')
            wide = pg.evaluate(f"""[...document.querySelectorAll('body *')].filter(e=>{{const b=e.getBoundingClientRect(); const cs=getComputedStyle(e); return b.right>{w}+1 && b.width>0 && cs.position!=='fixed' && !e.closest('.chip-scroll,.tabs,.ai-actions,[style*="overflow"],table,.dtable')}}).slice(0,3).map(e=>e.tagName+'.'+(e.className||'').toString().slice(0,40))""")
            flag = sw > w
            print(('FAIL ' if flag else 'ok   ') + f'{w}px #{r} scrollWidth={sw}' + (f' wide={wide}' if flag else ''))
            if flag: probs.append(f'{w} {r}')
            if OUT and w == 360 and r in ('exam/gpat', 'exams?cat=Engineering%20Jobs'): pg.screenshot(path=OUT + f'm360-{r.split("?")[0].replace("/", "-")}.png')
        pg.goto(BASE + '#/topic/pharma/Pharmacokinetics?tab=practice'); pg.wait_for_timeout(1500)
        if pg.locator('.ai-fab').count():
            pg.click('.ai-fab'); pg.wait_for_selector('.ai-panel'); pg.wait_for_timeout(400)
            sw = pg.evaluate('document.documentElement.scrollWidth'); pw = pg.locator('.ai-panel').bounding_box()
            ok = sw <= w and pw['x'] >= 0 and pw['x'] + pw['width'] <= w + 0.5
            print(('ok   ' if ok else 'FAIL ') + f'{w}px tutor panel scrollWidth={sw} panel={round(pw["x"])}..{round(pw["x"]+pw["width"])}')
            if not ok: probs.append(f'{w} tutor')
            if OUT and w == 360: pg.screenshot(path=OUT + 'm360-tutor-panel.png')
        if errs: probs.append(f'{w} page errors: {errs[:2]}'); print('page errors', errs[:3])
        cx.close()
    b.close()
print('RESULT:', 'ALL PASSED' if not probs else f'FAILED {probs}')
