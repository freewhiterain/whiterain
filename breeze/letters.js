const letters = [
  {
    title: '去海边，等一座灯塔亮起',
    date: '2026-09-12', category: '旅行', art: 'beacon',
    summary: '沿着海岸线走了六公里，最后一段路，风里全是野花的气味。',
    body: [
      '出门的时候忘了带耳机。搭上去北边的公交车以后，才发现司机给每一站都起了别名。到灯塔那一站，他说，想看海的人，可以下车啦。',
      '沿着海岸线走了六公里，最后一段路，风里全是野花的气味。灯塔比明信片上的矮一点，底下有一圈蓝漆的栏杆，几只麻雀蹲在上面，齐刷刷地背对大海。',
      '我在石头上坐了一个钟头。天色渐暗的时候，背后突然有人拍手。我跟着回过头去，恰好看见那束光扫到我身边的草地上。',
      '回程车里只有我和司机。他从后视镜里看了我一眼，问，今天的海怎么样？我想了一会儿，告诉他，今天的海有花香。'
    ]
  },
  {
    title: '把早晨留给纸和笔',
    date: '2026-08-26', category: '日常', art: 'coffee',
    summary: '每天第一杯咖啡的时间，刚好够我画完窗台上的一片叶子。',
    body: [
      '这阵子起床，习惯先去厨房烧一壶水。等水开的几分钟里，我把桌上昨天剩下的东西收起来，摊开一本空白的速写簿。',
      '一开始想给自己定个规矩，每天画满一页。第三天就放弃了。窗台上那盆绿萝，每片叶子都有自己的脾气，要看清它到底往哪边卷，咖啡就快凉了。',
      '现在我只画一片。七月的最后一页，左上角小小一枚嫩叶，右下角是圆圆的杯底印子。今天才发现，那片叶子已经长到能盖住半个杯子了。'
    ]
  },
  {
    title: '坐一趟穿过稻田的慢车',
    date: '2026-07-18', category: '旅行', art: 'fields',
    summary: '绿皮小火车每天只来四次。我们在站台的树荫下，分完了半个西瓜。',
    body: [
      '小站没有检票口，站长在屋檐下修一张竹椅。我问他下一趟车什么时候来，他看了一眼天，说，够你们去买个西瓜。',
      '去村口买了半个冰西瓜，店主送了两把短柄塑料勺。我们坐在树荫下一口口挖着吃，隔着铁轨看对面的水田。风一过，秧苗就像在朝我们弯腰。',
      '火车来的时候，站长的竹椅也修好了。车上没有空调，推开窗，稻田里的热气带着水汽涌进来。那是我后来记得最清楚的夏天的味道。'
    ]
  },
  {
    title: '和猫一起读《夏日书》',
    date: '2026-06-21', category: '读书', art: 'cat',
    summary: '它从第三页开始睡，醒来时，小岛上的夏天已经过去了一半。',
    body: [
      '一只橘猫把头枕在我手腕上，正好压住书的下半页。我只好慢慢重读上半页，读到祖母和小女孩在岛上散步，两个脾气都很倔的人有一句没一句地聊天。',
      '我喜欢托芙·扬松写小岛的方式。作家知道石头朝海的那一面是什么颜色，知道草丛里哪一小块地最适合趴着看海，也知道小孩说想一个人待一会儿时，祖母应该走开多远。',
      '读这本书很适合中间被打断。猫醒了就去给它倒水，起风了就去收衣服，回来翻开，岛还在那里。'
    ]
  },
  {
    title: '搬到海边的第一个月',
    date: '2026-05-09', category: '日常', art: 'hill',
    summary: '记住回家的路，靠的是山坡上那间小白房子的红屋顶。',
    body: [
      '搬家那天，箱子在客厅堆成了小山。我坐在一个写着「冬天」的纸箱上，吃了在这里的第一顿晚饭。一碗鱼丸汤，一袋葱油饼。',
      '最先认识的是楼下的花店阿姨。她告诉我哪条巷子通向菜市场，哪条路适合黄昏去散步。要是走远了，就找山坡上的红屋顶。沿着那条小径下来，拐个弯就能看见花店。',
      '一个月过去，我还有两个箱子没拆。阳台上倒是多了一把椅子，一盆绣球，和一条用来晾泳衣的绳子。'
    ]
  }
];

const moments = [
  ['09 月 14 日', '傍晚去寄信，邮局门口那只白猫睡在了「今日已取件」的牌子下面。'],
  ['08 月 30 日', '学会辨认两种风了。吹开书页的是海风，吹乱头发的是骑车下坡。'],
  ['08 月 03 日', '下雨天的意外收获，听清了屋檐、雨棚和芭蕉叶各自的声音。'],
  ['07 月 07 日', '邻居送来六只水蜜桃。分了三只给朋友，剩下三只把整间厨房都熏香了。']
];
const $ = selector => document.querySelector(selector);
const feed = $('#feed');
const dialog = $('dialog');
const paper = $('#paper');
const back = $('#back');
const categories = {旅行:'travel', 日常:'daily', 读书:'book'};
const arrow = '<svg aria-hidden="true"><use href="#arrow"/></svg>';
const picture = art => `<span aria-hidden="true" class="picture"><span class="art ${art}"></span></span>`;
const meta = ({category, date}) => `<span class="meta"><span class="${categories[category]}">${category}</span><time datetime="${date}">${date.replaceAll('-','.')}</time></span>`;
const heading = text => `<h2 id="dialog-title">${text}</h2>`;
const paragraphs = lines => lines.map(line => `<p>${line}</p>`).join('');

function renderFeed(category) {
  const matches = letters.filter(item => category === '全部' || item.category === category);
  feed.innerHTML = matches.slice(0, 3).map(item => `
    <button class="letter" data-letter="${letters.indexOf(item)}">
      ${picture(item.art)}${meta(item)}
      <span class="story-title">${item.title}</span>
      <span class="summary">${item.summary}</span>
    </button>`).join('');
}

function list(items) {
  return items.map(item => `<button class="item" data-letter="${letters.indexOf(item)}">
    <time datetime="${item.date}">${item.date.replaceAll('-','.')}</time>${item.title}${arrow}
  </button>`).join('') || '<p>没找到相关文章，试试「海边」或「日常」。</p>';
}

let previousView;
let keyword = '';
function show(content) {
  paper.innerHTML = content;
  back.hidden = !previousView;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $('#close').focus({preventScroll:true});
}

function openView(view) {
  previousView = null;
  if (view === 'about') {
    show(heading('你好，我是林屿') + picture('hill') +
      paragraphs(['住在海边，做一些和设计有关的工作。休息日喜欢坐慢车到小镇上走走，随身带一本巴掌大的速写簿。','「有风来信」是我写给朋友们的线上手记。偶尔写书，偶尔写旅行，更多时候写的是一趟散步里遇见的小事。','谢谢你路过这里，祝你今天也有好天气。']) +
      '<p class="ink sign">林屿</p>');
  } else if (view === 'moments') {
    show(heading('日常碎片') + moments.map(([date,text]) =>
      `<div class="moment"><time>${date}</time><p>${text}</p></div>`).join(''));
  } else if (view === 'archive') {
    show(heading('文章归档') + list(letters));
  } else if (view === 'search') {
    show(heading('搜索文章') + '<input type="search" placeholder="输入标题、分类或正文关键词" aria-label="搜索文章"><div id="results" aria-live="polite"></div>');
    const input = $('#paper input');
    function filter() {
      keyword = input.value;
      const matches = letters.filter(item => [item.title,item.category,item.summary,...item.body].join(' ').includes(keyword.trim()));
      $('#results').innerHTML = list(matches);
    }
    input.value = keyword;
    filter();
    input.oninput = filter;
    input.focus();
  }
  if (view === 'search' || view === 'archive') previousView = view;
}

function read(index) {
  const item = letters[index];
  show(meta(item) + heading(item.title) + picture(item.art) + paragraphs(item.body) + '<p class="ink sign">林屿</p>');
}
document.querySelectorAll('.topics button').forEach(button => {
  button.onclick = () => {
    $('.topics [aria-pressed="true"]').setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    renderFeed(button.textContent);
  };
});
document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button?.dataset.action) openView(button.dataset.action);
  if (button?.hasAttribute('data-letter')) read(Number(button.dataset.letter));
  if (event.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  }
});
document.addEventListener('keydown', event => {
  if (event.key === '/' && !dialog.open && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    openView('search');
  }
});
$('#close').onclick = () => dialog.close();
back.onclick = () => openView(previousView);
dialog.onclose = () => { previousView = null; keyword = ''; };
renderFeed('全部');
