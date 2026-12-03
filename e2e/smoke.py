import sys, time, re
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
OUT = sys.argv[2] if len(sys.argv) > 2 else '/workspace/exam-platform-shots-v2/'
errors = []
def shot(page, name, full=False):
    page.wait_for_timeout(700); page.screenshot(path=OUT + name + '.png', full_page=full); print('shot', name)
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 1440, 'height': 900}, device_scale_factor=1)
    page = ctx.new_page()
    page.on('console', lambda m: errors.append(f'{m.type}: {m.text}') if m.type == 'error' else None)
    page.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
    page.goto(BASE); page.wait_for_selector('text=Start free'); shot(page, '01-landing', True)
    page.click('text=Sign up free >> nth=0'); page.wait_for_selector('input[name=name]')
    page.fill('input[name=name]', 'Harsha Test'); page.fill('input[name=email]', 'harsha@test.dev'); page.fill('input[name=password]', 'secret123')
    shot(page, '02-register')
    page.click('button:has-text("Create account")'); page.wait_for_selector('text=Quick 10-Q test'); shot(page, '03-dashboard-empty', True)
    page.goto(BASE + '#/exams'); page.wait_for_selector('text=Exam catalog'); shot(page, '04-catalog')
    page.fill('input[placeholder^="Search exams"]', 'cgl'); page.wait_for_timeout(300); shot(page, '05-catalog-search')
    page.goto(BASE + '#/exam/ssc-cgl-t1'); page.wait_for_timeout(800)
    if page.locator('text=Exam not found').count():
        page.goto(BASE + '#/exams'); page.click('.exam-card >> nth=12')
    page.wait_for_selector('text=Full mock'); shot(page, '06-exam-page')
    page.click('button:has-text("Mini mock")'); begin(page, 60000); shot(page, '07-cbt')
    n = page.locator('.pq').count()
    for i in range(8):
        page.locator('.opt').nth(i % 4).click(); 
        if i == 3: page.click('button:has-text("Mark & next")')
        else: page.click('button:has-text("Save & next")')
    shot(page, '08-cbt-palette')
    page.click('.cbt-side button:has-text("Submit")'); page.wait_for_selector('.modal'); shot(page, '09-submit-modal')
    page.click('.modal button:has-text("Submit")'); page.wait_for_selector('text=Section-wise', timeout=30000); shot(page, '10-report-overview', True)
    for tab, name in [('Topics & subtopics', '11-report-topics'), ('Time analysis', '12-report-time'), ('Weak areas & plan', '13-report-plan'), ('Solutions', '14-report-solutions')]:
        page.click(f'.tabs button:has-text("{tab}")'); shot(page, name, True)
    page.goto(BASE + '#/build'); page.wait_for_selector('text=Custom test builder'); shot(page, '15-builder', True)
    page.goto(BASE + '#/topic/quant/Percentages'); page.wait_for_selector('text=Worked examples'); page.wait_for_timeout(1500); shot(page, '16-topic-learn', True)
    page.click('.lpc .step >> nth=1'); page.wait_for_timeout(300); page.click('button:has-text("Graded")'); begin(page, 60000)
    for i in range(3):
        page.locator('.opt').nth(1).click(); page.click('button:has-text("Check answer")'); 
        if i < 2: page.click('.cbt-actions button:has-text("Next")')
    shot(page, '17-practice-feedback')
    page.click('.cbt-side button:has-text("Submit")'); page.click('.modal button:has-text("Submit")'); page.wait_for_selector('text=Section-wise', timeout=30000)
    page.goto(BASE + '#/topic/quant/Percentages?tab=conquer'); page.wait_for_selector('text=Mastery test'); shot(page, '18-conquer')
    page.goto(BASE + '#/exam/ibps-rrb-clerk-pre'); page.wait_for_selector('text=Full mock'); page.click('button:has-text("Full mock")'); begin(page, 90000); shot(page, '19-rrb-clerk-cbt')
    page.click('.cbt-side button:has-text("Submit section")'); page.click('.modal button:has-text("Next section")'); page.wait_for_timeout(500); shot(page, '20-rrb-section2')
    page.click('.cbt-side button:has-text("Submit")'); page.click('.modal button:has-text("Submit")'); page.wait_for_selector('text=Section-wise', timeout=30000)
    page.goto(BASE + '#/analytics'); page.wait_for_selector('text=Score trend'); shot(page, '21-analytics', True)
    page.click('.tabs button:has-text("Mastery map")'); shot(page, '22-mastery-map', True)
    page.goto(BASE + '#/home'); page.wait_for_selector('text=Recent attempts'); shot(page, '23-dashboard', True)
    page.goto(BASE + '#/learn'); page.wait_for_selector('text=Learn · Practice · Conquer'); shot(page, '24-learn', True)
    page.goto(BASE + '#/ai'); page.wait_for_selector('text=Prompt-to-test'); shot(page, '25-ai-studio', True)
    page.goto(BASE + '#/skills'); page.wait_for_selector('h1:has-text("Skills hub")'); shot(page, '26-skills', True)
    page.goto(BASE + '#/skills/typing'); page.wait_for_selector('textarea'); page.locator('textarea').type('Consistent preparation matters more than long hours. A student', delay=20); shot(page, '27-typing')
    page.goto(BASE + '#/tutor'); page.wait_for_selector('text=Choose a role-play'); shot(page, '28-tutor', True)
    page.goto(BASE + '#/resume'); page.wait_for_selector('text=Your resume')
    page.fill('textarea[placeholder^="…or paste"]', 'Harsha Vardhan\nharsha@example.com | +91 9000000000 | linkedin.com/in/harsha\nSummary\nFull-stack developer with 3 years of experience.\nExperience\nSoftware Engineer, Acme (2023-2026)\n• Built REST APIs in Node.js serving 50,000 users\n• Reduced page load time by 40% using React code splitting\n• Responsible for deployments\nEducation\nB.Tech, IIIT 2022\nSkills\nReact, Node.js, MongoDB, AWS, Docker\nProjects\nMock test platform with React')
    page.fill('textarea[placeholder^="Paste the job"]', 'We need a Node.js backend engineer with TypeScript, PostgreSQL, Kafka, Docker, Kubernetes, AWS and REST API experience. React is a plus.')
    page.wait_for_timeout(400); shot(page, '29-resume-ats', True)
    page.click('.tabs button:has-text("Builder")'); shot(page, '30-resume-builder')
    page.goto(BASE + '#/skills/current-affairs'); page.wait_for_timeout(6000); shot(page, '31-current-affairs')
    page.goto(BASE + '#/skills/communication'); page.wait_for_selector('h1:has-text("Communication")'); shot(page, '32-communication')
    page.goto(BASE + '#/settings'); page.wait_for_selector('text=AI provider'); shot(page, '33-settings', True)
    page.evaluate("localStorage.setItem('lp.settings', JSON.stringify({theme:'dark', aiProvider:'pollinations', fontScale:1}))"); page.goto(BASE + '#/home'); page.reload(); page.wait_for_selector('text=Recent attempts'); shot(page, '34-dashboard-dark')
    page.goto(BASE + '#/report/' + page.evaluate("JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>k.endsWith('.sum')))).slice(-1)[0].id")); page.wait_for_selector('text=Section-wise'); shot(page, '35-report-dark')
    m = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    mp = m.new_page(); mp.on('pageerror', lambda e: errors.append('m-pageerror: ' + str(e)))
    mp.goto(BASE); mp.wait_for_selector('text=Start free'); shot(mp, '36-mobile-landing')
    mp.click('text=Try as guest'); mp.wait_for_selector('text=Quick 10-Q test'); shot(mp, '37-mobile-dashboard')
    mp.click('button:has-text("Quick 10-Q test")'); begin(mp, 60000); shot(mp, '38-mobile-cbt')
    mp.goto(BASE + 'classic.html'); mp.wait_for_timeout(2500); shot(mp, '39-classic-mobile')
    b.close()
print('ERRORS:', len(errors)); [print(' ', e[:300]) for e in errors]


