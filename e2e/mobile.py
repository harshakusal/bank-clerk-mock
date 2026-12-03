import sys
from playwright.sync_api import sync_playwright

def begin(pg, timeout=60000, shot_inst=None, name=None):
    pg.wait_for_selector('.inst, .cbt', timeout=timeout)
    if pg.locator('.inst').count():
        if shot_inst: pg.screenshot(path=shot_inst)
        pg.click('.inst-foot button:has-text("Next")')
        if shot_inst: pg.screenshot(path=shot_inst.replace('.png', '-2.png'))
        if name and pg.locator('.inst input.input').count(): pg.fill('.inst input.input', name)
        pg.check('.inst-agree input')
        pg.click('button:has-text("I am ready to begin")')
        pg.wait_for_selector('.cbt', timeout=10000)
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
OUT = '/workspace/exam-platform-shots-v2/mobile/'
PAGES = ['home', 'exams', 'exam/ibps-po-pre', 'build', 'learn', 'learn/quant', 'topic/quant/Percentages', 'topic/quant/Percentages?tab=practice', 'analytics', 'ai', 'skills', 'tutor', 'skills/typing', 'skills/reading', 'skills/writing', 'skills/current-affairs', 'skills/communication', 'resume', 'settings', 'create', 'my-exams', 'challenges', 'contact', 'exam/gate-cs']
CHECK = """() => { const W = innerWidth; const over = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); const st = getComputedStyle(e); if (!r.width || st.position === 'fixed') return false; let p = e.parentElement, scroll = false; while (p) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') { scroll = true; break; } p = p.parentElement; } return !scroll && (r.right > W + 1 || r.left < -1); }).slice(0, 5).map(e => e.tagName + '.' + (e.className && e.className.baseVal === undefined ? e.className : '') .toString().slice(0, 40) + ' ' + Math.round(e.getBoundingClientRect().right));
  const small = [...document.querySelectorAll('button, a, input, select, .chip')].filter(e => { const r = e.getBoundingClientRect(); const st = getComputedStyle(e); return r.width > 0 && r.height > 0 && st.visibility !== 'hidden' && (r.height < 40) && !e.closest('.tn-menu,.heat,.mock-window,.qtext,p,li,.small,.tiny,summary') && e.tagName !== 'A' || (e.tagName === 'A' && r.height < 32 && r.height > 0 && e.classList.contains('btn')); }).slice(0, 4).map(e => e.tagName + ':' + (e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 18) + ':' + Math.round(e.getBoundingClientRect().height));
  const fonts = [...document.querySelectorAll('input, select, textarea')].filter(e => e.getBoundingClientRect().width && parseFloat(getComputedStyle(e).fontSize) < 16 && e.type !== 'checkbox' && e.type !== 'range' && e.type !== 'file').length;
  return { sw: document.documentElement.scrollWidth, W, over, small, fonts }; }"""
issues = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for (w, h, tag) in [(360, 740, '360'), (390, 844, '390'), (768, 1024, 'tablet')]:
        ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if w < 700 else 1, is_mobile=w < 700, has_touch=True)
        pg = ctx.new_page(); pg.on('pageerror', lambda e: issues.append('pageerror ' + str(e)))
        pg.goto(BASE); pg.wait_for_selector('text=Try as guest'); pg.wait_for_timeout(400)
        if tag != 'tablet' or True: pg.screenshot(path=f'{OUT}{tag}-00-landing.png', full_page=(tag == '390'))
        r = pg.evaluate(CHECK); 
        if r['sw'] > w or r['over'] or r['fonts']: issues.append(f'{tag} landing {r}')
        pg.click('text=Try as guest'); pg.wait_for_selector('text=Quick 10-Q test')
        for i, path in enumerate(PAGES):
            pg.goto(BASE + '#/' + path); pg.wait_for_timeout(1300 if 'topic' in path or 'current' in path else 700)
            if tag == '390' or i in (0, 1, 3, 8): pg.screenshot(path=f'{OUT}{tag}-{i+1:02d}-{path.replace("/", "_").replace("?", "_")}.png', full_page=(tag == '390'))
            r = pg.evaluate(CHECK)
            if r['sw'] > w or r['over'] or r['fonts'] or r['small']: issues.append(f'{tag} {path} {r}')
        # CBT + palette sheet + report
        pg.goto(BASE + '#/home'); pg.wait_for_selector('text=Quick 10-Q test'); pg.click('button:has-text("Quick 10-Q test")'); begin(pg, 60000, shot_inst=f'{OUT}{tag}-29-instructions.png'); pg.wait_for_timeout(500)
        pg.screenshot(path=f'{OUT}{tag}-30-cbt.png'); r = pg.evaluate(CHECK)
        if r['sw'] > w or r['over'] or r['small']: issues.append(f'{tag} cbt {r}')
        pg.locator('.opt').nth(1).click(); pg.click('.cbt-actions button:has-text("Save")')
        if w < 900:
            pg.click('.pal-btn'); pg.wait_for_timeout(400); pg.screenshot(path=f'{OUT}{tag}-31-cbt-palette-sheet.png')
        pg.click('.cbt-side button:has-text("Submit")'); pg.wait_for_timeout(300); pg.screenshot(path=f'{OUT}{tag}-32-submit-modal.png')
        pg.click('.modal button:has-text("Submit")'); pg.wait_for_selector('text=Section-wise', timeout=30000); pg.wait_for_timeout(800)
        pg.screenshot(path=f'{OUT}{tag}-33-report.png', full_page=(tag == '390')); r = pg.evaluate(CHECK)
        if r['sw'] > w or r['over']: issues.append(f'{tag} report {r}')
        for t in ['Topics & subtopics', 'Time analysis', 'Solutions']:
            pg.click(f'.tabs button:has-text("{t}")'); pg.wait_for_timeout(500); r = pg.evaluate(CHECK)
            if r['sw'] > w or r['over']: issues.append(f'{tag} report/{t} {r}')
        if tag == '390':
            pg.click('.tabs button:has-text("Topics & subtopics")'); pg.screenshot(path=f'{OUT}{tag}-34-report-topics.png', full_page=True)
            pg.goto(BASE + '#/home'); pg.click('.topnav .burger'); pg.wait_for_timeout(400); pg.screenshot(path=f'{OUT}{tag}-35-drawer.png')
        ctx.close()
    b.close()
print('ISSUES', len(issues)); [print(' -', x[:400]) for x in issues]


