"""Browser regression for the full-photo contest banner. Embeds assets to avoid localhost network restrictions."""
from pathlib import Path
import re, base64
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parent.parent
js_files=['assets/js/content.js','assets/js/algorithms/common.js','assets/js/algorithms/sorting.js','assets/js/algorithms/searching.js','assets/js/algorithms/array-techniques.js','assets/js/algorithms/structures.js','assets/js/algorithms/index.js','assets/js/visualizers/engine.js','assets/js/visualizers/renderers.js','assets/js/practice-hub.js','assets/js/progress.js','assets/js/app.js']
bundle='\n'.join(re.sub(r'^import .*?;\s*$', '', (ROOT/f).read_text(encoding='utf-8'), flags=re.M).replace('export ','') for f in js_files)
# Asset URLs are replaced only in the test harness, using identical uploaded photo bytes.
bundle=bundle.replace("url('assets/images/contests/moments/'+p.file)","window.__photoData[p.file]")
images={
 'icpc-mien-nam-2026-thi-dau.jpg': 'data:image/jpeg;base64,'+base64.b64encode((ROOT/'assets/images/contests/moments/icpc-mien-nam-2026-thi-dau.jpg').read_bytes()).decode(),
 'icpc-mien-nam-2026-ky-niem.jpg': 'data:image/jpeg;base64,'+base64.b64encode((ROOT/'assets/images/contests/moments/icpc-mien-nam-2026-ky-niem.jpg').read_bytes()).decode()
}
import json
html=(ROOT/'05-Competitive-Programming/index.html').read_text(encoding='utf-8')
css='\n'.join((ROOT/f).read_text(encoding='utf-8') for f in ['assets/css/tokens.css','assets/css/styles.css'])
html=re.sub(r'<link rel="stylesheet" href="[^"]+"\s*/>', '',html)
html=html.replace('</head>',f'<style>{css}</style><script>window.__photoData={json.dumps(images)};</script></head>')
html=re.sub(r'<script type="module" src="[^"]+"></script>', lambda m:'<script>'+bundle.replace('</script','<\\/script')+'</script>', html)
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox'])
 for width,height,name in [(1366,960,'desktop'),(390,844,'mobile')]:
    page=browser.new_page(viewport={'width':width,'height':height},device_scale_factor=1,reduced_motion='no-preference')
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(html,wait_until='load',timeout=30000)
    page.locator('#contest-moments').wait_for()
    assert page.locator('#momentsCounter').inner_text()=='01 / 02'
    assert page.locator('.moments-action,.moments-dot').count()==0
    assert page.locator('.contest-card').count()==6
    assert page.evaluate('document.querySelector("#contest-moments").getBoundingClientRect().top < document.querySelector("#contest-list").getBoundingClientRect().top')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2'),f'overflow {name}'
    for im in page.locator('.moments-feature__image').all():
        assert im.evaluate('el=>el.complete && el.naturalWidth > 0'), 'missing local photo'
    rect=page.locator('#contest-moments').bounding_box()
    assert rect['height'] < (255 if width>700 else 500), f'gallery too tall {name} {rect}'
    assert page.locator('.moments-feature__image').first.evaluate('el=>getComputedStyle(el).objectFit')=='contain', 'image cropping regression'
    media=page.locator('.moments-feature__media').bounding_box()
    assert media['height'] >= 190, f'image too tiny {name} {media}'
    # Both images must stay fully within the media rectangle, with letterboxing instead of clipping.
    for im in page.locator('.moments-feature__image').all():
        dims=im.evaluate('el=>({w:el.naturalWidth,h:el.naturalHeight,fit:getComputedStyle(el).objectFit})')
        assert dims['w']>0 and dims['h']>0 and dims['fit']=='contain'
    assert not page.locator('.moments-feature__media').evaluate('el=>el.querySelector("button")'), 'autoplay should not require controls' 
    Path('/tmp/mastering-dsa-smoke').mkdir(parents=True,exist_ok=True)
    page.screenshot(path=str(Path('/tmp/mastering-dsa-smoke')/f'contest_banner_fullframe_{name}_first.png'),full_page=False)
    page.wait_for_timeout(4900)
    assert page.locator('#momentsCounter').inner_text()=='02 / 02',f'autoplay not advancing {name}'
    page.screenshot(path=str(Path('/tmp/mastering-dsa-smoke')/f'contest_banner_fullframe_{name}_second.png'),full_page=False)
    assert not errors,errors
    print('PASS',name,'height',round(rect['height']),'autoplay 01/02 -> 02/02')
    page.close()
 page=browser.new_page(viewport={'width':1366,'height':960},reduced_motion='reduce')
 page.set_content(html,wait_until='load')
 page.wait_for_timeout(4850)
 assert page.locator('#momentsCounter').inner_text()=='01 / 02','reduced motion not respected'
 print('PASS reduced-motion')
 page.close()
 browser.close()
