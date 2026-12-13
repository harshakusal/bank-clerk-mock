"""Current Affairs suite: Static GK link, Today's Brief, Monthly Capsule (+print CSS), Monthly Marathon (guest gate + signed-in).
Usage: python3 e2e/ca_suite.py [base_url] [outdir]"""
import sys, os, json
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
OUT = sys.argv[2] if len(sys.argv) > 2 else '/workspace/prepnova-casuite-shots/'
os.makedirs(OUT, exist_ok=True)
probs = []; errs = []
def ok(c, m):
    print(('ok   ' if c else 'FAIL ') + m)
    if not c: probs.append(m)
def modal(pg, t=4000):
    try: pg.wait_for_selector('.gate-modal', state='visible', timeout=t); return True
    except Exception: return False
def close(pg):
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    if pg.locator('.gate-modal').count():
        try: pg.locator('.modal-bg').first.click(position={'x': 5, 'y': 5}); pg.wait_for_timeout(200)
        except Exception: pass
def overflow(pg): return pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
NOW = '2026-12-13 10:30:00'
def feed_route(route):
    u = route.request.url
    if 'api.rss2json.com' in u:
        items = [
          {'title': 'RBI keeps repo rate unchanged, raises GDP growth projection for FY27', 'link': 'https://example.com/a', 'pubDate': NOW, 'description': 'The Monetary Policy Committee said inflation is easing.'},
          {'title': 'Supreme Court hears plea on electoral roll revision; Cabinet approves new scheme', 'link': 'https://example.com/b', 'pubDate': NOW, 'description': 'Parliament will take up the Bill next week.'},
          {'title': 'ISRO launches new satellite from Sriharikota', 'link': 'https://example.com/c', 'pubDate': NOW, 'description': 'The rocket placed the satellite in orbit.'},
          {'title': 'India beat Australia in the first T20 cricket match', 'link': 'https://example.com/d', 'pubDate': NOW, 'description': 'Kohli scored a half-century.'},
          {'title': 'Army and Navy hold joint exercise near the border', 'link': 'https://example.com/e', 'pubDate': NOW, 'description': 'Defence ministry statement.'},
          {'title': 'UN Security Council adopts resolution at summit in New York', 'link': 'https://example.com/f', 'pubDate': NOW, 'description': 'China and Russia abstained.'},
          {'title': 'Sensex rallies as rupee gains against dollar after forex reserves data', 'link': 'https://example.com/g', 'pubDate': NOW, 'description': 'Banking stocks led.'},
          {'title': 'Film actor spotted at wedding in viral video', 'link': 'https://example.com/h', 'pubDate': NOW, 'description': 'Celebrity news.'},
          {'title': 'Government notifies new Act on digital payments and banking', 'link': 'https://example.com/i', 'pubDate': NOW, 'description': 'RBI to issue guidelines.'},
        ]
        route.fulfill(status=200, content_type='application/json', headers={'access-control-allow-origin': '*'}, body=json.dumps({'status': 'ok', 'items': items}))
    else: route.continue_()
def feed_fail(route):
    if 'api.rss2json.com' in route.request.url: route.fulfill(status=429, body='busy', headers={'access-control-allow-origin': '*'})
    else: route.continue_()
with sync_playwright() as p:
    b = p.chromium.launch()
    for (w, h, tag) in [(1280, 860, 'desk'), (390, 844, 'mob')]:
        c = b.new_context(viewport={'width': w, 'height': h}, timezone_id='Asia/Kolkata'); c.add_init_script("localStorage.setItem('lp.notrack','1'); localStorage.setItem('lp.guest','1')"); pg = c.new_page()
        pg.on('pageerror', lambda e, t=tag: errs.append(t + ' pageerror: ' + str(e)))
        pg.on('console', lambda m, t=tag: errs.append(t + ' console: ' + m.text) if m.type == 'error' else None)
        pg.route('**/*', feed_route)
        # ---- Static GK link on digest cards
        pg.goto(BASE + '#/skills/current-affairs'); pg.wait_for_selector('[data-ca-card]', timeout=30000)
        n = pg.locator('[data-ca-card]').count(); s = pg.locator('[data-ca-card] [data-ca-static]').count()
        ok(n == 50 and s == 50, f'{tag}: all 50 digest cards show Static GK & Banking Link ({s}/{n})')
        first = pg.locator('[data-ca-card="rbi-dec26"]')
        t = first.inner_text(); ok('Static GK & Banking Link' in t and 'Hilton Young' in t and 'Mumbai' in t, f'{tag}: RBI card static link shows RBI HQ/Est./Hilton Young')
        ok(first.locator('ul').first.locator('li').count() == 3, f'{tag}: card still has exactly 3 key-fact bullets')
        ok(2 <= pg.locator('[data-ca-card="nvs03"] .sl-row').count() <= 3, f'{tag}: ISRO card has 2-3 static facts')
        ok('Bengaluru' in pg.locator('[data-ca-card="nvs03"]').inner_text(), f'{tag}: ISRO card links ISRO HQ Bengaluru')
        pg.screenshot(path=OUT + f'digest-static-{tag}.png')
        # collapsible
        d = first.locator('[data-ca-static]'); d.locator('summary').click(); pg.wait_for_timeout(100)
        ok(d.evaluate('e => !e.open'), f'{tag}: static strip collapses')
        # ---- Today's Brief
        pg.click('[data-ca-tab="brief"]'); pg.wait_for_selector('[data-ca-brief-card]', timeout=15000)
        nb = pg.locator('[data-ca-brief-card]').count(); ok(nb >= 6, f'{tag}: Today\'s Brief shows cards ({nb})')
        ok(pg.locator('[data-ca-updated]').count() == 1 and 'Last updated' in pg.locator('[data-ca-updated]').inner_text(), f'{tag}: Last updated timestamp shown')
        ok(pg.locator('[data-ca-top5] li').count() == 5, f'{tag}: Top 5 to know today')
        for cat in ['Economy & Banking', 'Science & Tech', 'Sports', 'Defence', 'International', 'Polity & National']:
            ok(pg.locator(f'[data-ca-bcat="{cat}"]').count() == 1, f'{tag}: category pill {cat}')
        pg.click('[data-ca-bcat="Sports"]'); pg.wait_for_timeout(150)
        ok(pg.locator('[data-ca-brief-card]').count() == 1 and 'cricket' in pg.locator('[data-ca-brief-card]').first.inner_text().lower(), f'{tag}: Sports pill filters to the cricket story')
        pg.click('[data-ca-bcat="Defence"]'); pg.wait_for_timeout(150)
        ok(pg.locator('[data-ca-brief-card]').count() == 1, f'{tag}: Defence pill -> Army/Navy story')
        pg.click('[data-ca-bcat="All"]')
        ok(not any('Film actor' in x for x in pg.locator('[data-ca-brief-card]').all_inner_texts()), f'{tag}: entertainment noise filtered by Exam-relevant only')
        cached = pg.evaluate("JSON.parse(localStorage.getItem('lp.ca.brief.v2')||'null')"); ok(bool(cached) and len(cached['items']) >= 8 and cached['at'] > 0, f'{tag}: brief cached in localStorage')
        pg.screenshot(path=OUT + f'brief-{tag}.png')
        ok(overflow(pg) <= 1, f'{tag}: Brief no horizontal overflow ({overflow(pg)})')
        # offline/failed feeds -> cached copy still shows
        pg.unroute('**/*'); pg.route('**/*', feed_fail); pg.reload(); pg.wait_for_selector('[data-ca-tab="brief"]'); pg.click('[data-ca-tab="brief"]'); pg.wait_for_timeout(500)
        ok(pg.locator('[data-ca-brief-card]').count() >= 1, f'{tag}: cached brief still renders when feeds fail')
        pg.click('[data-ca-refresh]'); pg.wait_for_timeout(1500)
        ok(pg.locator('[data-ca-brief-card]').count() >= 1 and 'Last updated' in pg.locator('[data-ca-updated]').inner_text(), f'{tag}: failed refresh keeps cached stories + last-updated')
        pg.evaluate("localStorage.removeItem('lp.ca.brief.v2')"); pg.reload(); pg.wait_for_selector('[data-ca-tab="brief"]'); pg.click('[data-ca-tab="brief"]'); pg.wait_for_selector('[data-ca-brief-fallback]', timeout=15000)
        ok(True, f'{tag}: no cache + feeds down -> verified-digest fallback shown')
        pg.unroute('**/*'); pg.route('**/*', feed_route)
        # ---- Monthly Capsule
        pg.reload(); pg.wait_for_selector('[data-ca-card]', timeout=30000)
        pg.click('[data-ca-tab="capsule"]'); pg.wait_for_selector('[data-ca-cap-line]')
        nl = pg.locator('[data-ca-cap-line]').count(); ng = pg.locator('[data-ca-cap-group]').count()
        ok(nl == 50 and ng == 8, f'{tag}: capsule shows 50 one-liners in 8 category groups ({nl}/{ng})')
        ok(pg.locator('[data-ca-cap-line] b').count() >= 100, f'{tag}: one-liners have bolded key figures ({pg.locator("[data-ca-cap-line] b").count()})')
        ok(pg.locator('[data-ca-print]').count() == 1, f'{tag}: Print / Save PDF button present')
        pg.select_option('[data-ca-cap-month]', index=1); pg.wait_for_timeout(150)
        n2 = pg.locator('[data-ca-cap-line]').count(); ok(0 < n2 < 50, f'{tag}: month filter narrows capsule ({n2})')
        pg.select_option('[data-ca-cap-month]', '')
        pg.click('[data-ca-cap-exam="Police"]'); pg.wait_for_timeout(150)
        n3 = pg.locator('[data-ca-cap-line]').count(); ok(0 < n3 < 50, f'{tag}: exam filter Police narrows capsule ({n3})')
        pg.click('[data-ca-cap-exam="All"]')
        pg.screenshot(path=OUT + f'capsule-{tag}.png')
        ok(overflow(pg) <= 1, f'{tag}: Capsule no horizontal overflow ({overflow(pg)})')
        if tag == 'desk':
            pg.emulate_media(media='print'); pg.wait_for_timeout(200)
            vis = lambda sel: pg.evaluate("s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).display !== 'none' }", sel)
            ok(not vis('.side') and not vis('.topnav') and not vis('.guest-bar') and not vis('[data-ca-print]'), 'print: sidebar, top bar, guest banner and print button hidden')
            ok(vis('.capsule-brand') and 'PrepNova' in pg.locator('.capsule-brand').inner_text(), 'print: PrepNova branding header visible')
            ok(vis('[data-ca-sheet]') and not vis('[data-ca-tab="digest"]') and not vis('.ca-page > .page-head'), 'print: only the revision sheet remains (tabs/page head hidden)')
            pg.pdf(path=OUT + 'capsule.pdf', format='A4', print_background=True); ok(os.path.getsize(OUT + 'capsule.pdf') > 5000, 'print: PDF generated (' + str(os.path.getsize(OUT + 'capsule.pdf')) + ' bytes)')
            pg.emulate_media(media='screen')
        # ---- Marathon (guest gate)
        pg.click('[data-ca-tab="quiz"]'); pg.wait_for_selector('[data-ca-marathon]')
        ok(pg.locator('[data-ca-quiz="marathon"] .lock-badge').count() == 1, f'{tag}: guest sees amber lock on Marathon start')
        pg.click('[data-ca-quiz="marathon"]'); ok(modal(pg), f'{tag}: guest Marathon opens sign-up popup'); close(pg)
        ok(pg.locator('[data-ca-runner]').count() == 0, f'{tag}: guest cannot start Marathon')
        ok('25 questions' in pg.locator('[data-ca-mar-info]').inner_text(), f'{tag}: marathon info shows 25 questions')
        pg.screenshot(path=OUT + f'marathon-hub-{tag}.png')
        ok(overflow(pg) <= 1, f'{tag}: Quiz hub no horizontal overflow ({overflow(pg)})')
        pg.click('[data-ca-quiz="preview"]'); pg.wait_for_selector('[data-ca-runner]'); ok(pg.locator('[data-ca-runner] .qcard').count() == 1, f'{tag}: guest preview still 1 free question')
        c.close()
    # ---------- signed-in Marathon ----------
    for (w, h, tag) in [(1280, 860, 'desk'), (390, 844, 'mob')]:
        c = b.new_context(viewport={'width': w, 'height': h}, timezone_id='Asia/Kolkata')
        c.add_init_script("localStorage.setItem('lp.notrack','1'); localStorage.setItem('lp.guest','1'); localStorage.setItem('lp.cloud', JSON.stringify({token:'t', user:{id:'u1', email:'a@b.c', name:'A'}}))")
        pg = c.new_page(); pg.on('pageerror', lambda e, t=tag: errs.append('signed ' + t + ' pageerror: ' + str(e))); pg.on('console', lambda m, t=tag: errs.append('signed ' + t + ' console: ' + m.text) if m.type == 'error' else None)
        pg.route('**/*', feed_route)
        pg.goto(BASE + '#/skills/current-affairs'); pg.wait_for_selector('[data-ca-card]', timeout=30000)
        pg.click('[data-ca-tab="quiz"]'); pg.wait_for_selector('[data-ca-marathon]')
        pg.select_option('[data-ca-mar-cat]', 'Sports'); pg.wait_for_timeout(100)
        ok('all 7 matching' in pg.locator('[data-ca-mar-info]').inner_text(), f'signed {tag}: Sports marathon pool = 7 ({pg.locator("[data-ca-mar-info]").inner_text()})')
        pg.select_option('[data-ca-mar-cat]', '')
        pg.click('[data-ca-mar-size="full"]'); pg.wait_for_timeout(100)
        ok('50 questions' in pg.locator('[data-ca-mar-info]').inner_text(), f'signed {tag}: Full marathon = 50 questions')
        pg.click('[data-ca-mar-size="25"]')
        pg.click('[data-ca-quiz="marathon"]'); pg.wait_for_selector('[data-ca-runner]', timeout=5000)
        ok(pg.locator('[data-ca-runner] .qcard').count() == 25, f'signed {tag}: marathon has 25 questions')
        ok(pg.locator('.gate-modal:visible').count() == 0, f'signed {tag}: no sign-up popup when signed in')
        tm = pg.locator('[data-ca-timer]').inner_text(); ok(tm.startswith('18:') or tm.startswith('19:'), f'signed {tag}: timer shows 18:45 budget ({tm})')
        pg.wait_for_timeout(2200); tm2 = pg.locator('[data-ca-timer]').inner_text(); ok(tm2 != tm, f'signed {tag}: timer counts down ({tm} -> {tm2})')
        for i, qc in enumerate(pg.locator('[data-ca-runner] .qcard').all()):
            if i % 5 != 4: qc.locator('[data-ca-opt]').first.click()   # leave every 5th unanswered
        pg.screenshot(path=OUT + f'marathon-run-{tag}.png')
        ok(pg.locator('[data-ca-submit]').is_enabled(), f'signed {tag}: Marathon can be submitted with skipped questions')
        pg.click('[data-ca-submit]'); pg.wait_for_selector('[data-ca-breakdown]')
        rows = pg.locator('[data-ca-bd-row]').count(); ok(rows >= 3, f'signed {tag}: category accuracy breakdown ({rows} categories)')
        ok(pg.locator('[data-ca-exp]').count() == 25, f'signed {tag}: explanations for all 25')
        ok(pg.locator('[data-ca-score]').count() == 1 and 'skipped' in pg.locator('[data-ca-breakdown]').inner_text(), f'signed {tag}: score + skipped count shown')
        pg.screenshot(path=OUT + f'marathon-result-{tag}.png', full_page=True)
        ok(overflow(pg) <= 1, f'signed {tag}: results no horizontal overflow ({overflow(pg)})')
        # signed-in timed auto-submit: tiny pool of 5, shrink the clock via fake timers
        pg.click('text=Close'); pg.wait_for_selector('[data-ca-marathon]')
        c.close()
    # ---------- timed auto-submit (fake clock) ----------
    c = b.new_context(viewport={'width': 1280, 'height': 860}, timezone_id='Asia/Kolkata')
    c.add_init_script("localStorage.setItem('lp.notrack','1'); localStorage.setItem('lp.guest','1'); localStorage.setItem('lp.cloud', JSON.stringify({token:'t', user:{id:'u1', email:'a@b.c', name:'A'}}))")
    pg = c.new_page(); pg.on('pageerror', lambda e: errs.append('clock pageerror: ' + str(e))); pg.route('**/*', feed_route); pg.clock.install()
    pg.goto(BASE + '#/skills/current-affairs'); pg.wait_for_selector('[data-ca-card]', timeout=30000)
    pg.click('[data-ca-tab="quiz"]'); pg.wait_for_selector('[data-ca-marathon]'); pg.select_option('[data-ca-mar-cat]', 'Sports'); pg.click('[data-ca-quiz="marathon"]'); pg.wait_for_selector('[data-ca-runner]')
    ok(pg.locator('[data-ca-timer]').inner_text() == '05:15', 'clock: Sports marathon (7 Qs) has a 05:15 budget')
    pg.locator('[data-ca-runner] .qcard').first.locator('[data-ca-opt]').first.click(); pg.clock.run_for(7 * 45 * 1000 + 2000)
    try: pg.wait_for_selector('[data-ca-breakdown]', timeout=5000); done = True
    except Exception: done = False
    ok(done, 'clock: Marathon auto-submits when the timer runs out and shows the category breakdown')
    c.close()
    b.close()
# the 429s are the deliberately failing feed mock (browser logs failed subresource loads); real page errors / JS console errors still count
bad = [e for e in errs if 'favicon' not in e.lower() and 'ERR_' not in e and '429' not in e]
print('errors:', bad[:10])
print('PROBLEMS:', len(probs), 'ERRORS:', len(bad))
sys.exit(1 if probs or bad else 0)
