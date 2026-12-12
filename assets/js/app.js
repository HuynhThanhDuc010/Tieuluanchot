import {LEVELS,TOPICS,CONTESTS,RESOURCES,GLOSSARY} from './content.js';
import {VISUALIZERS,GRAPH,DEFAULT_ARRAY,VISUALIZER_BY_ID} from './algorithms.js';
import {createSimulation,frameProgress} from './visualizers/engine.js';
import {renderFrameHTML} from './visualizers/renderers.js';
import {PRACTICE_PLATFORMS,EXTERNAL_PROBLEMS} from './practice-hub.js';
import {loadProgress,saveProgress,toggleIn,setIn,record,percentage,STORAGE_KEY} from './progress.js';

const ROOT=document.body.dataset.root||'./';
const PAGE=document.body.dataset.page||'home';
const qs=new URLSearchParams(location.search);
const url=path=>ROOT+path;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const navItems=[['home','Trang chủ',''],['roadmap','Lộ trình DSA','02-DSA-Roadmap/'],['visualizer','Visualizer','03-Algorithm-Visualizer/'],['practice','Luyện tập','04-Practice-Problems/'],['contests','Giải đấu','05-Competitive-Programming/'],['resources','Tài liệu','07-Resources-Community/']];
const iconPaths={
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
 book:'<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zm0 0v14"/>',
 layers:'<path d="m12 3 9 5-9 5-9-5 9-5zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
 code:'<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-4 16"/>',
 chart:'<path d="M3 20h18M6 17V9m6 8V4m6 13v-5"/>',
 trophy:'<path d="M7 3h10v6a5 5 0 0 1-10 0V3zM7 5H4v2c0 3 2 4 4 4m9-6h3v2c0 3-2 4-4 4m-4 3v4m-5 3h10m-8-3h6"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
 play:'<path d="m8 5 11 7-11 7z"/>',
 pause:'<path d="M8 5v14M16 5v14"/>',
 next:'<path d="m5 6 8 6-8 6zM18 6v12"/>',
 prev:'<path d="m19 6-8 6 8 6zM6 6v12"/>',
 reset:'<path d="M3 11a9 9 0 1 1 2 6m-2 3v-7h7"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
 filter:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 external:'<path d="M13 4h7v7M20 4l-9 9M20 13v7H4V4h7"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 lightning:'<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
 checkcircle:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'
};
function I(name,klass=''){return `<svg class="icon ${klass}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]||iconPaths.layers}</svg>`}
function progress(){return loadProgress()}
function updateProgress(fn){try{saveProgress(fn(progress()))}catch(e){toast('Không thể lưu dữ liệu. Hãy kiểm tra chế độ lưu trữ của trình duyệt.','error')} }
function linkButton(href,label,style='primary',icon='arrow'){return `<a class="btn ${style}" href="${esc(href)}">${esc(label)} ${I(icon)}</a>`}
function pageHero(kicker,title,description){return `<header class="page-header"><div class="breadcrumbs">${esc(kicker)}</div><h1>${title}</h1><p>${esc(description)}</p></header>`}
function progressBar(val,color=''){return `<div class="progress-track" role="progressbar" aria-valuenow="${val}" aria-valuemin="0" aria-valuemax="100" aria-label="Tiến độ ${val}%"><div class="progress-fill ${color}" style="width:${val}%"></div></div>`}
function ring(val,label='Hoàn thành'){return `<div class="ring" style="--progress:${val}" aria-label="${val}% ${esc(label)}"><div class="inner"><strong>${val}%</strong><span>${esc(label)}</span></div></div>`}
function statusTag(status){return status==='Solved'?'<span class="pill green">✓ Tự đánh dấu đã giải</span>':status==='Attempted'?'<span class="pill amber">Đã thử</span>':'<span class="pill">Chưa làm</span>'}
function externalLink(href,label='Trang chính thức'){return `<a class="inline-link" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${I('external')}</a>`}
// Brand graphics: use the referenced event/platform logo, and keep a text fallback for offline use.
// Logo source documentation lives at assets/images/contests/SOURCES.md.
const contestLogoText={icpc:'ICPC',olp:'OLP',vnoi:'VNOJ',codeforces:'CF',atcoder:'AtCoder',ioi:'IOI'};
function contestLogo(c,kind='card'){
 const label=contestLogoText[c.id]||c.name;
 const src=c.logoUrl?(c.logoUrl.startsWith('http')?c.logoUrl:url(c.logoUrl)):'';
 return `<span class="contest-logo-wrap contest-logo--${esc(kind)}" data-contest-logo="${esc(c.id)}" aria-hidden="true"><span class="contest-logo-fallback">${esc(label)}</span>${src?`<img class="contest-logo-img" src="${esc(src)}" alt="" loading="lazy" decoding="async">`:''}</span>`;
}
function hydrateContestLogos(){
 document.querySelectorAll('[data-contest-logo]').forEach(wrapper=>{
  const image=wrapper.querySelector('.contest-logo-img');if(!image)return;
  const show=()=>wrapper.classList.toggle('is-loaded',image.naturalWidth>0);
  image.addEventListener('load',show,{once:true});
  image.addEventListener('error',()=>{wrapper.classList.remove('is-loaded');image.removeAttribute('src')},{once:true});
  if(image.complete)show();
 });
}
function header(){const active=PAGE==='lesson'?'roadmap':PAGE;
 return `<a class="sr-only" href="#main">Đi tới nội dung</a><header class="site-header"><div class="shell header-inner"><a href="${url('')}" class="brand" aria-label="Mastering DSA trang chủ"><span class="brand-symbol" aria-hidden="true">VHU</span><span>Mastering <span class="text-brand">DSA</span></span></a><nav class="nav" aria-label="Điều hướng chính">${navItems.map(([id,title,path])=>`<a href="${url(path)}" class="nav-link ${active===id?'active':''}" ${active===id?'aria-current="page"':''}>${title}</a>`).join('')}</nav><div class="header-tools"><form class="top-search" id="global-search" role="search" aria-label="Tìm bài luyện tập">${I('search')}<input type="search" id="globalSearch" placeholder="Tìm bài tập..." aria-label="Tìm bài tập"/></form><a href="${url('06-Personal-Dashboard/')}" class="btn outline small" title="Tiến độ cá nhân">${I('user')} <span class="desktop-only">Tiến độ</span></a><button id="mobileMenuBtn" class="btn outline small mobile-toggle" type="button" aria-expanded="false" aria-controls="mobileNav" aria-label="Mở menu">${I('menu')}</button></div></div><nav id="mobileNav" class="shell mobile-nav" aria-label="Điều hướng trên điện thoại">${[...navItems,['dashboard','Tiến độ','06-Personal-Dashboard/']].map(([id,title,path])=>`<a class="${active===id?'active':''}" href="${url(path)}">${title}</a>`).join('')}<form class="mobile-search" id="mobile-search" role="search" aria-label="Tìm bài luyện tập">${I('search')}<input type="search" id="mobileGlobalSearch" placeholder="Tìm bài tập..." aria-label="Tìm bài tập"/><button class="btn primary small" type="submit">Tìm</button></form></nav></header>`}
function footer(){return `<footer class="site-footer"><div class="shell"><div class="footer-grid"><div><a class="brand" href="${url('')}"><span class="brand-symbol" aria-hidden="true">VHU</span>Mastering DSA</a><p class="small" style="max-width:310px;margin-top:.8rem">Học DSA có lộ trình, quan sát thuật toán từng bước và luyện giải thuật để chuẩn bị thi đấu.</p></div><div><h3>Khám phá</h3><div class="footer-list"><a href="${url('02-DSA-Roadmap/')}">Lộ trình học</a><a href="${url('03-Algorithm-Visualizer/')}">Visualizer</a><a href="${url('04-Practice-Problems/')}">Practice Hub</a></div></div><div><h3>Giải đấu</h3><div class="footer-list"><a href="${url('05-Competitive-Programming/?id=icpc')}">ICPC</a><a href="${url('05-Competitive-Programming/?id=olp')}">OLP Tin học</a><a href="${url('05-Competitive-Programming/?id=vnoi')}">VNOI / VNOJ</a></div></div><div><h3>Hỗ trợ học</h3><div class="footer-list"><a href="${url('07-Resources-Community/')}">Tài liệu tham khảo</a><a href="${url('06-Personal-Dashboard/')}">Tiến độ của tôi</a><a href="https://cp-algorithms.com/" target="_blank" rel="noopener noreferrer">CP-Algorithms</a></div></div></div><div class="footer-bottom">© 2026 Mastering DSA · Bản MVP học tập.</div></div></footer>`}
function toast(text,type='success'){let t=document.getElementById('toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','status');t.style.cssText='position:fixed;bottom:20px;right:20px;z-index:90;max-width:340px;padding:13px 18px;background:#14213d;color:#fff;border-radius:10px;box-shadow:0 8px 30px #14213d44';document.body.appendChild(t)}t.textContent=text;t.style.background=type==='error'?'#a33535':'#14213d';clearTimeout(window.__toastTimer);window.__toastTimer=setTimeout(()=>t.remove(),3200)}
function renderLayout(body){document.title=`${PAGE==='home'?'Trang chủ':PAGE[0].toUpperCase()+PAGE.slice(1)} | Mastering DSA`;document.getElementById('app').innerHTML=`${header()}<main id="main" class="shell" tabindex="-1">${body}</main>${footer()}`;hydrateContestLogos();const menu=document.getElementById('mobileMenuBtn');menu?.addEventListener('click',()=>{const nav=document.getElementById('mobileNav'),open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});for(const [formId,inputId] of [['global-search','globalSearch'],['mobile-search','mobileGlobalSearch']])document.getElementById(formId)?.addEventListener('submit',e=>{e.preventDefault();const query=document.getElementById(inputId).value.trim();if(query)location.href=url('04-Practice-Problems/?q='+encodeURIComponent(query))})}
function topicPct(level,p){const topics=TOPICS.filter(t=>t.level===level);return percentage(topics.filter(t=>p.completedTopicIds.includes(t.id)).length,topics.length)}
function statusForProblem(id,p){return p.manuallySolvedProblemIds.includes(id)?'Solved':p.attemptedProblemIds.includes(id)?'Attempted':'Unseen'}
function metricCard(ic,number,label){return `<div class="card flex"><span class="icobox">${I(ic,'large')}</span><div><strong style="font-size:1.35rem">${number}</strong><div class="fine">${label}</div></div></div>`}
function homeView(){const p=progress(),done=p.completedTopicIds.length,pct=percentage(done,TOPICS.length);
 return `<section class="home-hero"><div><span class="eyebrow">${I('code')} DSA & Competitive Programming</span><h1 style="margin-top:1.2rem">Master Algorithms.<br><span class="text-brand">Build Your Path.</span></h1><p>Học cấu trúc dữ liệu và thuật toán từ cơ bản đến nâng cao, trực quan hóa từng bước, luyện tập có hệ thống và chuẩn bị cho ICPC, OLP, VNOI.</p><div class="hero-actions">${linkButton(url('02-DSA-Roadmap/'),'Bắt đầu học')}${linkButton(url('03-Algorithm-Visualizer/'),'Xem thuật toán mô phỏng','outline','play')}</div><p class="fine" style="margin-top:1rem">✓ Lộ trình rõ ràng &nbsp; ✓ Mô phỏng tương tác &nbsp; ✓ Tự lưu tiến độ</p></div><div class="hero-illustration" aria-label="Minh họa môi trường học lập trình"><div class="hero-shape"></div><div class="hero-codebox"><div class="code-dots"><span></span><span></span><span></span></div><pre><span style="color:#9bddfa">// Breadth-First Search</span>
queue&lt;int&gt; q;
q.push(start);
while (!q.empty()) {
  int u = q.front();
  q.pop();
  <span style="color:#8fd7b2">visit(u);</span>
}</pre><svg class="graph" viewBox="0 0 260 80" width="260" height="80" aria-hidden="true"><path d="M130 12 60 40M130 12 200 40M60 40 25 70M60 40 95 70M200 40 165 70M200 40 235 70" stroke="#83a9ed" stroke-width="2" fill="none"/>${[[130,12],[60,40],[200,40],[25,70],[95,70],[165,70],[235,70]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="8" fill="${i===0?'#52bca6':'#8eb0f2'}"/>`).join('')}</svg></div></div></section>
 <div class="statstrip" aria-label="Số lượng nội dung trong bản MVP"><div class="stat"><strong>${LEVELS.length}</strong><span>Cấp độ DSA</span></div><div class="stat"><strong>${TOPICS.length}</strong><span>Chủ đề học tập</span></div><div class="stat"><strong>${EXTERNAL_PROBLEMS.length}</strong><span>Bài luyện từ nền tảng ngoài</span></div><div class="stat"><strong>${VISUALIZERS.length}</strong><span>Mô phỏng tương tác</span></div></div>
 <section class="section home-feature"><div class="card"><div class="section-title"><h2>Tiến độ học của bạn</h2><a class="inline-link small" href="${url('06-Personal-Dashboard/')}">Xem Dashboard ${I('arrow')}</a></div><div class="flex home-progress-row" style="gap:1.3rem"><div>${ring(pct)}</div><div style="flex:1;min-width:0"><h3>${done===0?'Sẵn sàng bắt đầu?':`Đã hoàn thành ${done} chủ đề`}</h3><p class="small">${done===0?'Chọn chủ đề đầu tiên trong Roadmap và lưu tiến độ trên trình duyệt này.':`Bạn còn ${TOPICS.length-done} chủ đề trong lộ trình hiện tại.`}</p>${progressBar(pct)}<a class="inline-link small" href="${url('02-DSA-Roadmap/')}">Tiếp tục lộ trình →</a></div></div></div><div class="card"><div class="section-title"><h2>Giải đấu nổi bật</h2><a class="inline-link small" href="${url('05-Competitive-Programming/')}">Xem tất cả ${I('arrow')}</a></div>${CONTESTS.slice(0,3).map(c=>`<a class="mini-contest" href="${url('05-Competitive-Programming/?id='+c.id+'#detail')}">${contestLogo(c,'mini')}<span style="flex:1"><strong>${esc(c.name)}</strong><br><span class="fine">${esc(c.type)}</span></span>${I('arrow')}</a>`).join('')}<p class="notice">Lịch thi và thể lệ được dẫn đến nguồn chính thức; website chưa cung cấp dữ liệu lịch thời gian thực.</p></div></section>
 <section class="section"><div class="section-title"><div><h2>Lộ trình 6 cấp độ</h2><p class="small">Giữ nguyên toàn bộ cấp độ; mở Roadmap để xem danh sách chủ đề.</p></div>${linkButton(url('02-DSA-Roadmap/'),'Xem lộ trình','outline')}</div><div class="home-level-list">${LEVELS.map(l=>`<a class="home-level-row" href="${url('02-DSA-Roadmap/#level-'+l.id)}"><span class="home-level-number">${l.id}</span><span class="home-level-copy"><strong>${esc(l.vi)}</strong><small>${esc(l.name)}</small></span><span class="home-level-progress"><strong>${topicPct(l.id,p)}%</strong>${progressBar(topicPct(l.id,p))}</span>${I('arrow')}</a>`).join('')}</div></section>
 <section class="section home-quick-links"><a class="card hover" href="${url('03-Algorithm-Visualizer/')}">${I('play')} <strong>Visualizer</strong><span class="fine">Quan sát thuật toán</span></a><a class="card hover" href="${url('04-Practice-Problems/')}">${I('code')} <strong>Practice Hub</strong><span class="fine">Luyện bài trên Online Judge</span></a><a class="card hover" href="${url('07-Resources-Community/')}">${I('book')} <strong>Tài liệu tham khảo</strong><span class="fine">Tra cứu C++ và DSA</span></a></section>`;
}
function roadmapView(){const p=progress(),done=p.completedTopicIds.length,val=percentage(done,TOPICS.length);
 return `${pageHero('Lộ trình học / 6 cấp độ','Lộ trình học DSA','Lộ trình từ nền tảng lập trình đến giải thuật nâng cao và competitive programming. Bạn được tự chọn bài; prerequisite là gợi ý, không phải khóa bắt buộc.')}
 <section class="grid three" style="margin-bottom:1.5rem">${metricCard('target',`${val}%`,'Tiến độ thực tế')}${metricCard('book',`${done}/${TOPICS.length}`,'Chủ đề đã tự hoàn thành')}${metricCard('code',`${p.manuallySolvedProblemIds.filter(id=>EXTERNAL_PROBLEMS.some(x=>x.id===id)).length}`,'Bài đã tự đánh dấu giải')}</section><div class="roadmap-layout"><aside class="sidebar card"><h3 class="side-label">Lọc lộ trình</h3><label class="label" for="levelFilter">Cấp độ</label><select class="field" id="levelFilter"><option value="all">Tất cả cấp độ</option>${LEVELS.map(l=>`<option value="${l.id}">Level ${l.id}: ${esc(l.vi)}</option>`).join('')}</select><label class="label" for="roadStatus" style="margin-top:.8rem">Trạng thái</label><select class="field" id="roadStatus"><option value="all">Tất cả</option><option value="done">Đã hoàn thành</option><option value="todo">Chưa hoàn thành</option></select><p class="notice">Lộ trình có thể học linh hoạt; không khóa các chủ đề chưa hoàn thành.</p></aside><div id="roadmapList">${roadmapLevels(p)}</div></div>`;
}
function roadmapLevels(p,level='all',status='all'){
 const selectedLevels=LEVELS.filter(l=>level==='all'||String(l.id)===level);
 return selectedLevels.map((l,index)=>{
  const topics=TOPICS.filter(t=>t.level===l.id).filter(t=>status==='all'||(status==='done'?p.completedTopicIds.includes(t.id):!p.completedTopicIds.includes(t.id)));
  if(!topics.length)return '';
  return `<details class="card roadmap-level" id="level-${l.id}" ${index===0?'open':''}><summary class="level-head roadmap-level-summary"><span class="level-num">${l.id}</span><span class="roadmap-level-main"><span class="roadmap-level-heading"><strong>${esc(l.name)}</strong><span class="pill blue">${topicPct(l.id,p)}% hoàn thành</span></span><span class="small roadmap-level-description">${esc(l.vi)} · ${esc(l.desc)}</span><span class="roadmap-level-bar">${progressBar(topicPct(l.id,p))}</span></span><span class="roadmap-chevron" aria-hidden="true">⌄</span></summary><div class="topic-list">${topics.map(t=>`<a href="${url('02-DSA-Roadmap/lessons/?topic='+encodeURIComponent(t.id))}" class="topic-tile"><span class="tiny-dot ${p.completedTopicIds.includes(t.id)?'done':''}"></span><div style="min-width:0;flex:1"><h3>${esc(t.title)}</h3><p>${esc(t.summary)}</p><div class="fine" style="margin-top:.4rem">${t.prerequisites.length?'Cần biết: '+esc(t.prerequisites.map(id=>TOPICS.find(x=>x.id===id)?.title||id).join(', ')):'Không có kiến thức tiên quyết'}</div></div><span class="arrow">→</span></a>`).join('')}</div><div class="section-rule"></div><p class="fine roadmap-outcome"><strong>Đầu ra:</strong> ${esc(l.outcome)}</p></details>`;
 }).join('')||'<div class="card empty"><h3>Không có chủ đề phù hợp</h3><p>Thử chọn cấp độ hoặc trạng thái khác.</p></div>';
}
function lessonView(){const id=qs.get('topic')||'binary-search',t=TOPICS.find(x=>x.id===id);if(!t)return `${pageHero('Roadmap','Chủ đề không tồn tại','Vui lòng quay lại lộ trình để chọn bài học hợp lệ.')}${linkButton(url('02-DSA-Roadmap/'),'Về Roadmap')}`;
 const level=LEVELS[t.level],p=progress(),done=p.completedTopicIds.includes(t.id),related=t.problems.map(id=>EXTERNAL_PROBLEMS.find(q=>q.id===id)).filter(Boolean);
 return `<div class="breadcrumbs"><a href="${url('02-DSA-Roadmap/')}">Roadmap</a> / Level ${t.level} / ${esc(t.title)}</div>${pageHero(`Level ${t.level} · ${level.vi}`,esc(t.title),t.summary)}<div class="lesson-body"><article><section class="card"><div class="chapter-num">01 · Vấn đề và trực giác</div><h2>Tại sao cần học nội dung này?</h2><p>${esc(t.summary)}</p><p class="small">Bắt đầu bằng một ví dụ nhỏ: xác định dữ liệu đầu vào, kết quả mong đợi và điều gì khiến bài toán trở nên khó nếu giải trực tiếp.</p></section><section class="card"><div class="chapter-num">02 · Khái niệm</div><h2>Ý tưởng cốt lõi</h2><p>${esc(t.intuition)}</p><div class="callout">Gợi ý: thay đổi dữ liệu đầu vào, ghi lại giá trị trung gian và so sánh với kết quả dự đoán.</div></section><section class="card"><div class="chapter-num">03 · Trực quan hóa</div><h2>Quan sát thuật toán</h2>${t.visualizer?`<p>Chủ đề này có bản mô phỏng tương tác với Play / Pause / Step / Reset.</p>${linkButton(url('03-Algorithm-Visualizer/?algorithm='+t.visualizer),'Mở mô phỏng','primary','play')}`:'<p>Hãy mô phỏng từng bước bằng ví dụ tự tạo: dữ liệu ban đầu → trạng thái trung gian → kết quả.</p>'}</section><section class="card"><div class="chapter-num">04 · Code mẫu</div><div class="section-title"><h2>C++ minh họa</h2><button class="btn outline small" type="button" id="copyCode">Sao chép</button></div><pre class="codeblock" id="lessonCode"><code>${esc(t.code)}</code></pre><p class="fine">Mã minh họa trọng tâm, có thể là đoạn trích chứ không phải chương trình độc lập.</p></section><section class="card"><div class="chapter-num">05 · Độ phức tạp và kiểm chứng</div><h2>Phân tích</h2><p><strong>${esc(t.complexity)}</strong></p><p>Trước khi ứng dụng, hãy phân tích giả định đầu vào, giới hạn kích thước, điều kiện dừng và các trường hợp dễ sai.</p></section><section class="card"><div class="chapter-num">06 · Tự kiểm tra và luyện tập</div><h2>Practice / Quiz</h2><div class="quiz-card" id="quizCard"><p style="margin-bottom:.2rem"><strong>Độ phức tạp hoặc tính chất của chủ đề này là gì?</strong></p><div class="quiz-options"><button type="button" data-answer="wrong">Luôn luôn O(1) thời gian và bộ nhớ</button><button type="button" data-answer="correct">${esc(t.complexity)}</button><button type="button" data-answer="wrong">Chỉ có thể giải bằng vét cạn</button></div><div class="fine" id="quizResult" role="status">Chọn một phương án để tự kiểm tra.</div></div><h3 style="margin-top:1.4rem">Bài luyện liên quan</h3><div class="grid two">${related.map(q=>`<a href="${url('04-Practice-Problems/?problem='+q.id)}" class="card flat hover" style="padding:.8rem"><strong>${esc(q.title)}</strong><div class="fine">${esc(q.platform)} · ${esc(q.difficulty)} · Mở đề gốc →</div></a>`).join('')||'<p class="small">Chủ đề này chưa có bài trong danh sách tuyển chọn hiện tại. Bạn vẫn có thể tìm bài gần nhất trong Practice Hub.</p>'}</div><p class="small">${linkButton(url('04-Practice-Problems/'),'Mở toàn bộ Practice Hub','outline')}</p></section></article><aside class="sidebar"><div class="card" style="position:sticky;top:93px"><span class="pill blue">Level ${t.level}</span><h3 style="margin-top:.85rem">Tiến độ chủ đề</h3><p class="small">${done?'Bạn đã đánh dấu hoàn thành.':'Đọc bài và tự đánh dấu khi đã hiểu.'}</p><button class="btn ${done?'outline':'primary'} row" id="completeTopic" data-id="${t.id}" type="button">${done?'✓ Bỏ đánh dấu hoàn thành':'✓ Đánh dấu đã học xong'}</button><hr class="divider"><h3>Kiến thức tiên quyết</h3>${t.prerequisites.length?t.prerequisites.map(id=>{const pre=TOPICS.find(x=>x.id===id);return `<a class="side-item" href="${url('02-DSA-Roadmap/lessons/?topic='+id)}">${I('book')}${esc(pre?.title||id)}</a>`}).join(''):'<p class="small">Không yêu cầu</p>'}<hr class="divider"><a class="inline-link" href="${url('02-DSA-Roadmap/')}">← Quay lại lộ trình</a></div></aside></div>`;
}
let vizState = {
  id: 'bubble',
  frames: [],
  index: 0,
  values: [...DEFAULT_ARRAY],
  inputValues: [...DEFAULT_ARRAY],
  inputWasSorted: true,
  target: 6,
  parameter: '3',
  timer: null,
  speed: 850
};

function visualizerView() {
  const initial = VISUALIZER_BY_ID.has(qs.get('algorithm')) ? qs.get('algorithm') : 'bubble';
  vizState.id = initial;
  const categories = [...new Set(VISUALIZERS.map(item => item.category))];
  const options = categories.map(category => {
    const items = VISUALIZERS.filter(item => item.category === category);
    return `<optgroup label="${esc(category)}">${items.map(item => `<option value="${item.id}" ${item.id === initial ? 'selected' : ''}>${esc(item.name)}</option>`).join('')}</optgroup>`;
  }).join('');
  const selected = VISUALIZER_BY_ID.get(initial);

  return `${pageHero('Interactive Lab / Visualizer','Mô phỏng thuật toán','Quan sát trạng thái, giá trị biến và quyết định trong từng bước — điều khiển tiến, lùi, chạy tự động hoặc đặt lại.')}
    <section class="viz-grid">
      <aside class="card viz-controls">
        <h3>${I('filter')} Điều khiển</h3>
        <label class="label" for="vizAlgorithm">Thuật toán</label>
        <select class="field" id="vizAlgorithm">${options}</select>
        <div id="vizArrayControl">
          <label class="label" for="vizArray">Dữ liệu mảng (1–24 số nguyên, 0–999)</label>
          <input class="field" id="vizArray" value="${DEFAULT_ARRAY.join(', ')}" aria-describedby="arrayHint"/>
          <div id="arrayHint" class="fine" style="margin:-.3rem 0 .6rem">Ví dụ: 8, 3, 6, 2, 9, 5, 1</div>
        </div>
        <div id="vizTargetControl">
          <label class="label" id="vizTargetLabel" for="vizTarget">Giá trị cần tìm</label>
          <input class="field" id="vizTarget" type="number" value="6"/>
        </div>
        <div id="vizParameterControl" hidden>
          <label class="label" id="vizParameterLabel" for="vizParameter">Tham số</label>
          <input class="field" id="vizParameter" value="3"/>
          <div class="fine" id="vizParameterHint"></div>
        </div>
        <button class="btn outline row" id="vizGenerate" type="button">${I('reset')} Nạp dữ liệu</button>
        <div class="viz-actions" style="margin-top:1rem">
          <button class="btn primary" id="vizPlay" type="button" aria-label="Chạy tự động">${I('play')} Chạy</button>
          <button class="btn outline" id="vizPause" type="button" aria-label="Tạm dừng">${I('pause')}</button>
          <button class="btn outline" id="vizPrev" type="button" aria-label="Bước trước">${I('prev')}</button>
          <button class="btn outline" id="vizNext" type="button" aria-label="Bước sau">${I('next')}</button>
          <button class="btn outline" id="vizReset" type="button" aria-label="Về bước đầu">${I('reset')}</button>
        </div>
        <label class="label" for="vizSpeed" style="margin-top:1rem">Tốc độ phát</label>
        <input id="vizSpeed" style="width:100%;accent-color:var(--brand-primary)" type="range" min="150" max="1600" value="900" step="50" aria-label="Điều chỉnh tốc độ"/>
        <div class="fine" id="vizSpeedLabel">Trung bình</div>
        <div class="callout" id="vizInputHint" style="margin-top:1rem">Dữ liệu được sao chép trước khi chạy; mảng nhập ban đầu không bị thay đổi.</div>
      </aside>
      <section class="card" aria-label="Khu vực mô phỏng">
        <div class="section-title"><div><h2 id="vizTitle">${esc(selected.name)}</h2><p class="small" id="vizDescription"></p></div><span class="pill blue" id="vizStepBadge">Bước 1 / 1</span></div>
        <div id="vizCanvas" class="viz-canvas" aria-live="off"></div>
        <div class="viz-legend"><span><i class="legend-dot"></i> Chưa xử lý</span><span><i class="legend-dot current"></i> Đang xét</span><span><i class="legend-dot done"></i> Đã xử lý</span><span id="vizWindowLegend" hidden><i class="legend-dot window"></i> Cửa sổ</span><span id="vizPivotLegend" hidden><i class="legend-dot pivot"></i> Pivot</span></div>
        <div style="margin-top:1.2rem">${progressBar(0)}</div>
        <div class="viz-message" id="vizMessage" role="status"></div>
        <div class="flex between wrap"><span class="step-indicator" id="vizSteps">1 / 1</span><span class="fine">Dùng các nút điều khiển hoặc phím ← / →</span></div>
      </section>
      <aside class="viz-panel">
        <div class="card"><h3>${I('code')} Mã giả</h3><div id="vizPseudo"></div></div>
        <div class="card"><h3>${I('info')} Giải thích</h3><p id="vizExplanation" class="small"></p><p class="fine" id="vizMetrics"></p><div class="divider"></div><h3>Độ phức tạp</h3><p id="vizComplexity" class="small"></p><a id="vizLessonLink" class="inline-link" href="${url('02-DSA-Roadmap/')}">Xem bài học liên quan →</a></div>
      </aside>
    </section>`;
}

function stopViz() {
  if (vizState.timer !== null) {
    clearInterval(vizState.timer);
    vizState.timer = null;
  }
}

function updateVizControls(metadata, frame) {
  const arrayControl = document.getElementById('vizArrayControl');
  const targetControl = document.getElementById('vizTargetControl');
  const parameterControl = document.getElementById('vizParameterControl');
  const arrayInput = document.getElementById('vizArray');
  const targetInput = document.getElementById('vizTarget');
  const parameterInput = document.getElementById('vizParameter');
  arrayControl.hidden = metadata.inputType === 'fixed';
  arrayInput.disabled = metadata.inputType === 'fixed';
  targetControl.hidden = !metadata.targetLabel;
  document.getElementById('vizTargetLabel').textContent = metadata.targetLabel || 'Giá trị cần tìm';
  targetInput.disabled = !metadata.targetLabel;
  parameterControl.hidden = !metadata.parameterLabel;
  document.getElementById('vizParameterLabel').textContent = metadata.parameterLabel || 'Tham số';
  parameterInput.disabled = !metadata.parameterLabel;
  document.getElementById('vizParameterHint').textContent = metadata.id === 'prefix-sum'
    ? 'Chỉ số bắt đầu và kết thúc, tính từ 0. Ví dụ: 1, 4.'
    : metadata.id === 'sliding-window' ? `Nhập k trong khoảng 1–${vizState.inputValues.length}.` : '';
  document.getElementById('vizWindowLegend').hidden = !frame.window;
  document.getElementById('vizPivotLegend').hidden = frame.pivot === undefined;
  document.getElementById('vizInputHint').textContent = metadata.inputType === 'fixed'
    ? 'Mô phỏng này đang dùng ví dụ mẫu. Bộ nhập dữ liệu riêng sẽ được bổ sung ở đợt cấu trúc dữ liệu/đồ thị.'
    : metadata.id === 'binary' || metadata.id === 'two-pointers'
      ? 'Dữ liệu đầu vào được sao chép; nếu chưa tăng dần, thuật toán sử dụng bản sao đã sắp xếp và giữ nguyên dữ liệu bạn nhập.'
      : 'Dữ liệu được sao chép trước khi chạy; mảng nhập ban đầu không bị thay đổi.';
}

function updateVizFrame() {
  const frame = vizState.frames[vizState.index];
  if (!frame) return;
  const metadata = VISUALIZER_BY_ID.get(vizState.id);
  if (!metadata) return;

  document.getElementById('vizTitle').textContent = metadata.name;
  document.getElementById('vizDescription').textContent = metadata.description;
  document.getElementById('vizCanvas').innerHTML = renderFrameHTML(frame, GRAPH);
  document.getElementById('vizStepBadge').textContent = `Bước ${vizState.index + 1}/${vizState.frames.length}`;

  const prefixNotice = vizState.id === 'binary' && !vizState.inputWasSorted && vizState.index === 0
    ? 'Mảng gốc chưa tăng dần. Mô phỏng dùng bản sao đã sắp xếp; ô nhập ban đầu không bị thay đổi. '
    : '';
  const note = `${prefixNotice}${frame.note}`;
  document.getElementById('vizMessage').textContent = note;
  document.getElementById('vizExplanation').textContent = note;
  document.getElementById('vizSteps').textContent = `${vizState.index + 1} / ${vizState.frames.length}`;

  const percent = frameProgress(vizState.index, vizState.frames.length);
  const progressTrack = document.querySelector('.viz-grid .progress-track');
  if (progressTrack) {
    progressTrack.querySelector('.progress-fill').style.width = `${percent}%`;
    progressTrack.setAttribute('aria-valuenow', String(percent));
  }

  document.getElementById('vizPseudo').innerHTML = `<div class="small" style="font-family:ui-monospace,Consolas,monospace">${metadata.pseudo.map((line, index) => `<div class="pseudocode-line ${index === frame.line ? 'active' : ''}">${esc(line)}</div>`).join('')}</div>`;
  if (frame.type === 'graph') {
    document.getElementById('vizMetrics').textContent = `Đã thăm: ${frame.order.length} / 7 đỉnh`;
  } else if (frame.type === 'stack') {
    document.getElementById('vizMetrics').textContent = `Số phần tử: ${frame.stack.length}`;
  } else {
    const metrics = [];
    if (Number.isFinite(frame.comparisons)) metrics.push(`So sánh: ${frame.comparisons}`);
    if (Number.isFinite(frame.swaps)) metrics.push(`Đổi chỗ: ${frame.swaps}`);
    if (Number.isFinite(frame.writes)) metrics.push(`Ghi: ${frame.writes}`);
    if (frame.windowSum !== undefined) metrics.push(`Tổng cửa sổ: ${frame.windowSum}`);
    if (frame.bestSum !== undefined && frame.bestSum !== null) metrics.push(`Tổng lớn nhất: ${frame.bestSum}`);
    if (frame.result !== undefined && frame.result !== null) metrics.push(`Kết quả truy vấn: ${frame.result}`);
    document.getElementById('vizMetrics').textContent = metrics.join(' · ');
  }
  document.getElementById('vizComplexity').textContent = metadata.complexity;
  document.getElementById('vizLessonLink').href = url(`02-DSA-Roadmap/lessons/?topic=${encodeURIComponent(metadata.lessonId)}`);
  document.getElementById('vizPrev').disabled = vizState.index === 0;
  document.getElementById('vizNext').disabled = vizState.index >= vizState.frames.length - 1;
  document.getElementById('vizPlay').disabled = vizState.index >= vizState.frames.length - 1;
  updateVizControls(metadata, frame);
}

function defaultVizParameter(metadata, inputValues) {
  if (metadata.id === 'sliding-window') return String(Math.min(3, inputValues.length));
  if (metadata.id === 'prefix-sum') return `0, ${Math.min(4, inputValues.length - 1)}`;
  return metadata.parameterDefault ?? '';
}

function parseVizParameter(id, raw, inputLength) {
  if (id === 'sliding-window') {
    const windowSize = Number(raw.trim());
    if (!Number.isSafeInteger(windowSize)) throw new Error('Kích thước cửa sổ k phải là số nguyên.');
    return { windowSize };
  }
  if (id === 'prefix-sum') {
    const match = raw.trim().match(/^(\d+)\s*[,; ]\s*(\d+)$/);
    if (!match) throw new Error('Hãy nhập đoạn truy vấn theo dạng l,r. Ví dụ: 1,4.');
    const rangeStart = Number(match[1]);
    const rangeEnd = Number(match[2]);
    if (!Number.isSafeInteger(rangeStart) || !Number.isSafeInteger(rangeEnd) || rangeStart < 0 || rangeEnd < rangeStart || rangeEnd >= inputLength) {
      throw new Error(`Đoạn truy vấn phải thỏa 0 ≤ l ≤ r < ${inputLength}.`);
    }
    return { rangeStart, rangeEnd };
  }
  return {};
}

function resetViz(overrides = {}) {
  stopViz();
  const nextId = overrides.id ?? vizState.id;
  const metadata = VISUALIZER_BY_ID.get(nextId);
  if (!metadata) {
    toast('Thuật toán được chọn không tồn tại.', 'error');
    return false;
  }
  const nextInput = overrides.inputValues ? [...overrides.inputValues] : [...vizState.inputValues];
  const nextTarget = overrides.target ?? vizState.target;
  const nextParameter = overrides.parameter ?? vizState.parameter;
  const sorted = nextInput.every((value, index) => index === 0 || nextInput[index - 1] <= value);
  const values = nextId === 'binary' || nextId === 'two-pointers' ? [...nextInput].sort((a, b) => a - b) : [...nextInput];

  try {
    const parameters = parseVizParameter(nextId, nextParameter, nextInput.length);
    const simulation = createSimulation(nextId, values, nextTarget, parameters);
    vizState = {
      ...vizState,
      id: nextId,
      frames: simulation.frames,
      index: 0,
      values,
      inputValues: nextInput,
      inputWasSorted: sorted,
      target: nextTarget,
      parameter: nextParameter,
      timer: null
    };
    document.getElementById('vizAlgorithm').value = nextId;
    document.getElementById('vizArray').value = nextInput.join(', ');
    document.getElementById('vizTarget').value = String(nextTarget);
    document.getElementById('vizParameter').value = nextParameter;
    updateVizFrame();
    return true;
  } catch (error) {
    toast(error.message || 'Không thể tạo mô phỏng.', 'error');
    return false;
  }
}

function nextViz() {
  if (vizState.index < vizState.frames.length - 1) {
    vizState.index += 1;
    updateVizFrame();
  }
  if (vizState.index >= vizState.frames.length - 1) stopViz();
}

function initViz() {
  const $ = id => document.getElementById(id);
  const selectedMetadata = VISUALIZER_BY_ID.get(vizState.id);
  vizState.parameter = defaultVizParameter(selectedMetadata, vizState.inputValues);
  $('vizParameter').value = vizState.parameter;
  resetViz();

  $('vizAlgorithm').addEventListener('change', event => {
    const nextId = event.target.value;
    const previousId = vizState.id;
    const nextMetadata = VISUALIZER_BY_ID.get(nextId);
    const parameter = defaultVizParameter(nextMetadata, vizState.inputValues);
    if (!resetViz({ id: nextId, parameter })) $('vizAlgorithm').value = previousId;
  });

  $('vizGenerate').addEventListener('click', () => {
    const metadata = VISUALIZER_BY_ID.get(vizState.id);
    if (metadata.inputType === 'fixed') {
      resetViz();
      toast('Đã nạp lại ví dụ mô phỏng.');
      return;
    }
    const raw = $('vizArray').value.trim();
    const parts = raw.split(/[\s,;]+/).filter(Boolean);
    if (!parts.length || parts.length > 24 || parts.some(value => !/^-?(0|[1-9]\d*)$/.test(value) || !Number.isSafeInteger(Number(value)) || Number(value) < 0 || Number(value) > 999)) {
      toast('Hãy nhập 1–24 số nguyên từ 0 đến 999, cách nhau bằng dấu phẩy.', 'error');
      return;
    }
    const inputValues = parts.map(Number);
    let target = vizState.target;
    if (metadata.targetLabel) {
      const rawTarget = $('vizTarget').value.trim();
      target = Number(rawTarget);
      if (!rawTarget || !Number.isSafeInteger(target)) {
        toast('Giá trị mục tiêu phải là một số nguyên hợp lệ.', 'error');
        return;
      }
    }
    const parameter = metadata.parameterLabel ? $('vizParameter').value : vizState.parameter;
    if (resetViz({ inputValues, target, parameter })) {
      const usesSortedCopy = ['binary', 'two-pointers'].includes(vizState.id) && !vizState.inputWasSorted;
      toast(usesSortedCopy ? 'Đã nạp dữ liệu. Thuật toán sẽ dùng bản sao đã sắp xếp.' : 'Đã nạp dữ liệu mới.');
    }
  });

  $('vizNext').addEventListener('click', () => { stopViz(); nextViz(); });
  $('vizPrev').addEventListener('click', () => {
    stopViz();
    vizState.index = Math.max(0, vizState.index - 1);
    updateVizFrame();
  });
  $('vizReset').addEventListener('click', () => resetViz());
  $('vizPlay').addEventListener('click', () => {
    stopViz();
    if (vizState.index >= vizState.frames.length - 1) return;
    vizState.timer = setInterval(nextViz, vizState.speed);
  });
  $('vizPause').addEventListener('click', stopViz);
  $('vizSpeed').addEventListener('input', event => {
    vizState.speed = 1750 - Number(event.target.value);
    $('vizSpeedLabel').textContent = vizState.speed <= 400 ? 'Nhanh' : vizState.speed >= 1250 ? 'Chậm' : 'Trung bình';
    if (vizState.timer !== null) {
      stopViz();
      vizState.timer = setInterval(nextViz, vizState.speed);
    }
  });
  document.addEventListener('keydown', event => {
    if (!['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName) &&
        ['ArrowLeft', 'ArrowRight'].includes(event.key) && PAGE === 'visualizer') {
      stopViz();
      if (event.key === 'ArrowRight') nextViz();
      else {
        vizState.index = Math.max(0, vizState.index - 1);
        updateVizFrame();
      }
    }
  });
  window.addEventListener('pagehide', stopViz);
}
function practiceView(){return practiceHubView()}
function practiceHubView(){const p=progress();const currentSolved=EXTERNAL_PROBLEMS.filter(x=>p.manuallySolvedProblemIds.includes(x.id)).length;
return `${pageHero('Practice Hub / External judges','Luyện thuật toán trên nền tảng thật','Tìm bài theo chủ đề, mức độ và nền tảng. Việc nộp và chấm code diễn ra tại Online Judge; Mastering DSA chỉ lưu trạng thái bạn tự xác nhận trên trình duyệt.')}
 <section class="practice-hub-intro card"><div><span class="eyebrow">LEARN → PRACTICE → IMPROVE</span><h2>Tìm bài và bắt đầu luyện tập</h2><p class="small">Mở đề gốc trên Online Judge, sau đó quay lại để tự lưu tiến độ. Trạng thái này không thay thế kết quả Accepted/AC.</p></div><div class="hub-highlight"><strong>${EXTERNAL_PROBLEMS.length}</strong><span>Bài tuyển chọn</span><small>${currentSolved} bài tự đánh dấu đã giải</small></div></section>
 <details class="card hub-platforms" aria-labelledby="hubPlatformsHeading"><summary><span><strong id="hubPlatformsHeading">5 nền tảng luyện tập</strong><small>LeetCode · VNOJ · Codeforces · AtCoder · CSES</small></span><span class="hub-platforms-toggle">Xem nền tảng</span></summary><div class="hub-platform-grid">${PRACTICE_PLATFORMS.map(x=>`<article class="card hub-platform"><div class="hub-platform-header"><span class="hub-logo" aria-hidden="true">${esc(x.short)}</span><h3>${esc(x.name)}</h3></div><p>${esc(x.description)}</p><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer" class="inline-link">Truy cập ${esc(x.name)} ${I('external')}</a></article>`).join('')}</div></details>
 <section class="section" id="practiceRoot"><div class="section-title"><div><h2>Bài tập kinh điển</h2><p class="small">Độ khó là gợi ý học tập của Mastering DSA, không thay thế rating của nền tảng.</p></div><span id="hubCount" role="status" aria-live="polite" class="pill blue">${EXTERNAL_PROBLEMS.length} bài</span></div>
 <div class="hub-filters"><input type="search" id="hubSearch" class="field" placeholder="Tìm tên bài, dạng bài..." aria-label="Tìm bài luyện" value="${esc(qs.get('q')||'')}"><select class="field" id="hubPlatform" aria-label="Lọc nền tảng"><option value="all">Tất cả nền tảng</option>${PRACTICE_PLATFORMS.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select><select class="field" id="hubTopic" aria-label="Lọc dạng bài"><option value="all">Tất cả dạng bài</option>${[...new Set(EXTERNAL_PROBLEMS.map(x=>x.topic))].sort().map(t=>`<option value="${esc(t)}">${esc(t)}</option>`).join('')}</select><select class="field" id="hubDifficulty" aria-label="Lọc độ khó"><option value="all">Mọi độ khó</option><option value="Easy">Nhập môn</option><option value="Medium">Trung cấp</option><option value="Hard">Nâng cao</option></select><select class="field" id="hubStatus" aria-label="Lọc trạng thái"><option value="all">Mọi trạng thái</option><option value="Unseen">Chưa làm</option><option value="Attempted">Đã thử</option><option value="Solved">Tự đánh dấu đã giải</option><option value="bookmarks">Đã lưu</option></select></div>
 <div id="hubList" class="hub-list"></div><nav id="hubPagination" class="hub-pagination" aria-label="Phân trang bài tập"></nav><p class="notice" style="margin-top:1rem">Trạng thái do bạn tự đánh dấu trong trình duyệt này; không xác minh Accepted/AC từ nền tảng bên ngoài. Link bài có thể thay đổi bởi website gốc.</p></section>
`}
let hubPage=1;const HUB_PAGE_SIZE=8;
function hubFiltered(){const p=progress();const query=(document.getElementById('hubSearch')?.value||'').trim().toLocaleLowerCase();const platform=document.getElementById('hubPlatform').value;const topic=document.getElementById('hubTopic').value;const difficulty=document.getElementById('hubDifficulty').value;const status=document.getElementById('hubStatus').value;
return EXTERNAL_PROBLEMS.filter(x=>{if(query&&!`${x.title} ${x.topic} ${x.goal} ${x.platform}`.toLocaleLowerCase().includes(query))return false;if(platform!=='all'&&platform!==x.platform)return false;if(topic!=='all'&&topic!==x.topic)return false;if(difficulty!=='all'&&difficulty!==x.difficulty)return false;if(status==='bookmarks')return p.bookmarks.includes(x.id);return status==='all'||statusForProblem(x.id,p)===status})}
function renderPracticeHub(){const root=document.getElementById('hubList');if(!root)return;const p=progress();const items=hubFiltered();const pageCount=Math.max(1,Math.ceil(items.length/HUB_PAGE_SIZE));hubPage=Math.min(Math.max(1,hubPage),pageCount);const start=(hubPage-1)*HUB_PAGE_SIZE;const visible=items.slice(start,start+HUB_PAGE_SIZE);document.getElementById('hubCount').textContent=`${items.length} / ${EXTERNAL_PROBLEMS.length} bài`;
const labels={Easy:'Nhập môn',Medium:'Trung cấp',Hard:'Nâng cao'};
root.innerHTML=visible.map(x=>{const platform=PRACTICE_PLATFORMS.find(p=>p.id===x.platform);const state=statusForProblem(x.id,p),saved=p.bookmarks.includes(x.id),attempted=p.attemptedProblemIds.includes(x.id);return `<article class="hub-problem card" id="hub-${esc(x.id)}"><div class="hub-problem-main"><div class="hub-problem-top"><span class="hub-source">${esc(platform?.name||x.platform)}</span><span class="pill ${x.difficulty==='Easy'?'green':x.difficulty==='Medium'?'amber':'red'}">${labels[x.difficulty]}</span><span class="pill">Level ${x.level}</span></div><h3>${esc(x.title)}</h3><p class="small">${esc(x.goal)}</p><div class="hub-tags"><span>${I('layers')}${esc(x.topic)}</span><span>${statusTag(state)}</span></div><details class="hub-tip"><summary>Gợi ý tư duy</summary><p class="small">${esc(x.hint)}</p></details></div><div class="hub-problem-actions"><a class="btn primary" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer" aria-label="Mở bài ${esc(x.title)} trên ${esc(platform?.name)}">Mở đề gốc ${I('external')}</a><button class="btn outline small" data-hub-action="attempt" data-hub-id="${x.id}" type="button">${attempted?'Bỏ dấu đã thử':'Đánh dấu đã thử'}</button><button class="btn outline small" data-hub-action="solved" data-hub-id="${x.id}" type="button">${state==='Solved'?'✓ Bỏ dấu đã giải':'✓ Tự đánh dấu đã giải'}</button><button class="btn outline small" data-hub-action="bookmark" data-hub-id="${x.id}" type="button" aria-pressed="${saved}" aria-label="${saved?'Bỏ lưu':'Lưu'} bài ${esc(x.title)}">${I('bookmark')} ${saved?'Đã lưu':'Lưu'}</button></div></article>`}).join('')||'<div class="card empty"><h3>Không có bài phù hợp</h3><p>Thử đổi nền tảng, dạng bài hoặc xóa bộ lọc.</p></div>';
const pager=document.getElementById('hubPagination');if(pager)pager.innerHTML=pageCount>1?`<span class="small" aria-live="polite">Hiển thị ${start+1}–${Math.min(start+HUB_PAGE_SIZE,items.length)} / ${items.length} bài</span><div class="hub-pagination-actions"><button class="btn outline small" type="button" data-hub-page="-1" ${hubPage===1?'disabled':''}>${I('prev')} Trước</button><span class="pill">Trang ${hubPage}/${pageCount}</span><button class="btn outline small" type="button" data-hub-page="1" ${hubPage===pageCount?'disabled':''}>Sau ${I('next')}</button></div>`:''}
function initPracticeHub(){const search=document.getElementById('hubSearch');search?.addEventListener('input',()=>{hubPage=1;renderPracticeHub()});for(const id of ['hubPlatform','hubTopic','hubDifficulty','hubStatus'])document.getElementById(id)?.addEventListener('change',()=>{hubPage=1;renderPracticeHub()});const requested=qs.get('problem');const found=EXTERNAL_PROBLEMS.find(x=>x.id===requested);if(found){document.getElementById('hubPlatform').value=found.platform;const index=hubFiltered().findIndex(x=>x.id===found.id);hubPage=Math.floor(Math.max(0,index)/HUB_PAGE_SIZE)+1;}
 document.getElementById('practiceRoot').addEventListener('click',e=>{const pageBtn=e.target.closest('button[data-hub-page]');if(pageBtn){hubPage+=Number(pageBtn.dataset.hubPage);renderPracticeHub();document.getElementById('hubPagination')?.scrollIntoView({block:'nearest'});return}const btn=e.target.closest('button[data-hub-action]');if(!btn)return;const item=EXTERNAL_PROBLEMS.find(x=>x.id===btn.dataset.hubId);if(!item)return;const action=btn.dataset.hubAction;const key=action==='attempt'?'attemptedProblemIds':action==='solved'?'manuallySolvedProblemIds':'bookmarks';const was=progress()[key].includes(item.id);updateProgress(p=>{let updated=toggleIn(p,key,item.id);if(action==='solved'&&!was)updated=setIn(updated,'attemptedProblemIds',item.id,true);if(action==='attempt'&&was)updated=setIn(updated,'manuallySolvedProblemIds',item.id,false);return record(updated,`${was?'Bỏ dấu':'Đánh dấu'} ${item.title} (${item.platform})`)});renderPracticeHub();document.querySelector(`[data-hub-action="${action}"][data-hub-id="${item.id}"]`)?.focus();toast('Đã lưu trạng thái cục bộ.');});renderPracticeHub();if(found)document.getElementById('hub-'+found.id)?.scrollIntoView({block:'center'});}
function initPractice(){return initPracticeHub()}

function contestSmallCard(c){return `<a class="card contest-card hover" href="${url('05-Competitive-Programming/?id='+c.id+'#detail')}"><div class="contest-card__head">${contestLogo(c)}<div class="contest-card__title-group"><h3>${esc(c.name)}</h3><div class="fine">${esc(c.type)}</div></div></div><p class="contest-card__description">${esc(c.summary)}</p><span class="inline-link small contest-card__link">Xem giới thiệu & lộ trình ${I('arrow')}</span></a>`}
function contestDetails(c){const refs=c.skills.map(s=>`<span class="pill blue">${esc(s)}</span>`).join('');const link=c.id==='vnoi'?'VNOJ chính thức':'Trang chủ giải đấu';
 return `<section id="detail" class="section contest-detail"><div class="card"><div class="flex between wrap"><div class="contest-detail__intro">${contestLogo(c,'detail')}<div><span class="eyebrow">${esc(c.type)}</span><h2 style="margin-top:.7rem">${esc(c.long)}</h2><p style="margin-bottom:0">${esc(c.summary)}</p></div></div>${linkButton(url('05-Competitive-Programming/'),'Tất cả giải đấu','outline')}</div><div class="grid two" style="margin-top:1.4rem"><div><h3>Đối tượng & thể thức</h3><p class="small"><strong>Đối tượng:</strong> ${esc(c.audience)}</p><p class="small"><strong>Hình thức:</strong> ${esc(c.format)}</p><div class="callout warn">${esc(c.note)} Luôn kiểm tra điều lệ của năm và vòng thi cụ thể.</div></div><div><h3>Kỹ năng cần chuẩn bị</h3><div class="flex wrap" style="gap:.4rem">${refs}</div><div style="margin-top:1.2rem">${externalLink(c.officialUrl,link)}</div><div style="margin-top:.55rem">${externalLink(c.resourceUrl,'Tài liệu / thông tin liên quan')}</div></div></div></div></section>`}
// v0.1.4: full-frame photo showcase, autoplay-only, without cropping.
// Editorial imagery supplied by the site creator, not an organizer endorsement.
function contestMomentsSection(){
 const photos=[
  {file:'icpc-mien-nam-2026-thi-dau.jpg',alt:'Thí sinh tập trung làm bài tại ICPC Miền Nam 2026, với băng thông tin cuộc thi ở phía dưới',name:'Không khí phòng thi'},
  {file:'icpc-mien-nam-2026-ky-niem.jpg',alt:'Ảnh kỷ niệm nhóm tham gia ICPC Miền Nam 2026 tại địa điểm tổ chức',name:'Kỷ niệm cùng cuộc thi'}
 ];
 return `<section class="moments-feature" id="contest-moments" aria-labelledby="moments-title">
   <div class="moments-feature__media" id="momentsGallery" aria-label="Ảnh thực tế từ ICPC Miền Nam 2026">
     ${photos.map((p,i)=>`<img class="moments-feature__image ${i===0?'is-active':''}" data-moment-slide="${i}" aria-hidden="${i===0?'false':'true'}" src="${url('assets/images/contests/moments/'+p.file)}" alt="${esc(p.alt)}" ${i===0?'fetchpriority="high"':'loading="lazy"'} decoding="async"/>`).join('')}
     <span class="moments-feature__count" id="momentsCounter" aria-hidden="true">01 / 02</span>
   </div>
   <div class="moments-feature__content">
     <span class="moments-feature__kicker">KHOẢNH KHẮC THỰC TẾ · ICPC MIỀN NAM 2026</span>
     <h2 id="moments-title">Dấu ấn thi đấu</h2>
     <p>Hai khoảnh khắc từ phòng thi đến buổi kỷ niệm — nơi kiến thức DSA trở thành trải nghiệm thi đấu thực tế.</p>
     <div class="moments-feature__bottom"><span id="momentsCaption" class="moments-feature__caption">Không khí phòng thi</span><a class="moments-feature__link" href="#contest-list">Khám phá các giải đấu ${I('arrow')}</a></div>
   </div>
 </section>`;
}
function initContestMoments(){
 const gallery=document.getElementById('momentsGallery');if(!gallery)return;
 const slides=[...gallery.querySelectorAll('[data-moment-slide]')];
 const counter=document.getElementById('momentsCounter');
 const caption=document.getElementById('momentsCaption');
 const names=['Không khí phòng thi','Kỷ niệm cùng cuộc thi'];
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let current=0, visible=true, interval=null;
 function show(index){current=index;slides.forEach((s,i)=>{const active=i===current;s.classList.toggle('is-active',active);s.setAttribute('aria-hidden',String(!active))});counter.textContent=`${String(current+1).padStart(2,'0')} / 02`;caption.textContent=names[current]}
 function stop(){if(interval){clearInterval(interval);interval=null}}
 function refresh(){stop();if(!document.hidden&&visible&&!reduced.matches&&slides.length>1)interval=setInterval(()=>show((current+1)%slides.length),4800)}
 if('IntersectionObserver' in window){const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()},{threshold:0.08});observer.observe(gallery);window.addEventListener('pagehide',()=>observer.disconnect(),{once:true})}
 document.addEventListener('visibilitychange',refresh);
 if(reduced.addEventListener)reduced.addEventListener('change',refresh);
 window.addEventListener('pagehide',stop,{once:true});
 show(0);refresh();
}
function contestsView(){const selected=CONTESTS.find(c=>c.id===qs.get('id'));return `${pageHero('Khu vực thi đấu','Lập trình thi đấu','Tìm hiểu ICPC, Olympic Tin học Sinh viên, VNOI/VNOJ và các nền tảng luyện thi. Thể thức và điều kiện tham gia phải kiểm tra tại trang tổ chức theo từng năm.')}
 ${contestMomentsSection()}
 <section id="contest-list" class="section contest-list-section"><div class="section-title"><div><h2>Giải đấu và nền tảng</h2><p class="small">Khám phá ICPC, OLP, VNOI/VNOJ và các nền tảng luyện tập.</p></div></div><div class="contest-grid">${CONTESTS.map(contestSmallCard).join('')}</div></section>
 ${selected?contestDetails(selected):''}
 <section class="section"><div class="section-title"><h2>Contest Preparation Roadmap</h2>${linkButton(url('02-DSA-Roadmap/'),'Lộ trình DSA','outline')}</div><div class="journey">${[['Foundations','Nắm kỹ năng ngôn ngữ và STL.'],['Topic Training','Luyện Search, Graph, DP và Math.'],['Past Problems','Làm đề cũ có nguồn và giới hạn thời gian.'],['Mock Contests','Tự tổ chức buổi thi giả lập.'],['Review','Phân tích lỗi, viết lại lời giải.']].map(([title,desc],i)=>`<div class="journey-item"><span class="journey-num">${i+1}</span>${title}<div class="fine" style="margin-top:.25rem;font-weight:400">${desc}</div></div>`).join('')}</div></section><section class="grid two"><div class="card"><h2>${I('clock')} Lịch thi</h2><p>Website chưa kết nối dữ liệu lịch thời gian thực. Không hiển thị ngày thi hay đồng hồ đếm ngược không được xác minh.</p>${externalLink('https://www.olp.vn/','OLP cập nhật') }<br>${externalLink('https://icpc.global/','ICPC cập nhật')}<br>${externalLink('https://oj.vnoi.info/contests/','VNOJ contest')}</div><div class="card"><h2>${I('book')} Đề luyện và chiến thuật</h2><p>Chọn giải theo đối tượng, xem thể lệ rồi tự xây lịch luyện tập. Khi luyện bài, ghi lại giả định thuật toán, độ phức tạp và các trường hợp sai.</p>${linkButton(url('04-Practice-Problems/'),'Mở kho bài tập')}</div></section>`}
function dashboardView(){const p=progress(),done=p.completedTopicIds.length,pct=percentage(done,TOPICS.length),validIds=new Set(EXTERNAL_PROBLEMS.map(x=>x.id));
 const solved=p.manuallySolvedProblemIds.filter(id=>validIds.has(id)).length,attempted=p.attemptedProblemIds.filter(id=>validIds.has(id)).length,bookmarks=p.bookmarks.filter(id=>validIds.has(id)).length;
 const recent=p.activity.slice(0,6),savedProblems=EXTERNAL_PROBLEMS.filter(x=>p.bookmarks.includes(x.id)),next=TOPICS.find(t=>!p.completedTopicIds.includes(t.id));
 return `${pageHero('Thống kê học tập','Tiến độ học tập','Thống kê được tính từ hoạt động bạn tự lưu trên trình duyệt hiện tại; không có tài khoản đăng nhập và không đồng bộ nhiều thiết bị.')}
 <section class="grid four" style="margin-bottom:1.5rem">${metricCard('target',pct+'%','Tiến độ học DSA')}${metricCard('book',`${done}/${TOPICS.length}`,'Chủ đề đã tự hoàn thành')}${metricCard('checkcircle',solved,'Bài tự đánh dấu giải')}${metricCard('bookmark',bookmarks,'Bài đã lưu')}</section>
 <div class="dash-layout"><div><section class="card" style="margin-bottom:1.15rem"><div class="section-title"><h2>Tiến độ theo cấp độ</h2><a class="inline-link small" href="${url('02-DSA-Roadmap/')}">Xem Roadmap →</a></div>${LEVELS.map(l=>`<div style="margin:.8rem 0"><div class="progress-meta"><span>Level ${l.id} · ${esc(l.vi)}</span><strong>${topicPct(l.id,p)}%</strong></div>${progressBar(topicPct(l.id,p))}</div>`).join('')}</section><section class="card"><div class="section-title"><h2>Bài luyện của tôi</h2><a class="inline-link small" href="${url('04-Practice-Problems/')}">Mở Practice Hub →</a></div><div class="card flat soft"><strong>${attempted}</strong><div class="fine">Bài đã thử ít nhất một lần · số bài đã giải được thống kê ở phía trên</div></div><h3 style="margin-top:1.2rem">Bài đã lưu</h3>${savedProblems.length?savedProblems.map(x=>`<div class="mini-contest"><span>${esc(x.title)}</span><a class="inline-link small" href="${url('04-Practice-Problems/?problem='+x.id)}">Mở bài →</a></div>`).join(''):'<p class="small">Chưa lưu bài nào. Bạn có thể bookmark trong Practice Hub.</p>'}</section></div><div><section class="card" style="margin-bottom:1.15rem"><h2>Tiếp tục học</h2>${next?`<span class="pill blue">Level ${next.level}</span><h3 style="margin-top:.6rem">${esc(next.title)}</h3><p class="small">${esc(next.summary)}</p>${linkButton(url('02-DSA-Roadmap/lessons/?topic='+next.id),'Học chủ đề tiếp theo')}`:'<p>Bạn đã đánh dấu hoàn thành toàn bộ chủ đề hiện có.</p>'}</section><section class="card" style="margin-bottom:1.15rem"><h2>Hoạt động gần đây</h2>${recent.length?`<ul class="activity-list">${recent.map(a=>`<li><span>${esc(a.label)}</span><time class="fine" datetime="${esc(a.time)}">${new Date(a.time).toLocaleDateString('vi-VN')}</time></li>`).join('')}</ul>`:'<div class="empty"><h3>Chưa có hoạt động</h3><p>Thử đánh dấu một bài học hoặc bài luyện.</p></div>'}</section><section class="card"><h2>Quản lý dữ liệu</h2><p class="small">Dữ liệu lưu trong localStorage của trình duyệt này, có thể mất nếu bạn xóa dữ liệu website hoặc đổi thiết bị.</p><div class="flex wrap"><button id="exportProgress" type="button" class="btn outline small">${I('external')} Xuất JSON</button><button id="resetProgress" type="button" class="btn outline small">${I('reset')} Xóa tiến độ</button></div><div class="notice">Không thu thập dữ liệu cá nhân; bản demo chưa có backend.</div></section></div></div>`;
}
function initDashboard(){document.getElementById('resetProgress')?.addEventListener('click',()=>{if(!window.confirm('Xóa toàn bộ tiến độ tự lưu trên trình duyệt này? Không thể hoàn tác.'))return;try{localStorage.removeItem(STORAGE_KEY);location.reload()}catch{toast('Không thể xóa dữ liệu trên thiết bị.','error')}});document.getElementById('exportProgress')?.addEventListener('click',()=>{const blob=new Blob([JSON.stringify(progress(),null,2)],{type:'application/json'});const objectURL=URL.createObjectURL(blob);const a=document.createElement('a');a.href=objectURL;a.download='mastering-dsa-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(objectURL),1000);toast('Đã tạo file JSON để sao lưu.')})}
function resourcesView(){return `${pageHero('Learning Materials','Tài liệu & tham khảo','Nguồn tra cứu thuật toán, C++ STL, luyện thi và thuật ngữ. Các liên kết mở nguồn gốc bên ngoài; Mastering DSA không sở hữu nội dung đó.')}
 <section class="card resource-filters" style="margin-bottom:1.2rem"><div class="grid two"><div><label class="label" for="resourceSearch">Tìm tài liệu</label><input id="resourceSearch" class="field" type="search" placeholder="Nhập từ khóa: C++, algorithms, contest..."/></div><div><label class="label" for="resourceCategory">Loại nguồn</label><select id="resourceCategory" class="field"><option value="all">Tất cả</option>${[...new Set(RESOURCES.map(x=>x.category))].map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select></div></div></section>
 <section id="resourceList" class="grid resource-grid">${resourceCards(RESOURCES)}</section><section class="section grid two"><div class="card"><h2>${I('book')} DSA Glossary</h2><p class="small">Thuật ngữ thường gặp khi học và đọc tài liệu kỹ thuật.</p><div class="glossary-list">${GLOSSARY.map(g=>`<details class="glossary-item"><summary>${esc(g.term)}</summary><p class="small">${esc(g.definition)}</p></details>`).join('')}</div></div><div class="card"><h2>${I('info')} Cách sử dụng tài liệu</h2><p class="small">Ưu tiên đọc theo chủ đề đang học trong Roadmap. Mỗi nguồn bên ngoài có mục đích riêng:</p><ul class="list-clean"><li><strong>C++ Reference:</strong> tra cứu cú pháp và STL.</li><li><strong>CP-Algorithms:</strong> đọc sâu về thuật toán.</li><li><strong>USACO Guide:</strong> tham khảo lộ trình và bài tập theo trình độ.</li><li><strong>Online Judge:</strong> mở đề, nộp code và xem kết quả tại nền tảng gốc.</li></ul><hr class="divider"><h3>Chính sách nội dung</h3><p class="small">Đề bài và kết quả chấm thuộc nền tảng bên ngoài. Mastering DSA chỉ lưu việc bạn tự đánh dấu đã thử hoặc đã giải trên trình duyệt này.</p></div></section>`}
function resourceCards(list){return list.map(x=>`<article class="card resource-card hover"><span class="pill blue">${esc(x.category)}</span><h3 style="margin-top:.85rem">${esc(x.title)}</h3><p class="small">${esc(x.description)}</p><div class="flex between"><span class="fine">${esc(x.language)} · ${esc(x.level)}</span>${externalLink(x.url,'Mở')}</div></article>`).join('')||'<div class="card empty"><h3>Không tìm thấy tài liệu</h3><p>Thử thay đổi từ khóa hoặc nhóm tài liệu.</p></div>'}
function initResources(){for(const id of ['resourceSearch','resourceCategory'])document.getElementById(id)?.addEventListener('input',()=>{const q=document.getElementById('resourceSearch').value.toLocaleLowerCase(),cat=document.getElementById('resourceCategory').value;document.getElementById('resourceList').innerHTML=resourceCards(RESOURCES.filter(r=>(cat==='all'||r.category===cat)&&`${r.title} ${r.description} ${r.category}`.toLocaleLowerCase().includes(q)))})}
function initRoadmap(){const render=()=>{document.getElementById('roadmapList').innerHTML=roadmapLevels(progress(),document.getElementById('levelFilter').value,document.getElementById('roadStatus').value);const anchor=location.hash.match(/^#level-(\d+)$/);if(anchor){const target=document.getElementById('level-'+anchor[1]);if(target)target.open=true}};for(const id of ['levelFilter','roadStatus'])document.getElementById(id)?.addEventListener('change',render);render()}
function initLesson(){document.getElementById('completeTopic')?.addEventListener('click',e=>{const id=e.currentTarget.dataset.id,old=progress().completedTopicIds.includes(id);updateProgress(p=>record(toggleIn(p,'completedTopicIds',id),`${old?'Bỏ hoàn thành':'Hoàn thành'} chủ đề ${TOPICS.find(t=>t.id===id)?.title||id}`));toast('Đã cập nhật tiến độ.');const oldScroll=window.scrollY;renderLayout(lessonView());initLesson();window.scrollTo(0,oldScroll)});
 document.getElementById('copyCode')?.addEventListener('click',async()=>{const code=document.getElementById('lessonCode')?.innerText||'';try{await navigator.clipboard.writeText(code);toast('Đã sao chép code C++.')}catch{toast('Không thể sao chép tự động, hãy chọn và copy thủ công.','error')}});
 document.querySelectorAll('.quiz-options button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.quiz-options button').forEach(x=>x.classList.remove('correct','wrong'));const correct=b.dataset.answer==='correct';b.classList.add(correct?'correct':'wrong');document.getElementById('quizResult').textContent=correct?'✓ Chính xác. Hãy tiếp tục phần bài tập.':'Chưa đúng. Xem lại phần phân tích độ phức tạp ở trên.'}))}
const pages={home:homeView,roadmap:roadmapView,lesson:lessonView,visualizer:visualizerView,practice:practiceView,contests:contestsView,dashboard:dashboardView,resources:resourcesView};
function run(){try{const fn=pages[PAGE]||homeView;renderLayout(fn());if(PAGE==='roadmap')initRoadmap();else if(PAGE==='lesson')initLesson();else if(PAGE==='visualizer')initViz();else if(PAGE==='practice')initPractice();else if(PAGE==='dashboard')initDashboard();else if(PAGE==='resources')initResources();else if(PAGE==='contests')initContestMoments();}catch(e){console.error('Mastering DSA render failed:',e);document.getElementById('app').innerHTML=`<main class="shell" style="padding:3rem 0"><h1>Không thể tải trang</h1><p>Đã xảy ra lỗi khi khởi tạo giao diện. Vui lòng tải lại trang hoặc kiểm tra Console.</p><a href="${url('')}" class="btn primary">Về trang chủ</a></main>`}}
run();
