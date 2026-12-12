"""Validate all internal anchor/image paths after route folder renaming; browser rendering is network-free."""
from pathlib import Path
from urllib.parse import urljoin,urlsplit,unquote
from playwright.sync_api import sync_playwright
from browser_smoke import html,ROOT

PAGES={
  'home':'',
  'roadmap':'02-DSA-Roadmap/',
  'lesson':'02-DSA-Roadmap/lessons/',
  'visualizer':'03-Algorithm-Visualizer/',
  'practice':'04-Practice-Problems/',
  'contests':'05-Competitive-Programming/',
  'dashboard':'06-Personal-Dashboard/',
  'resources':'07-Resources-Community/',
}
BASE='https://static.example.test/'
with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
  for width in [1366,390,375,320]:
    errors=[]
    destinations=set()
    for page_name,relative in PAGES.items():
      page=browser.new_page(viewport={'width':width,'height':850})
      page.on('pageerror',lambda err:errors.append(str(err)))
      page.set_content(html(page_name),wait_until='load')
      page.locator('#main h1').first.wait_for(timeout=4000)
      base=urljoin(BASE,relative)
      hrefs=page.locator('a[href]').evaluate_all('(els)=>els.map(e=>e.getAttribute("href"))')
      # Include app-generated image urls (event photography) in route audit.
      imgs=page.locator('img[src]').evaluate_all('(els)=>els.map(e=>e.getAttribute("src"))')
      for href in hrefs+imgs:
        if not href or href.startswith(('#','data:','javascript:','mailto:','tel:')):continue
        full=urljoin(base,href)
        uri=urlsplit(full)
        if uri.netloc!=urlsplit(BASE).netloc:continue
        path=unquote(uri.path).lstrip('/')
        fs=ROOT/path
        if fs.is_dir():fs=fs/'index.html'
        if not fs.is_file() and path.endswith('/'):
          fs=ROOT/path/'index.html'
        assert fs.is_file(),f'BROKEN {page_name} {href} => {path}'
        destinations.add(str(fs.relative_to(ROOT)))
      assert not page.evaluate('document.documentElement.scrollWidth>innerWidth+2'),('overflow',page_name,width)
      page.close()
    assert not errors,errors
    print(f'PASS {len(PAGES)} pages at {width}px: {len(destinations)} verified local link/image targets')
  browser.close()
