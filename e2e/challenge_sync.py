# Challenger + 2 friends in separate browsers; results sync via the live API into "Sent by me".
import sys, re
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
O = '/workspace/exam-platform-shots-v2/challenges/'
errs = []
def begin(pg, name=None):
    pg.wait_for_selector('.inst', timeout=90000); pg.click('.inst-foot button:has-text("Next")')
    if name: pg.fill('.inst input.input', name)
    pg.check('.inst-agree input'); pg.click('button:has-text("I am ready to begin")'); pg.wait_for_selector('.cbt')
def sig(pg):
    pg.wait_for_timeout(4600)
    return pg.evaluate("() => { const k = Object.keys(localStorage).find(k => k.endsWith('.inprogress')); return JSON.parse(localStorage.getItem(k)).paper.questions.map(q => q.q + '|' + q.ans); }")
def play(pg, good):
    ans = [int(x.split('|')[-1]) for x in sig(pg)]
    for i, a in enumerate(ans):
        pg.clock.run_for(15000 + (i * 7919) % 25000)
        pg.locator('.opt').nth(a if (i * 7 % 10) < good * 10 else (a + 1) % 4).click(); pg.click('.cbt-actions button:has-text("Save")'); pg.wait_for_timeout(60)
    pg.wait_for_timeout(300)
    if not pg.locator('.modal button:has-text("Submit")').count():
        if pg.locator('.pal-btn').is_visible(): pg.click('.pal-btn'); pg.wait_for_timeout(400)
        pg.click('.cbt-side button:has-text("Submit")')
    pg.click('.modal button:has-text("Submit")'); pg.wait_for_selector('text=Section-wise', timeout=30000)
    return ans
with sync_playwright() as p:
    b = p.chromium.launch()
    ca = b.new_context(viewport={'width': 1280, 'height': 860}); a = ca.new_page(); a.clock.install(); a.on('pageerror', lambda e: errs.append('A ' + str(e)))
    a.goto(BASE); a.evaluate("localStorage.setItem('lp.guest','1'); localStorage.setItem('lp.challenge.name','Harsha'); sessionStorage.setItem('lp.welcome.closed','1')"); a.reload(); a.wait_for_selector('text=Quick 10-Q test')
    a.goto(BASE + '#/exam/ssc-cgl-t1'); a.click('button:has-text("Mini mock")'); begin(a); qa = play(a, 0.7)
    a.click('button:has-text("Challenge a friend")'); a.wait_for_selector('.modal input[readonly]', timeout=20000); a.wait_for_timeout(300)
    link = a.input_value('.modal input[readonly]'); a.screenshot(path=O + '01-share-modal.png'); print('link:', link)
    if '?id=' not in link: errs.append('link is not a server link: ' + link[:80])
    a.keyboard.press('Escape')
    sigs = []
    for i, (vp, nm, good) in enumerate([({'width': 390, 'height': 844}, 'Ravi', 0.9), ({'width': 1280, 'height': 860}, 'Sita', 0.5)]):
        cx = b.new_context(viewport=vp, device_scale_factor=2 if i == 0 else 1); f = cx.new_page(); f.clock.install(); f.on('pageerror', lambda e: errs.append(nm + ' ' + str(e)))
        f.goto(link); f.wait_for_selector('text=Accept challenge', timeout=30000); f.wait_for_timeout(500)
        f.screenshot(path=O + f'0{2 + i * 3}-{nm.lower()}-open.png')
        f.click('button:has-text("Accept challenge")'); begin(f, nm); sigs.append(sig(f)); play(f, good)
        f.wait_for_selector('.table.lb', timeout=30000); f.wait_for_timeout(500); f.locator('.table.lb').scroll_into_view_if_needed(); f.evaluate('scrollBy(0, 120)'); f.wait_for_timeout(300)
        f.screenshot(path=O + f'0{3 + i * 3}-{nm.lower()}-leaderboard.png')
        f.goto(BASE + '#/challenges'); f.click('button:has-text("Received")'); f.wait_for_timeout(600); f.screenshot(path=O + f'0{4 + i * 3}-{nm.lower()}-received.png')
        cx.close()
    print('identical questions:', all(s == sigs[0] for s in sigs), len(sigs[0]))
    if not all(s == sigs[0] for s in sigs): errs.append('papers differ between friends')
    a.goto(BASE + '#/challenges'); a.wait_for_selector('text=Sent by me'); a.wait_for_selector('text=Live from the server', timeout=20000); a.wait_for_timeout(600)
    names = a.locator('.ch-item').first.locator('.table.lb tbody tr').all_inner_texts(); print('challenger sees:', [re.sub(r'\s+', ' ', n) for n in names])
    if not (any('Ravi' in n for n in names) and any('Sita' in n for n in names) and any('Harsha' in n for n in names)): errs.append('challenger leaderboard missing names')
    a.screenshot(path=O + '08-challenger-sent-by-me.png', full_page=True)
    m = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2); mp = m.new_page()
    mp.goto(BASE); mp.evaluate("localStorage.setItem('lp.guest','1'); sessionStorage.setItem('lp.welcome.closed','1')")
    for k in ['lp.challenges', 'lp.cid']: mp.evaluate(f"localStorage.setItem('{k}', {a.evaluate(f'JSON.stringify(localStorage.getItem(\"{k}\"))')})")
    mp.goto(BASE + '#/challenges'); mp.reload(); mp.wait_for_selector('text=Live from the server', timeout=20000); mp.wait_for_timeout(500); mp.screenshot(path=O + '09-challenger-sent-by-me-390.png', full_page=True)
    b.close()
print('errors:', errs or 'none')
