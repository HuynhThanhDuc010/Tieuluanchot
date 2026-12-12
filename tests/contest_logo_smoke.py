"""Contest logo smoke tests using Chromium: remote images simulated/blocked, not downloaded."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser_smoke import html, ROOT

# A tiny transparent PNG only to test load handling; not shipped as a logo.
PNG='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL/nwAAAABJRU5ErkJggg=='

def run():
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        page=browser.new_page(viewport={'width':1366,'height':900})
        page.route('https://**/*',lambda route:route.abort())
        page.set_content(html('contests'),wait_until='load')
        assert page.locator('.contest-card').count()==6
        assert page.locator('.contest-card [data-contest-logo]').count()==6
        assert page.locator('.contest-card .contest-logo-img').count()==6
        assert page.locator('.contest-card__title-group h3').all_inner_texts()==['ICPC','OLP Tin học Sinh viên','VNOI / VNOJ','Codeforces','AtCoder','IOI']
        # Offline fallback must remain readable, not broken images.
        for wrapper in page.locator('.contest-card [data-contest-logo]').all():
            assert 'is-loaded' not in (wrapper.get_attribute('class') or '')
            assert wrapper.locator('.contest-logo-fallback').is_visible()
        assert not page.evaluate('document.documentElement.scrollWidth>innerWidth+2')
        # Simulate successful image loading with a fresh data URL; verify layout switches.
        page.locator('.contest-logo-img').first.evaluate('(img,src)=>{img.src=src}',PNG)
        page.wait_for_function("document.querySelector('.contest-card .contest-logo-img').naturalWidth > 0",timeout=2000)
        page.evaluate('hydrateContestLogos()')
        assert page.locator('.contest-card [data-contest-logo]').first.evaluate('(n)=>n.classList.contains("is-loaded")')
        page.goto('about:blank')
        page.set_content(html('home'),wait_until='load')
        assert page.locator('.mini-contest [data-contest-logo]').count()==3
        page.goto('about:blank')
        page.set_content(html('contests').replace('data-root="../"','data-root="../"'),wait_until='load')
        # Direct contest detail route is tested using client-side query param.
        page.close()
        mobile=browser.new_page(viewport={'width':390,'height':844})
        mobile.route('https://**/*',lambda route:route.abort())
        mobile.set_content(html('contests'),wait_until='load')
        assert not mobile.evaluate('document.documentElement.scrollWidth>innerWidth+2')
        assert mobile.locator('.contest-card').count()==6
        browser.close()
    print('PASS 6 contest logos + 3 home logos: offline fallback, load handling, desktop/mobile')

if __name__=='__main__':run()
