# Full-page landing screenshots at desktop, 390 and 360, plus overflow / tap-target checks.
import sys
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:4173/'
O = '/workspace/exam-platform-shots-v2/landing/'
errs = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, vp in [('desktop-1440', {'width': 1440, 'height': 900}), ('mobile-390', {'width': 390, 'height': 844}), ('mobile-360', {'width': 360, 'height': 740}), ('tablet-820', {'width': 820, 'height': 1180})]:
        pg = b.new_page(viewport=vp, device_scale_factor=1 if name.startswith('desktop') else 2)
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.goto(BASE); pg.wait_for_selector('.lp-hero'); pg.wait_for_timeout(600)
        pg.screenshot(path=O + name + '-hero.png')
        h = pg.evaluate('document.body.scrollHeight')
        for y in range(0, h + 900, 500): pg.evaluate(f'scrollTo(0,{y})'); pg.wait_for_timeout(110)
        pg.wait_for_timeout(1500); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(400)
        pg.evaluate("document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading='eager')"); pg.wait_for_timeout(800)
        pg.screenshot(path=O + name + '-full.png', full_page=True)
        ov = pg.evaluate('document.documentElement.scrollWidth - innerWidth')
        if ov > 0: errs.append(f'{name}: horizontal overflow {ov}px')
        if not name.startswith('desktop'):
            small = pg.evaluate("""() => [...document.querySelectorAll('.lp button, .lp a, .lp input')].filter(e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width && cs.visibility !== 'hidden' && r.height < 36 && !e.closest('.lp-marquee'); }).map(e => (e.textContent || e.placeholder || '').trim().slice(0, 30) + ':' + Math.round(e.getBoundingClientRect().height)).slice(0, 10)""")
            if small: errs.append(f'{name}: small targets {small}')
        broken = pg.evaluate("[...document.images].filter(i => i.complete && !i.naturalWidth).map(i => i.src)")
        if broken: errs.append(f'{name}: broken images {broken}')
        pg.close()
    # dark mode hero + creator check
    pg = b.new_page(viewport={'width': 1440, 'height': 900}); pg.goto(BASE); pg.evaluate("document.documentElement.setAttribute('data-theme','dark')"); pg.wait_for_timeout(300)
    pg.locator('#about').scroll_into_view_if_needed(); pg.wait_for_timeout(900); pg.screenshot(path=O + 'desktop-dark-about.png')
    b.close()
print('errors:', errs or 'none')
