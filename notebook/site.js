const $ = s => document.querySelector(s);
const root = document.documentElement;
const page = $('#page');
const dialog = $('dialog');
const input = $('.query input');
const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const esc = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const external = (name, url) => `<a href="${url}" target="_blank" rel="noopener">${name}${icon('arrow')}</a>`;
const picture = name => `<span class="picture" aria-hidden="true"><span class="illustration ${name}"></span></span>`;
// The sample topics come from the articles. Changing the subjects does not require redoing the atlas.
const groups = ['全部', ...new Set(posts.map(post => post.topic))];
const topicGlyph = topic => ({Python:'python','数据库':'db',WayPoint:'branch'})[topic] || 'code';
function shelf(key) {
  try {
    const value = JSON.parse(localStorage.getItem('sea-'+key));
    if (Array.isArray(value)) return value;
  } catch {}
  return [];
}
const favorite = '收藏';
const verses = {
  day: ['海风翻过一页，光标在下一行等我。', '写到潮水涨起，船影刚好落在句末。', '风把白云吹散，我把思绪写成几行。', '一封信寄给远方，一行注释留给明天。'],
  night: ['万家灯火睡了，海上还亮着一枚光标。', '把月光折进信里，寄给明早的自己。', '今夜写到这里，余下的留给潮声。', '小窗里一盏灯，照着还没走完的路。']
};
let verse = 0;
const topicIcons = groups.map(topicGlyph);
let selected = '全部';
let compact = false;
try { compact = localStorage.getItem('sea-layout') === 'list'; } catch {}
const motion = () => root.classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
const isNight = () => root.classList.contains('night');
function setVerse() {
  if ($('#verse')) $('#verse').textContent = verses[isNight() ? 'night' : 'day'][verse];
}
function setTheme() {
  const dark = isNight();
  for (const button of [$('#theme'),$('#flight-theme')]) {
    if (!button) continue;
    button.innerHTML = icon(dark ? 'sun' : 'moon');
    button.title = dark ? '切换日景' : '切换夜景';
    button.setAttribute('aria-label',button.title);
  }
  $('meta[name="theme-color"]').content = dark ? '#0d2235' : '#d1edfa';
  verse = 0;
  setVerse();
}
$('#theme').onclick = () => {
  root.classList.toggle('night');
  setTheme();
  try { localStorage.setItem('sea-theme', isNight() ? 'night' : 'day'); } catch {}
};
if ($('#flight-theme')) $('#flight-theme').onclick = () => $('#theme').click();
if ($('#send')) $('#send').onclick = () => {
  verse = (verse + 1) % verses[isNight() ? 'night' : 'day'].length;
  setVerse();
  if (motion()==='auto') return;
  $('#verse').animate([{opacity: 0, transform: 'translateY(4px)'}, {opacity: 1, transform: 'none'}], {duration: 600});
  $('.plane g').animate([{transform: 'none'}, {transform: 'translate(10px,-5px)',opacity:0,offset:.45},
    {transform:'translate(-15px,10px)',opacity:0,offset:.5}, {transform:'none',opacity:1}], {duration:760});
};
function label(post, inArticle=false) {
  const type = groups.indexOf(post.topic);
  const interactive = post.body.some(piece => piece.lab);
  const tag = inArticle ? 'button' : 'span';
  return `<span class="byline"><span class="topic color-${type}">${icon(topicIcons[type])}${post.topic}</span>${post.subject}
    ${interactive ? `<${tag} class="has-lab">${icon('play')}互动演示</${tag}>` : ''}</span>`;
}
function card(post) {
  return `<a class="note" href="notes.html#read/${post.slug}">${picture(post.cover)}
    ${label(post)}<h3>${post.title}</h3><p>${post.summary}</p>
  </a>`;
}
function listing(items) {
  return items.map(post => `<a class="row" href="notes.html#read/${post.slug}">
    ${picture(post.cover)}<div>${label(post)}<h3>${post.title}</h3></div>${icon('arrow')}</a>`).join('');
}
function subhead(title) {
  return `<h1 class="subhead ink">${title}</h1>`;
}
function filterNotes() {
  const grid = $('#grid');
  $('#notes-heading').innerHTML = icon('code') + (selected==='全部' ? '全部文章' : selected===favorite ? '我的收藏' : esc(selected)+' 手记');
  const saved = shelf('saved'), completed = shelf('read');
  const items = posts.filter(post => selected===favorite ? saved.includes(post.slug) : selected==='全部'||post.topic===selected);
  document.querySelectorAll('.topics button').forEach(btn => btn.setAttribute('aria-pressed',btn.textContent===selected));
  grid.classList.toggle('compact',compact);
  grid.innerHTML = compact ? listing(items) : items.map(card).join('');
  if (selected===favorite && !items.length) grid.innerHTML = '<p class="empty-shelf">还没有收藏。阅读时点「收藏」，就能在这里找到那篇手记。</p>';
  for (const item of grid.querySelectorAll('a')) {
    const slug=item.hash.slice(6);
    if (completed.includes(slug)) item.classList.add('is-read');
  }
  const toggle = $('#layout');
  const action = compact ? '切换到插画视图' : '切换到列表视图';
  toggle.title = action;
  toggle.setAttribute('aria-label',action);
  toggle.innerHTML = icon(compact?'grid-view':'list-view');
}
function notes() {
  page.innerHTML = `<section aria-labelledby="notes-heading">
    <div class="section-bar"><h2 id="notes-heading">${icon('code')}全部文章</h2>
      <div class="topics" role="group" aria-label="文章主题">
        ${[...groups,favorite].map(name => `<button>${esc(name)}</button>`).join('')}
      </div>
      <button id="layout"></button>
    </div>
    <div id="grid" aria-live="polite"></div>
    <a class="archive-link" href="#archive">文章归档 ${icon('arrow')}</a>
  </section>`;
  $('.topics').onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    selected = button.textContent;
    const here=location.href.split('#')[0];
    history.replaceState(null,'',selected==='全部' ? here : '#topic/'+encodeURIComponent(selected));
    filterNotes();
    window.dispatchEvent(new CustomEvent('topicchange',{detail:selected}));
  };
  $('#layout').onclick = () => {
    compact = !compact;
    try { localStorage.setItem('sea-layout',compact?'list':'grid'); } catch {}
    filterNotes();
  };
  filterNotes();
}
function archive() {
  page.innerHTML = `<section class="inner">${subhead('文章归档')}
    ${groups.slice(1).map(group => `<h2 class="group">${group}</h2>
      ${listing(posts.filter(post => post.topic===group))}`).join('')}</section>`;
}
function project() {
  const stages = [
    {name:'需求校验', icon:'message', file:'services/slots.py',
      text:'模型从对话中提取目的地、天数和偏好，程序再和用户的原话逐项核对。换了城市，上一站的必去地点也会清空。'},
    {name:'任务分组', icon:'branch', file:'agents/planner.py',
      text:'景点、住宿、美食可以同时查。等三类地点齐了，再计算它们之间的交通。天气查询放在第二批，和交通一起跑。'},
    {name:'并行查询', icon:'merge', file:'agents/supervisor.py',
      text:'Supervisor 按分组分发任务。各个 Agent 同时查询，返回的结果按任务 ID 合并，这样晚到的结果也不会覆盖其他任务的记录。'},
    {name:'行程编排', icon:'route-path', file:'agents/itinerary/planner.py',
      text:'模型或规则先选出地点，算法安排每天的访问顺序，再检查车程、开放时间和预算。遇到冲突时，模型可以根据原因重新选点。'}
  ];
  page.innerHTML = `<section class="inner project">
    <div class="project-nav">
      <a href="#waypoint">${icon('arrow')}返回地球</a>
      <a href="#planning">${icon('route-path')}一日漫游</a>
    </div>
    <header class="project-cover">
      <h1><span>WayPoint</span></h1>
      <p>我用 Python、FastAPI 和 LangGraph 做了一个旅行助手。告诉它想去哪里、能待几天，它就会挑选景点和住处，把每天的路线画在地图上。</p>
      <div class="links">${external('GitHub 仓库',repo)}${external('系统架构',repo+'/blob/main/docs/architecture.md')}</div>
    </header>
    <h2 class="group" id="flow-title">从一句话到一份行程</h2>
    <div class="flow" role="group" aria-labelledby="flow-title">
      <div class="stages">${stages.map(step => `<button aria-controls="stage-info">
        <span>${icon(step.icon)}</span>${step.name}</button>`).join('')}</div>
      <div id="stage-info" aria-live="polite"></div>
    </div>
    <h2 class="group">项目手记</h2>
    <div class="project-entries">${listing(posts.filter(post => post.topic==='WayPoint'))}</div>
  </section>`;
  page.querySelector('.project-cover h1').append($('#waypoint-heading .wp-wordmark').cloneNode(true));
  const buttons = page.querySelectorAll('.stages button');
  function selectStage(index) {
    const stage = stages[index];
    buttons.forEach((btn,i) => btn.setAttribute('aria-pressed', i===index));
    const path = 'app/'+stage.file;
    $('#stage-info').innerHTML = `<p>${stage.text}</p>
      <div class="links">${external(icon('code')+path, repo+'/blob/main/'+path)}</div>`;
  }
  buttons.forEach((btn,index) => { btn.onclick = () => selectStage(index); });
  selectStage(0);
}
function about() {
  page.innerHTML = `<section class="inner about">${subhead('关于我')}
    ${picture('coast')}
    <div class="prose"><p>你好，我是白雨，在 GitHub 上叫 freewhiterain。</p>
      <p>这里收着一些写代码时追问过的问题。一行日志要读到哪里，数据库为了找一篇文章要走多远，还有一段旅程怎样才能少绕点路。</p>
      <p><a href="waypoint.html#project">WayPoint</a> 是其中一个项目。我把模型、地图和一条条可验证的规则接在一起，希望给旅途多留一点闲逛的时间。</p>
      <p>谢谢你读到这里。愿你合上电脑时，窗外还有晚霞。</p>
    </div><div class="links">${external('GitHub · freewhiterain','https://github.com/freewhiterain')}</div>
    </section>`;
}
function block(item) {
  if (typeof item === 'string') return `<p>${esc(item)}</p>`;
  if (item.heading) return `<h2>${item.heading}</h2>`;
  if (item.lab) return `<div data-lab="${item.lab}"></div>`;
  return window.renderSnippet(item);
}
function read(post) {
  const related = posts.find(p => p!==post && p.topic===post.topic);
  page.innerHTML = `<article class="inner article">
    ${label(post,true)}<h1>${post.title}</h1>
    <div class="prose">${post.body.map(block).join('')}</div>
    <section class="refs"><h2>延伸阅读</h2><div class="links">
      ${post.links.map(([name,url])=>external(name,url)).join('')}</div></section>
    ${related ? '<h2 class="group">同一专栏</h2>'+listing([related]) : ''}
    <a class="archive-link" href="notes.html">${icon('arrow')} 回到技术文章</a>
    </article>`;
  page.querySelectorAll('[data-lab]').forEach(host => window.mountLab(host,host.dataset.lab));
  const jump = page.querySelector('button.has-lab');
  if (jump) jump.onclick = () => {
    const lab = page.querySelector('[data-lab]');
    lab.querySelector('button:not(:disabled)').focus({preventScroll:true});
    lab.scrollIntoView({behavior:motion(), block:'center'});
  };
  window.bindSnippets(page);
}
// The primary destinations are real documents. Fragments select a detail in that
// document, including links saved when all the sections shared one homepage.
const section = document.body.dataset.page;
const title = document.title;
const documents = {home:'index.html',waypoint:'waypoint.html',lockoffer:'lockoffer.html',space:'space.html',notes:'notes.html'};
const details = {galaxy:'home',works:'home',sea:'home',shore:'home',flight:'waypoint',project:'waypoint',planning:'waypoint',postcard:'waypoint',about:'space',archive:'notes'};
function destination(slug) {
  if (Object.hasOwn(documents,slug)) return documents[slug];
  const owner = slug.startsWith('read/') || slug.startsWith('topic/') ? 'notes' : Object.hasOwn(details,slug) ? details[slug] : null;
  return owner ? documents[owner]+'#'+slug : null;
}
// Keep the projected sphere in the same place while swapping the two layouts.
function moveGlobe(previous) {
  if (!previous?.width || previous.bottom<=0 || previous.top>=innerHeight) return;
  const globe = $('.planet');
  globe.getAnimations().forEach(animation=>animation.cancel());
  const current = globe.getBoundingClientRect();
  if (!current.width) return;
  const dx = previous.left-current.left+(previous.width-current.width)/2;
  const dy = previous.top-current.top+(previous.height-current.height)/2;
  globe.animate([
    {transform:'translate('+dx+'px,'+dy+'px) scale('+previous.width/current.width+')'},
    {transform:'none'}
  ],{duration:600,easing:'cubic-bezier(.22,.75,.21,1)'});
}
function route(initial=false) {
  if (dialog.open) dialog.close();
  const slug = location.hash.slice(1);
  const target = destination(slug);
  if (target && target.split('#')[0]!==documents[section]) {
    location.replace(target);
    return;
  }
  document.title = title;
  if (section==='lockoffer') return; // Follow native anchors for the project tour and practice.
  if (section==='home') {
    if (slug==='sea') document.title='看海 · 白雨';
    if (slug==='home') window.scrollTo({top:0,behavior:initial?'instant':motion()});
    return;
  }

  const post = section==='notes' && posts.find(item => 'read/'+item.slug===slug);
  const views = {archive:[archive,'文章归档'],project:[project,'WayPoint 项目'],about:[about,'关于我']};
  const view = Object.hasOwn(views,slug) ? views[slug] : null;
  const inside = !!(post || view || section==='notes');
  const wasFlight = document.body.classList.contains('flight');
  const flight = section==='waypoint' && slug==='flight';
  const previous = !initial && motion()==='smooth' && (wasFlight || flight)
    ? $('.planet').getBoundingClientRect() : null;
  document.body.classList.toggle('flight',flight);
  document.body.classList.toggle('inside',inside);
  if ($('#landing')) $('#landing').hidden = inside;
  if ($('.notes-mast')) $('.notes-mast').hidden = !!(post || view);
  page.hidden = !inside;
  if (inside) {
    if (post) {
      document.title = post.title+' · 白雨的技术手记';
      read(post);
    } else if (view) {
      document.title = view[1]+' · 白雨';
      view[0]();
    } else {
      selected = [...groups,favorite].find(name => slug==='topic/'+encodeURIComponent(name)) || '全部';
      notes();
    }
    if (!initial) page.focus({preventScroll:true});
  } else page.replaceChildren();

  if (section==='waypoint' && (slug==='planning' || slug==='postcard')) {
    const scene = document.getElementById(slug);
    scene.scrollIntoView({behavior:'instant'});
    if (!initial) scene.focus({preventScroll:true});
    return;
  }
  if (!initial) window.scrollTo({top:0,behavior:'instant'});
  if (flight) {
    document.title='沉浸飞行 · WayPoint · 白雨';
    if (!initial) $('#leave-flight').focus({preventScroll:true});
  } else if (wasFlight && !inside) $('#open-flight').focus({preventScroll:true});
  if (!inside) moveGlobe(previous);
}

// Search never executes typed text. Only these local navigation commands can run.
function commands() {
  const dark = isNight();
  return [
    {label:'探索知识星河', glyph:'glitter', href:'#galaxy'},
    {label:'我收藏的手记', glyph:'list-view', href:'#topic/'+encodeURIComponent(favorite)},
    {label:'打开 WayPoint 项目', glyph:'branch', href:'#project'},
    {label:'打开 LockOffer 求职助手', glyph:'message', href:'#lockoffer'},
    {label:'探索 WayPoint 3D', glyph:'route-path', href:'#waypoint'},
    {label:'沉浸飞行', glyph:'expand', href:'#flight'},
    {label:'一日漫游', glyph:'route-path', href:'#planning'},
    {label:'写张明信片', glyph:'message', href:'#postcard'},
    {label:'浏览技术文章', glyph:'code', href:'#notes'},
    {label:'浏览文章归档', glyph:'list-view', href:'#archive'},
    {label:dark?'切换到日景':'切换到夜景', glyph:dark?'sun':'moon', run:() => $('#theme').click()},
    {label:'打开海岸电台', glyph:'note', run:() => $('#radio-open').click()},
    {label:$('#radio').classList.contains('playing')?'暂停轻音乐':'播放轻音乐', glyph:'tide', run:() => $('#radio-start').click()},
    {label:'进入看海模式', glyph:'expand', href:'#sea'},
    {label:'个人空间', glyph:'code', href:'#space'},
    {label:'关于白雨', glyph:'github', href:'#about'},
    {label:'回到首页', glyph:'code', href:'#home'}
  ];
}
const results = $('#choices');
let options = [];
let current = 0;
function selectResult(index) {
  if (!options.length) {
    input.removeAttribute('aria-activedescendant');
    return;
  }
  current = (index + options.length) % options.length;
  const previous = results.querySelector('[aria-selected="true"]');
  if (previous) previous.setAttribute('aria-selected', 'false');
  const row = results.children[current];
  row.setAttribute('aria-selected', 'true');
  input.setAttribute('aria-activedescendant', row.id);
  row.scrollIntoView({block:'nearest'});
}
function matches() {
  const key = input.value.trim().toLowerCase();
  const commandMode = key.startsWith('>');
  const needle = commandMode ? key.slice(1).trim() : key;
  $('#commands').innerHTML = commandMode ? icon('glass')+' 搜索文章' : '<kbd>&gt;</kbd> 站内命令';
  options = commandMode
    ? commands().filter(entry => entry.label.toLowerCase().includes(needle))
    : posts.filter(post => [post.title, post.topic, post.subject, post.summary,
        ...post.body.map(block => typeof block==='string'? block : [block.heading,block.filename,block.code].join(' '))]
      .join(' ').toLowerCase().includes(needle))
      .map(post => ({label:post.title, glyph:topicIcons[groups.indexOf(post.topic)], detail:post.subject, href:'#read/'+post.slug}));
  if (!commandMode && needle && '知识星河 知识图谱 知识星图'.includes(needle)) {
    options.unshift({label:'探索知识星河',glyph:'glitter',detail:'首页',href:'#galaxy'});
  }
  if (!commandMode && needle && 'waypoint 旅行规划助手 项目 python fastapi langgraph agent'.includes(needle)) {
    options.push({label:'WayPoint 旅行规划助手', glyph:'branch', detail:'开源项目', href:'#project'});
  }
  if (!commandMode && needle && 'lockoffer lock offer ai 求职助手 简历 模拟面试 复盘 岗位 投递 项目'.includes(needle)) {
    options.push({label:'LockOffer 求职助手', glyph:'message', detail:'项目介绍', href:'#lockoffer'});
  }
  results.innerHTML = options.map((entry,i) =>
    `<div id="choice-${i}" role="option" aria-selected="false" class="row" data-index="${i}">
       ${icon(entry.glyph)}<span>${esc(entry.label)}</span><small>${entry.detail||''}</small>${icon('enter')}
    </div>`).join('') || `<p>${commandMode?'没有匹配的命令。':'没找到相关内容。可以试试其他关键词。'}</p>`;
  selectResult(0);
}
function runOption(index) {
  const entry = options[index];
  if (!entry) return;
  dialog.close();
  if (entry.run) entry.run();
  else {
    const target = destination(entry.href.slice(1));
    if (new URL(target,location.href).href===location.href) {
      if (['#galaxy','#planning','#postcard'].includes(entry.href)) $(entry.href).scrollIntoView({behavior:motion()});
      else window.scrollTo({top:0,behavior:motion()});
    }
    else location.assign(target);
  }
}
function search() {
  if (!$('#radio-panel').hidden) $('#radio-close').click();
  input.value = '';
  dialog.showModal();
  matches();
  input.focus();
}
input.oninput = matches;
input.onkeydown = event => {
  if (event.isComposing) return;
  if (['ArrowUp','ArrowDown','Enter'].includes(event.key)) event.preventDefault();
  if (event.key==='ArrowUp') selectResult(current-1);
  if (event.key==='ArrowDown') selectResult(current+1);
  if (event.key==='Enter') runOption(current);
};
results.onpointermove = event => {
  if (event.pointerType!=='mouse') return;
  const row = event.target.closest('[data-index]');
  if (row && Number(row.dataset.index)!==current) selectResult(Number(row.dataset.index));
};
results.onclick = event => {
  const row = event.target.closest('[data-index]');
  if (row) runOption(Number(row.dataset.index));
};
$('#commands').onclick = () => {
  input.value = input.value.trim().startsWith('>')?'':'> ';
  matches();
  input.focus();
};
$('.query button').onclick = () => dialog.close();
dialog.onclick = event => { if (event.target===dialog) dialog.close(); };
$('#find').onclick = search;
if (/Mac|iPhone|iPad/.test(navigator.platform)) $('#find kbd').textContent = '⌘ K';
document.addEventListener('keydown',event => {
  if (event.isComposing || document.body.classList.contains('retreat')) return;
  if ((event.ctrlKey||event.metaKey) && event.key.toLowerCase()==='k') {
    event.preventDefault();
    if (dialog.open) dialog.close(); else search();
  } else if (!dialog.open && event.key==='/' && !event.metaKey && !event.ctrlKey && !event.altKey
    && !event.target.closest('input,textarea,[contenteditable]')) {
    event.preventDefault();
    search();
  }
});
$('#top').onclick = () => window.scrollTo({top:0,behavior:motion()});
window.addEventListener('hashchange',() => route());
setTheme();
route(true);
