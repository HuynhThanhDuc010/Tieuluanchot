"""Smoke test GUI từ source thật bằng Chromium set_content (không dùng network)."""
from pathlib import Path
import re
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parent.parent
JS_FILES=['assets/js/content.js','assets/js/algorithms/common.js','assets/js/algorithms/sorting.js','assets/js/algorithms/searching.js','assets/js/algorithms/array-techniques.js','assets/js/algorithms/structures.js','assets/js/algorithms/index.js','assets/js/visualizers/engine.js','assets/js/visualizers/renderers.js','assets/js/practice-hub.js','assets/js/progress.js','assets/js/app.js']
BUNDLE='\n'.join(re.sub(r'^import .*?;\s*$', '', (ROOT/f).read_text(encoding='utf-8'), flags=re.M).replace('export ','') for f in JS_FILES)
LOCAL_STORAGE='''<script>const __storage={};Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>__storage[k]??null,setItem:(k,v)=>{__storage[k]=String(v)},removeItem:k=>{delete __storage[k]},clear:()=>{for(const k in __storage)delete __storage[k]}}});</script>'''

def html(page):
    path=ROOT/({
        'home': 'index.html',
        'roadmap': '02-DSA-Roadmap/index.html',
        'lesson': '02-DSA-Roadmap/lessons/index.html',
        'visualizer': '03-Algorithm-Visualizer/index.html',
        'practice': '04-Practice-Problems/index.html',
        'contests': '05-Competitive-Programming/index.html',
        'dashboard': '06-Personal-Dashboard/index.html',
        'resources': '07-Resources-Community/index.html',
    }[page])
    raw=path.read_text(encoding='utf-8')
    raw=raw.replace('</head>',LOCAL_STORAGE+'</head>')
    raw=re.sub(r'<link rel="stylesheet" href="[^"]+" />', lambda m:'<style>'+(ROOT/'assets/css'/('tokens.css' if 'tokens' in m.group() else 'styles.css')).read_text(encoding='utf-8')+'</style>',raw)
    raw=re.sub(r'<script type="module" src="[^"]+"></script>',lambda m:'<script>'+BUNDLE.replace('</script','<\\/script')+'</script>',raw)
    return raw

def test_all():
    errors=[]
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        for page_name in ['home','roadmap','visualizer','practice','contests','dashboard','resources','lesson']:
            page=browser.new_page(viewport={'width':1366,'height':900},device_scale_factor=1)
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.on('console',lambda m:errors.append('console:'+m.text) if m.type=='error' else None)
            page.set_content(html(page_name),wait_until='load',timeout=30000)
            page.locator('h1').first.wait_for()
            assert page.locator('text=Không thể tải trang').count()==0,page_name
            assert 'Mastering DSA' in page.title(),page_name
            assert page.locator('.site-header .brand-symbol').inner_text().strip() == 'VHU', page_name
            assert page.locator('.footer-grid .brand-symbol').inner_text().strip() == 'VHU', page_name
            footer_text = page.locator('.footer-bottom').inner_text()
            assert 'Dữ liệu tiến độ lưu trên trình duyệt của bạn' not in footer_text, page_name
            assert 'Không tích hợp hệ thống chấm bài tự động' not in footer_text, page_name
            assert not page.evaluate('document.documentElement.scrollWidth>innerWidth+2'),f'overflow desktop {page_name}'
            Path('/tmp/mastering-dsa-smoke').mkdir(parents=True,exist_ok=True)
            page.screenshot(path=str(Path('/tmp/mastering-dsa-smoke')/f'{page_name}_desktop.png'),full_page=True)
            if page_name=='visualizer':
                first=page.locator('#vizSteps').inner_text()
                page.locator('#vizNext').click()
                assert page.locator('#vizSteps').inner_text()!=first
                page.locator('#vizAlgorithm').select_option('bfs')
                assert 'BFS' in page.locator('#vizTitle').inner_text()
                page.locator('#vizNext').click()
                assert 'đỉnh' in page.locator('#vizMessage').inner_text().lower() or 'queue' in page.locator('#vizMessage').inner_text().lower()
                page.locator('#vizAlgorithm').select_option('binary')
                page.locator('#vizArray').fill('9, 1, 4')
                page.locator('#vizTarget').fill('4')
                page.locator('#vizGenerate').click()
                assert 'Binary Search' in page.locator('#vizTitle').inner_text()
                assert 'đã sắp xếp' in page.locator('#vizMessage').inner_text().lower()
                assert page.locator('#vizArray').input_value()=='9, 1, 4'
                assert page.locator('#vizStepPrev').count()==0 and page.locator('#vizStepNext').count()==0
                page.locator('#vizReset').click()
                assert page.locator('#vizSteps').inner_text().startswith('1 /')
                for algorithm_id, title in [
                    ('selection', 'Selection Sort'), ('insertion', 'Insertion Sort'),
                    ('merge', 'Merge Sort'), ('quick', 'Quick Sort'),
                    ('linear', 'Linear Search'), ('two-pointers', 'Two Pointers'),
                    ('sliding-window', 'Sliding Window'), ('prefix-sum', 'Prefix Sum')
                ]:
                    page.locator('#vizAlgorithm').select_option(algorithm_id)
                    assert title in page.locator('#vizTitle').inner_text(), algorithm_id
                    assert page.locator('#vizSteps').inner_text().startswith('1 /'), algorithm_id
                page.locator('#vizAlgorithm').select_option('sliding-window')
                page.locator('#vizArray').fill('2, 1, 5, 1, 3, 2')
                page.locator('#vizParameter').fill('3')
                page.locator('#vizGenerate').click()
                assert 'Cửa sổ [0, 2]' in page.locator('#vizCanvas').inner_text()
                for _ in range(20):
                    if page.locator('#vizNext').is_disabled():
                        break
                    page.locator('#vizNext').click()
                assert 'Tổng lớn nhất là 9' in page.locator('#vizMessage').inner_text()
                page.locator('#vizAlgorithm').select_option('prefix-sum')
                page.locator('#vizArray').fill('2, 1, 5, 1, 3, 2')
                page.locator('#vizParameter').fill('1, 4')
                page.locator('#vizGenerate').click()
                assert page.locator('#vizParameterControl').is_visible()
                assert 'prefix' in page.locator('#vizCanvas').inner_text().lower()
                stable_step = page.locator('#vizSteps').inner_text()
                page.locator('#vizParameter').fill('4, 1')
                page.locator('#vizGenerate').click()
                assert page.locator('#vizSteps').inner_text() == stable_step, 'invalid range must preserve the last valid simulation'
                page.locator('#vizAlgorithm').select_option('bubble')
                page.locator('#vizSpeed').fill('1600')
                page.locator('#vizPlay').click()
                page.wait_for_timeout(400)
                page.locator('#vizPause').click()
                paused_step = page.locator('#vizSteps').inner_text()
                assert paused_step != '1 / 1', 'Play should advance the simulation'
                page.wait_for_timeout(250)
                assert page.locator('#vizSteps').inner_text() == paused_step, 'Pause should stop automatic playback'
                page.locator('#vizReset').click()
                assert page.locator('#vizSteps').inner_text().startswith('1 /')
            if page_name=='practice':
                assert page.locator('.hub-problem').count()==8
                assert 'Trang 1/4' in page.locator('#hubPagination').inner_text()
                page.locator('[data-hub-page="1"]').click()
                assert 'Trang 2/4' in page.locator('#hubPagination').inner_text()
                assert page.locator('.hub-problem').count()==8
                page.locator('[data-hub-page="-1"]').click()
                assert 'Trang 1/4' in page.locator('#hubPagination').inner_text()
                assert page.locator('.hub-platforms').count()==1
                assert page.locator('.hub-platforms[open]').count()==0
                page.locator('#hubSearch').fill('Binary Search')
                assert page.locator('.hub-problem').count()==2
                assert all('Binary Search' in text for text in page.locator('.hub-problem').all_inner_texts())
                assert page.locator('#hubPagination').inner_text()==''
                page.locator('#hubSearch').fill('')
                page.locator('[data-hub-action="solved"][data-hub-id="lc-two-sum"]').click()
                assert 'Tự đánh dấu đã giải' in page.locator('#hub-lc-two-sum').inner_text()
                page.locator('[data-hub-action="bookmark"][data-hub-id="lc-two-sum"]').click()
                assert page.locator('[data-hub-action="bookmark"][data-hub-id="lc-two-sum"]').get_attribute('aria-pressed')=='true'
                page.locator('.hub-platforms summary').click()
                assert page.locator('.hub-platforms[open]').count()==1
            if page_name=='roadmap':
                assert page.locator('.roadmap-level').count()==6
                assert page.locator('.roadmap-level[open]').count()==1
                page.locator('#levelFilter').select_option('3')
                assert page.locator('.roadmap-level').count()==1
                assert page.locator('.roadmap-level[open]').count()==1
            if page_name=='lesson':
                page.locator('#completeTopic').click()
                assert 'Bỏ đánh dấu hoàn thành' in page.locator('#completeTopic').inner_text()
            if page_name=='resources':
                page.locator('#resourceSearch').fill('cppreference')
                assert 'Không tìm thấy tài liệu' in page.locator('#resourceList').inner_text()
                page.locator('#resourceSearch').fill('STL')
                assert 'C++ Reference' in page.locator('#resourceList').inner_text()
            page.set_viewport_size({'width':390,'height':844})
            assert not page.evaluate('document.documentElement.scrollWidth>innerWidth+2'),f'overflow mobile {page_name}'
            for width in (375,320):
                page.set_viewport_size({'width':width,'height':800})
                assert not page.evaluate('document.documentElement.scrollWidth>innerWidth+2'),f'overflow {width}px {page_name}'
            page.set_viewport_size({'width':390,'height':844})
            page.screenshot(path=str(Path('/tmp/mastering-dsa-smoke')/f'{page_name}_mobile.png'),full_page=True)
            page.locator('#mobileMenuBtn').click()
            assert page.locator('#mobileNav').evaluate("el=>el.classList.contains('open')"),page_name
            page.close()
            print('PASS',page_name,'desktop+mobile and functions')
        browser.close()
    assert not errors, '\n'.join(errors)

if __name__=='__main__': test_all()
