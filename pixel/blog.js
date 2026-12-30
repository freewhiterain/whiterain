const icons = {
  disk: [
    '.kkkkkkkkkkkkk..','kbbkwwwwwwkbbbk.','kbvkwwwwkkkbbvbk','kbvkwwwwkkkbbvbk',
    'kbvkwwwwkkkbbvbk','kbvkkkkkkkkbbvbk','kbbbbbbbbbbbbvbk','kbbkkkkkkkkkkvbk',
    'kbkwwwwwwwwwwkvk','kbkwwwwwwwwwwkvk','kbkwllllllwwwkvk','kbkwwwwwwwwwwkvk',
    'kbkwllllllwwwkvk','kvkwwwwwwwwwwkvk','kvkcccccccccckvk','.kkkkkkkkkkkkkk.'
  ],
  pen: [
    '...........kk...','..........kttk..','.........khttfk.','........kkhtffk.',
    '.......kykkffk..','......kyookkk...','.....kyooofk....','....kyooofk.....',
    '...kyooofk......','..kyooofk.......','.kkyoofk........','.kwkofk.........',
    '.kwwkk..........','kkiwk...........','kkik............','kk..............'
  ],
  cup: [
    '.....n...n......','....n...n.......','.....n...n......','................',
    '.kkkkkkkkkkkk...','.kttttttttttkkk.','.ktwwttttttfkwkk','.ktwtttttttfk..k',
    '.ktwtttttttfk..k','.ktttttttttfkwkk','.ktttttttttfkkk.','..kfffffffkk....',
    '...kkkkkkkk.....','kllllllllllllk..','.kkkkkkkkkkkk...','................'
  ],
  screen: [
    '................','.kkkkkkkkkkkkkk.','kwwwwwwwwwwwwwlk','kwkkkkkkkkkkkklk',
    'kwkgiiiiiiiiiklk','kwkigiiiiiiiiklk','kwkiigiiiiiiiklk','kwkigiiiiiiiiklk',
    'kwkgiiigggiiiklk','kwkkkkkkkkkkkklk','kcccccccccccttlk','.kkkkkkkkkkkkkk.',
    '......kllk......','....kkkllkkk....','...kkkkkkkkkk...','................'
  ],
  plant: [
    '..........kkkk..','..kk.....kmmggk.','.kmggk..kmgggek.','.kmggek.kgeeeek.',
    '..keeek.kdeekk..','...kkkekekk.....','......kek.......','......kek.......',
    '..kkkkkkkkkkk...','..koooooooofk...','..kkkkkkkkkkk...','...kttttttfk....',
    '...ktyttttfk....','...kttttttfk....','....kfffffk.....','.....kkkkk......'
  ]
};

const posts = [
  ['disk','开发','2026-12-08','给自己的博客写了一个本地搜索',
    '上周想找以前记过的一个 CSS 小技巧。我记得文里有只小猫，却完全想不起标题。翻到第三页时，我决定先停下来，给博客做个搜索。',
    '这个站只有几十篇短文。每次发布时，我把文章的标题、日期和正文写进一个小文件，等读者按下斜杠键，再把文件读进来。',
    '第一版只查标题，当然没能找到那只猫。现在我把正文也算上，标题匹配的结果排在前面。回到首页，按一下 /，试试看。'],
  ['pen','设计','2026-11-21','在 16 × 16 的格子里画一只猫',
    '第一稿像只狐狸。把耳朵缩短一格，把脸颊各往外挪一格，终于有了一点猫样。',
    '我习惯先用单色画剪影，然后把画布缩回原尺寸。如果在这么小的地方还能分清耳朵、脑袋和尾巴，就可以开始填色了。',
    '最后在眼睛上各点了一格白色。它看起来像是刚听见了猫粮袋打开的声音。'],
  ['cup','生活','2026-11-03','周六早晨，去巷口喝一杯手冲',
    '九点半，街角的店刚开门。老板在调磨豆机，门口有只橘猫趴在秤旁边，整个上午都没挪窝。',
    '今天忘了带电脑，背包里只有一本用掉半页的方格本。我先画了这只猫，又画了窗边的手摇磨豆机。回家的路上，口袋里多了一把老板塞给我的豆子。'],
  ['screen','开发','2026-10-16','用 CSS 变量整理博客的深色模式',
    '有一天晚上，我把屏幕亮度调到了最低，文章列表里的日期几乎融进了背景。于是我重新整理了颜色命名。',
    '现在只有纸面、正文、次要文字、分隔线和强调色这几种角色。切换主题时，组件继续使用同一组变量，根节点负责提供另一套颜色。',
    '最后留了一个小例外。首页那台电脑的屏幕永远亮着蓝光。'],
  ['plant','生活','2026-09-26','显示器旁边，长出了一片新叶子',
    '绿萝搬到窗边的第十七天，茎上鼓起一个小尖角。头两天还卷得很紧，今天早上终于摊开了。',
    '我给桌面的像素画也添了一片嫩绿色的叶子。它在旧版里占了六个像素，今天又长大了一点。'],
  ['pen','设计','2025-12-28','翻翻今年攒下来的配色',
    '年初建了个文件夹，专门收集路上遇到的好颜色。洗衣店的蓝色招牌、便利店的牛奶瓶、午后的公交站牌，都在里面。',
    '翻到最后才发现，我存得最多的是蓝色。新博客的链接和小猫也就这样定了下来。']
].map(([icon,category,date,title,...body])=>({icon,category,date,title,body}));

const $ = selector=>document.querySelector(selector);
const modal = $('dialog');
const article = $('article');

function show(title, back) {
  article.innerHTML = '<h2 id="heading"></h2>';
  $('#heading').textContent = title;
  $('#back').hidden = !back;
  $('#back').onclick = back || null;
  if (!modal.open) modal.showModal();
  $('#close').focus();
  modal.scrollTop = 0;
}

function paragraphs(lines) {
  for (const line of lines) {
    const p = document.createElement('p');
    p.textContent = line;
    article.append(p);
  }
}

function row(post,back) {
  const button = document.createElement('button');
  button.className = 'post';
  button.innerHTML = '<canvas width="16" height="16" aria-hidden="true"></canvas><strong></strong><small></small><time></time>';
  drawPixelArt(button.querySelector('canvas'),(_,sprite)=>sprite(0,0,icons[post.icon]));
  button.querySelector('strong').textContent = post.title;
  button.querySelector('small').textContent = post.category;
  button.querySelector('time').textContent = post.date;
  button.onclick = ()=>{
    show(post.title,back);
    const date = document.createElement('time');
    date.textContent = post.date;
    article.append(date);
    paragraphs(post.body);
  };
  return button;
}

function filterPosts(current) {
  document.querySelectorAll('.filters button').forEach(b=>b.setAttribute('aria-pressed',b===current));
  const category = current.textContent;
  $('.posts').replaceChildren(...posts.filter(p=>category==='全部'||p.category===category).map(p=>row(p)));
}
document.querySelectorAll('.filters button').forEach(b=>b.onclick=()=>filterPosts(b));
filterPosts($('.filters button'));

function archive() {
  show('文章归档');
  let year;
  for (const p of posts) {
    if (year!==p.date.slice(0,4)) {
      year=p.date.slice(0,4);
      const heading = document.createElement('h3');
      heading.textContent = year;
      article.append(heading);
    }
    article.append(row(p,archive));
  }
}
function search(value='') {
  show('搜索文章');
  const input = document.createElement('input');
  input.placeholder = '输入标题、正文或分类';
  input.type = 'search';
  input.setAttribute('aria-label','搜索文章');
  input.value = value;
  const results = document.createElement('div');
  results.setAttribute('aria-live','polite');
  article.append(input,results);
  input.oninput = ()=>{
    const query = input.value.trim().toLowerCase();
    const matches = posts.filter(p=>[p.title,p.category,p.date,...p.body].join(' ').toLowerCase().includes(query));
    matches.sort((a,b)=>Number(b.title.toLowerCase().includes(query))-Number(a.title.toLowerCase().includes(query)));
    results.replaceChildren(...matches.map(p=>row(p,()=>search(input.value))));
    if (!matches.length) results.textContent='没有找到文章，换个词试试。';
  };
  input.oninput();
  input.focus();
}
$('#about').onclick=()=>{
  show('关于林屿');
  paragraphs(['你好，我是林屿，住在杭州，平时做前端开发。下班之后喜欢画点小东西。首页那台电脑和那只蓝猫，就是在几个周末里一格一格画出来的。','这里是我的工作台。写完的小工具、反复修改的设计，还有散步时遇见的猫，都有地方放。']);
};
$('#working').onclick=()=>{
  show('最近在做什么');
  paragraphs(['在做一个像素天气小组件。晴天是一只在窗台上晒太阳的猫，下雨时它就缩回屋里，露出半条尾巴。','这周花了两个晚上画云。接下来想试试，让窗外的天色跟着日落时间一起变暗。']);
};
$('#archive').onclick=archive;
$('#search').onclick=()=>search();
$('#close').onclick=()=>modal.close();
modal.onclick=event=>{
  if(event.target!==modal) return;
  const {left,right,top,bottom}=modal.getBoundingClientRect();
  if(event.clientX<left || event.clientX>right || event.clientY<top || event.clientY>bottom) modal.close();
};
document.addEventListener('keydown',event=>{
  if(!modal.open && event.key==='/' && !event.metaKey && !event.ctrlKey){
    event.preventDefault();
    search();
  }
});
$('#theme').onclick=()=>{
  const dark=document.documentElement.classList.toggle('dark');
  $('#theme').setAttribute('aria-pressed',dark);
};
$('#top').onclick=()=>window.scrollTo(0,0);
$('#home').onclick=()=>{filterPosts($('.filters button'));window.scrollTo(0,0)};
