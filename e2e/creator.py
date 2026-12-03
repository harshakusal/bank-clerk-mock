import sys
from playwright.sync_api import sync_playwright
B='http://localhost:4173/'; O='/workspace/exam-platform-shots-v2/'
with sync_playwright() as p:
    br=p.chromium.launch()
    for name,vp,dir in [('desk',{'width':1280,'height':800},O),('390',{'width':390,'height':844},O+'mobile/'),('360',{'width':360,'height':740},O+'mobile/')]:
        pg=br.new_page(viewport=vp)
        pg.goto(B+'#/contact'); pg.wait_for_selector('h1:has-text("About & contact")'); pg.wait_for_timeout(400)
        pg.screenshot(path=dir+f'{name}-40-contact-public.png' if name!='desk' else dir+'40-contact-public.png', full_page=True)
        pg.goto(B); pg.evaluate("localStorage.setItem('lp.guest','1')"); pg.goto(B+'#/home'); pg.reload(); pg.wait_for_selector('.welcome-card'); pg.wait_for_timeout(500)
        sw=pg.evaluate('document.documentElement.scrollWidth'); print(name,'scrollWidth',sw,vp['width'])
        pg.screenshot(path=(dir+f'{name}-41-welcome.png') if name!='desk' else dir+'41-welcome.png')
        pg.goto(B+'#/contact'); pg.wait_for_selector('h1:has-text("About & contact")'); pg.wait_for_timeout(400)
        print(name,'contact sw',pg.evaluate('document.documentElement.scrollWidth'))
        pg.screenshot(path=(dir+f'{name}-42-contact.png') if name!='desk' else dir+'42-contact.png', full_page=True)
        pg.goto(B+'#/home'); pg.wait_for_timeout(300); pg.click('button[aria-label="Close welcome"]'); pg.reload(); pg.wait_for_timeout(800)
        print(name,'welcome after close+reload:',pg.locator('.welcome-card').count())
    br.close()
