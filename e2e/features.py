import sys, json
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
O = '/workspace/exam-platform-shots-v2/'; M = O + 'mobile/'
errors = []
def begin(pg, shot=None, name=None):
    pg.wait_for_selector('.inst, .cbt', timeout=90000)
    if pg.locator('.inst').count():
        if shot: pg.screenshot(path=shot)
        pg.click('.inst-foot button:has-text("Next")'); pg.wait_for_timeout(200)
        if shot: pg.screenshot(path=shot.replace('.png', '-2.png'), full_page=True)
        if name: pg.fill('.inst input.input', name)
        pg.check('.inst-agree input'); pg.click('button:has-text("I am ready to begin")'); pg.wait_for_selector('.cbt', timeout=10000)
def paper_sig(pg):
    pg.wait_for_timeout(4600)
    s = pg.evaluate("() => { const k = Object.keys(localStorage).find(k => k.endsWith('.inprogress')); const p = JSON.parse(localStorage.getItem(k)).paper; return p.questions.map(q => q.q + ' || ' + q.opts.join(' / ') + ' || ' + q.ans); }")
    return s
def guest(ctx):
    pg = ctx.new_page(); pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto(BASE); pg.evaluate("localStorage.setItem('lp.guest','1')"); pg.reload(); pg.wait_for_selector('text=Quick 10-Q test'); return pg
def answer_and_submit(pg, k):
    for i in range(k):
        pg.locator('.opt').nth(i % 4).click(); pg.click('.cbt-actions button:has-text("Save")'); pg.wait_for_timeout(120)
    if pg.locator('.pal-btn').is_visible(): pg.click('.pal-btn'); pg.wait_for_timeout(400)
    pg.click('.cbt-side button:has-text("Submit")')
    pg.click('.modal button:has-text("Submit")'); pg.wait_for_selector('text=Section-wise', timeout=30000)

with sync_playwright() as p:
    b = p.chromium.launch()
    # ---- challenger (desktop) ----
    c1 = b.new_context(viewport={'width': 1280, 'height': 800}); a = guest(c1)
    a.goto(BASE + '#/exam/ssc-cgl-t1'); a.wait_for_selector('#pyq'); a.locator('#pyq').scroll_into_view_if_needed(); a.screenshot(path=O + '50-pyq.png', full_page=True)
    a.click('button:has-text("Mini mock")'); begin(a, shot=O + '51-instructions.png')
    a.screenshot(path=O + '52-cbt-real.png'); sig_a = paper_sig(a)
    answer_and_submit(a, 4)
    a.click('button:has-text("Challenge a friend")'); a.wait_for_selector('.modal input')
    if a.locator('text=Create challenge link').count(): a.fill('.modal input', 'Harsha'); a.click('button:has-text("Create challenge link")'); a.wait_for_selector('.modal input[readonly]')
    link = a.input_value('.modal input[readonly]'); a.screenshot(path=O + '53-challenge-share.png')
    print('link length', len(link))
    # ---- two friends, separate browsers ----
    sigs = []
    for i, (vp, nm) in enumerate([({'width': 390, 'height': 844}, 'Ravi'), ({'width': 1280, 'height': 800}, 'Sita')]):
        cx = b.new_context(viewport=vp); f = cx.new_page(); f.on('pageerror', lambda e: errors.append(str(e)))
        f.goto(link); f.wait_for_selector('text=Accept challenge', timeout=30000)
        if i == 0: f.screenshot(path=M + '390-53-challenge-open.png')
        else: f.screenshot(path=O + '54-challenge-open.png')
        f.click('button:has-text("Accept challenge")'); begin(f, shot=(M + '390-54-instructions-name.png') if i == 0 else None, name=nm)
        sigs.append(paper_sig(f))
        if i == 0:
            answer_and_submit(f, 6); f.wait_for_selector('.h2h'); f.locator('.h2h').scroll_into_view_if_needed(); f.screenshot(path=M + '390-55-head-to-head.png')
            if not f.locator('button:has-text("Challenge back")').count(): errors.append('no Challenge back button')
            f.goto(BASE + '#/challenges'); f.wait_for_selector('text=My challenges'); f.screenshot(path=M + '390-56-my-challenges.png')
        cx.close()
    same = all(s == sig_a for s in sigs)
    print('identical questions across challenger + 2 friends:', same, len(sig_a), 'questions')
    if not same: errors.append('challenge papers differ')
    # ---- create-your-own-exam wizard ----
    a.goto(BASE + '#/create'); a.wait_for_selector('text=Create your own exam')
    a.fill('input[placeholder^="e.g. Infosys"]', 'Infosys placement test'); a.fill('textarea', '- **No calculators**\n- Read carefully')
    a.click('button:has-text("Per section (locked)")'); a.screenshot(path=O + '60-create-basics.png', full_page=True)
    a.click('.wizard-nav button:has-text("Next")')
    a.fill('.sec-card input >> nth=0', 'Aptitude'); a.fill('.sec-card input[type=number] >> nth=0', '5'); a.fill('.sec-card input[type=number] >> nth=1', '6')
    a.click('.sec-card .chip >> nth=0'); a.click('button:has-text("Add section")'); a.fill('.sec-card >> nth=1 >> input >> nth=0', 'Verbal'); a.fill('.sec-card >> nth=1 >> input[type=number] >> nth=0', '3')
    a.select_option('.sec-card >> nth=1 >> select', 'english'); a.click('.sec-card >> nth=1 >> button:has-text("All topics")')
    a.screenshot(path=O + '61-create-sections.png', full_page=True)
    a.click('.wizard-nav button:has-text("Next")')
    a.fill('textarea', 'Q. What is 12 x 12?\nA) 124\nB) 144\nC) 142\nD) 154\nAnswer: B\nExplanation: 12 squared is 144'); a.click('button:has-text("Add questions")'); a.wait_for_timeout(300)
    a.screenshot(path=O + '62-create-own.png', full_page=True)
    a.click('.wizard-nav button:has-text("Next")'); a.wait_for_timeout(300); a.screenshot(path=O + '63-create-review.png', full_page=True)
    a.click('button:has-text("Start now")'); begin(a, shot=O + '64-custom-instructions.png')
    sig_c = paper_sig(a)
    if len(sig_c) != 8 or not any('12 x 12' in s for s in sig_c): errors.append('custom exam paper wrong: %d' % len(sig_c))
    if not all(len(s.split(' || ')[1].split(' / ')) == 4 for s in sig_c): errors.append('custom exam option count')
    a.screenshot(path=O + '65-custom-cbt.png')
    a.click('button:has-text("Save & exit")') if False else None
    a.evaluate("localStorage.removeItem(Object.keys(localStorage).find(k => k.endsWith('.inprogress')))")
    a.goto(BASE + '#/my-exams'); a.reload(); a.wait_for_selector('text=Infosys placement test'); a.screenshot(path=O + '66-my-exams.png')
    # shared exam link opens in a fresh browser
    cfg = a.evaluate("async () => { const m = await import('/src/p/share.ts').catch(() => null); return null }")
    # ---- calculator on GATE ----
    a.goto(BASE + '#/exam/gate-cs'); a.wait_for_selector('text=Mini mock'); a.click('button:has-text("Mini mock")'); begin(a)
    a.click('button[aria-label="Calculator"]'); a.fill('.calc input', 'sqrt(144)+2^3'); a.click('.calc button:has-text("=")'); a.wait_for_timeout(200)
    r = a.inner_text('.calc-res'); print('calc', r)
    if r.strip() != '20': errors.append('calculator result ' + r)
    a.screenshot(path=O + '67-gate-calculator.png')
    # IBPS: 5 options
    a.evaluate("localStorage.removeItem(Object.keys(localStorage).find(k => k.endsWith('.inprogress')))")
    a.goto(BASE + '#/exam/ibps-po-pre'); a.reload(); a.wait_for_selector('text=Mini mock'); a.click('button:has-text("Mini mock")'); begin(a)
    n5 = a.locator('.opt').count(); print('IBPS options', n5)
    if n5 != 5: errors.append('IBPS options %d' % n5)
    b.close()
print('ERRORS', len(errors)); [print(' -', e) for e in errors[:10]]
