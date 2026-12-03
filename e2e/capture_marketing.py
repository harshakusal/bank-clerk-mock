# Captures real screenshots of the app for the landing page (public/shots/*.webp).
import sys, json
from playwright.sync_api import sync_playwright
from PIL import Image
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
RAW = '/workspace/landing-assets/'; OUT = 'public/shots/'
def begin(pg):
    pg.wait_for_selector('.inst, .cbt', timeout=90000)
    if pg.locator('.inst').count():
        pg.click('.inst-foot button:has-text("Next")'); pg.check('.inst-agree input'); pg.click('button:has-text("I am ready to begin")'); pg.wait_for_selector('.cbt')
def answers(pg):
    pg.wait_for_timeout(4500)
    return pg.evaluate("() => { const k = Object.keys(localStorage).find(k => k.endsWith('.inprogress')); return JSON.parse(localStorage.getItem(k)).paper.questions.map(q => q.ans); }")
def play(pg, n, good=0.8, mark=()):
    ans = answers(pg)
    for i in range(min(n, len(ans))):
        k = ans[i] if (i * 7 % 10) < good * 10 else (ans[i] + 1) % 4
        pg.clock.run_for(18000 + (i * 7919) % 30000)
        pg.locator('.opt').nth(k).click()
        if i in mark: pg.click('.cbt-actions button:has-text("Mark")')
        else: pg.click('.cbt-actions button:has-text("Save")')
        pg.wait_for_timeout(80)
def webp(name, w):
    im = Image.open(RAW + name + '.png').convert('RGB'); h = round(im.height * w / im.width)
    im.resize((w, h), Image.LANCZOS).save(OUT + name + '.webp', 'WEBP', quality=78, method=6)
with sync_playwright() as p:
    b = p.chromium.launch()
    for mode, vp, dpr in [('d', {'width': 1280, 'height': 800}, 1.5), ('m', {'width': 390, 'height': 844}, 2)]:
        cx = b.new_context(viewport=vp, device_scale_factor=dpr); pg = cx.new_page(); pg.clock.install()
        pg.goto(BASE); pg.evaluate("localStorage.setItem('lp.guest','1'); sessionStorage.setItem('lp.welcome.closed','1'); localStorage.setItem('lp.challenge.name','Harsha')"); pg.reload(); pg.wait_for_selector('text=Quick 10-Q test')
        # a real test, played well, to get a meaningful report
        pg.goto(BASE + '#/exam/ssc-cgl-t1'); pg.click('button:has-text("Mini mock")'); begin(pg)
        play(pg, 20, 0.8, mark=(3, 9))
        pg.click('.cbt-secs button >> nth=0') if mode == 'd' else None
        pg.wait_for_timeout(300)
        if mode == 'd': pg.locator('.pq').nth(4).click(); pg.wait_for_timeout(300)
        pg.screenshot(path=RAW + mode + '-cbt.png')
        if mode == 'm':
            pg.click('.pal-btn'); pg.wait_for_timeout(450); pg.screenshot(path=RAW + 'm-palette.png')
        if mode == 'd' and pg.locator('.pal-btn').is_visible(): pg.click('.pal-btn'); pg.wait_for_timeout(400)
        pg.click('.cbt-side button:has-text("Submit")'); pg.click('.modal button:has-text("Submit")'); pg.wait_for_selector('text=Section-wise', timeout=30000); pg.wait_for_timeout(1200)
        pg.screenshot(path=RAW + mode + '-report.png')
        if mode == 'd':
            pg.click('button:has-text("Challenge a friend")'); pg.wait_for_selector('.modal input')
            if pg.locator('text=Create challenge link').count(): pg.fill('.modal input', 'Harsha'); pg.click('button:has-text("Create challenge link")'); pg.wait_for_selector('.modal input[readonly]')
            link = pg.input_value('.modal input[readonly]'); pg.wait_for_timeout(300); pg.screenshot(path=RAW + 'd-share.png'); pg.keyboard.press('Escape')
            fx = b.new_context(viewport=vp, device_scale_factor=dpr); f = fx.new_page(); f.clock.install()
            f.goto(BASE); f.evaluate("sessionStorage.setItem('lp.welcome.closed','1')"); f.goto(link); f.wait_for_selector('text=Accept challenge', timeout=30000); f.wait_for_timeout(400); f.screenshot(path=RAW + 'd-challenge-open.png')
            f.click('button:has-text("Accept challenge")'); f.wait_for_selector('.inst'); f.click('.inst-foot button:has-text("Next")'); f.fill('.inst input.input', 'Ravi'); f.check('.inst-agree input'); f.click('button:has-text("I am ready to begin")'); f.wait_for_selector('.cbt')
            play(f, 22, 0.7); f.click('.cbt-side button:has-text("Submit")'); f.click('.modal button:has-text("Submit")'); f.wait_for_selector('.h2h', timeout=30000); f.wait_for_timeout(800)
            f.locator('.h2h').scroll_into_view_if_needed(); f.evaluate('scrollBy(0, -90)'); f.wait_for_timeout(300); f.screenshot(path=RAW + 'd-h2h.png'); fx.close()
            pg.goto(BASE + '#/build'); pg.wait_for_selector('h1'); pg.wait_for_timeout(700); pg.screenshot(path=RAW + 'd-custom.png')
            pg.goto(BASE + '#/create'); pg.wait_for_selector('text=Create your own exam'); pg.fill('input[placeholder^="e.g. Infosys"]', 'TCS NQT practice'); pg.click('.wizard-nav button:has-text("Next")')
            pg.fill('.sec-card input >> nth=0', 'Numerical Ability'); pg.click('.sec-card .chip >> nth=0'); pg.click('.sec-card .chip >> nth=2'); pg.click('button:has-text("Add section")'); pg.fill('.sec-card >> nth=1 >> input >> nth=0', 'Verbal Ability'); pg.select_option('.sec-card >> nth=1 >> select', 'english'); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(400)
            pg.screenshot(path=RAW + 'd-create.png')
        pg.goto(BASE + '#/home'); pg.wait_for_selector('text=Quick 10-Q test'); pg.wait_for_timeout(800); pg.screenshot(path=RAW + mode + '-dashboard.png')
        if mode == 'd':
            for name, route, sel in [('ai', 'ai', 'h1'), ('tutor', 'tutor', 'h1'), ('pyq', 'exam/ssc-cgl-t1', '#pyq'), ('analytics', 'analytics', 'h1'), ('catalog', 'exams', 'h1')]:
                pg.goto(BASE + '#/' + route); pg.wait_for_selector(sel); pg.wait_for_timeout(900); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(200)
                if name == 'pyq': pg.locator('#pyq').scroll_into_view_if_needed(); pg.evaluate('scrollBy(0, 120)'); pg.wait_for_timeout(300)
                pg.screenshot(path=RAW + 'd-' + name + '.png')
            # challenge head-to-head: friend takes the same test
            pg.goto(BASE + '#/challenges'); pg.wait_for_timeout(300)
        cx.close()
    b.close()
for n in ['d-share', 'd-challenge-open', 'd-h2h', 'd-custom', 'd-cbt', 'd-report', 'd-dashboard', 'd-ai', 'd-tutor', 'd-create', 'd-pyq', 'd-analytics', 'd-catalog']: webp(n, 1200)
for n in ['m-cbt', 'm-report', 'm-dashboard', 'm-palette']: webp(n, 520)
print('ok')
