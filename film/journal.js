const entries = [
  {
    image: 'train.jpg', alt: '海岸铁道上，电车趁着日落驶过路口',
    place: '镰仓', date: '2026.11.08', title: '开往黄昏的列车',
    intro: '海面亮起来的那一刻，平交道的铃声正好响了。',
    notes: [
      '原本只想在这里等一班电车。第一班驶过去时，我还低着头，在口袋里找掉了的镜头盖。',
      '第二班来得太快。栏杆升起来，一排自行车鱼贯而过。穿校服的孩子把书包扔进车筐，顺着坡道滑向海边。有人回过头喊了一句什么，几个孩子一起笑起来。',
      '到了第三班，太阳已经沉到海面上，车窗里一格一格地装满了橘子色。我按下快门，收好相机，又坐回了路边的石阶。',
      '后来我还等了两班。'
    ]
  },
  {
    image: 'rain.jpg', alt: '东京的街灯在雨夜里倒映出彩色的光',
    place: '东京', date: '2026.09.21', title: '一把伞的东京夜',
    intro: '雨把招牌上的字拆开，铺在我回去的路上。',
    notes: [
      '从便利店出来，门口的伞架只剩一把透明的长柄伞。和我的一样，只是伞柄上贴了一张小小的猫咪贴纸。',
      '我拿着热咖啡，站在屋檐下等。出租车拐过街角，尾灯在水里拖了长长的一笔。远处拉面店挂出了打烊的木牌。',
      '咖啡还剩一半的时候，一个年轻人跑了回来。他举着我的伞，指着那只猫。我听不懂他说的话，却和他一起笑了很久。'
    ]
  },
  {
    image: 'summer.jpg', alt: '仲夏绿树掩映的街道',
    place: '京都', date: '2026.07.12', title: '树荫里的星期天',
    intro: '沿着有树荫的那一侧走，结果就这样走到了城北。',
    notes: [
      '午后三点，气温高得出奇。我给自己定了个规矩，走到路口就往树荫多的方向拐。',
      '走过一家已经歇业的理发店，走过一座小小的石桥，又在自动售货机前停下来。铝罐里是冰凉的麦茶，罐身的水珠沿着手腕一路往下跑。',
      '黄昏翻看照片，我才发现自己绕了个大圈。同一家理发店出现了两次，第二次，卷帘门前多了一只睡着的猫。'
    ]
  },
  {
    image: 'snow.jpg', alt: '雪落在北海道一间红色小屋的屋顶上',
    place: '北海道', date: '2026.02.17', title: '雪落下来的声音',
    intro: '那天清晨，第一串脚印从旅馆门口一直延伸到车站。',
    notes: [
      '天还灰着，我就被窗外的铲雪声叫醒了。楼下的老人把铲子抵在膝盖上，慢慢推出一条窄路，刚好够两个人擦肩而过。',
      '从旅馆到车站的路只有七百米。我走了三十分钟，停下好多次，把冻僵的手指搁进围巾里。',
      '站台上没有人。我把相机关了，才听见雪粒落在羽绒服上的声音，像唱片开始转动、音乐还没响起的那几秒。'
    ]
  }
];

const $ = selector => document.querySelector(selector);
const modal = $('dialog');
const content = $('#content');
const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const image = entry => `<img src="${entry.image}" alt="${entry.alt}" draggable="false">`;
const meta = entry => `<div class="meta">${icon('pin')}${entry.place}<time datetime="${entry.date.replaceAll('.', '-')}">${entry.date}</time></div>`;
const wrap = i => (i + entries.length) % entries.length;
let featured = 0;
let active = 0;
let returnToArticle;

$('#stills').innerHTML = entries.map(image).join('');
$('#total').textContent = String(entries.length).padStart(2, '0');
function showCover(i) {
  featured = wrap(i);
  const entry = entries[featured];
  [...$('#stills').children].forEach((img, j) => img.classList.toggle('selected', j === featured));
  $('#caption').innerHTML = `${meta(entry)}<h1>${entry.title}</h1><p>${entry.intro}</p>
    <button class="read" data-post="${featured}">阅读手记 ${icon('read')}</button>`;
  $('#frame').textContent = String(featured + 1).padStart(2, '0');
  $('.track').style.setProperty('--progress', (featured + 1) * 100 / entries.length + '%');
  $('#stories').innerHTML = entries.map((item, j) => j === featured ? '' : `
    <article><figure>${image(item)}</figure><h3><button data-post="${j}">${item.title}</button></h3>${meta(item)}</article>
  `).join('');
}

function show(view, i = featured) {
  const previous = modal.open && modal.className;
  if (view === 'album' && previous !== 'album') {
    returnToArticle = previous === 'article' ? { index: active, scroll: modal.scrollTop } : null;
  }
  active = wrap(i);
  const entry = entries[active];
  modal.className = view;
  if (view === 'album') {
    content.innerHTML = `${image(entry)}<h2 id="modal-title">${entry.title}</h2>
      <div class="controls">
        <button class="ring back" data-step="-1" aria-label="上一张">${icon('arrow')}</button>
        ${entries.map((item, j) => `<button class="thumb ${j === active ? 'selected' : ''}" aria-label="${item.title}" aria-pressed="${j === active}" data-photo="${j}">${image(item)}</button>`).join('')}
        <button class="ring" data-step="1" aria-label="下一张">${icon('arrow')}</button>
      </div>`;
  } else if (view === 'article') {
    content.innerHTML = `${meta(entry)}<h2 id="modal-title">${entry.title}</h2>
      <button class="photo" data-photo="${active}" aria-label="在影集中查看">${image(entry)}</button>
      ${entry.notes.map(note => `<p>${note}</p>`).join('')}
      <button class="read" data-post="${wrap(active + 1)}">下一篇　${entries[wrap(active + 1)].title} ${icon('read')}</button>`;
  } else if (view === 'about') {
    content.innerHTML = `<h2 id="modal-title">关于林屿</h2>
      <p>你好，我是林屿，一个背着相机到处走路的人。</p>
      <p>「迟光」是我的影像日记。胶卷送去冲洗，隔几个星期才收到扫描件。等照片终于回到我手里，散步那天被我忘掉的细节，常常也跟着一起回来。</p>
      <p>我把那些迟到的片刻写在这里。谢谢你来读。</p>
      <button class="read" data-view="album">看看影集 ${icon('read')}</button>`;
  } else {
    content.innerHTML = view === 'search'
      ? '<h2 id="modal-title">搜索手记</h2><input id="query" type="search" placeholder="输入地点、标题或正文关键词" aria-label="搜索关键词"><div id="results" aria-live="polite"></div>'
      : '<h2 id="modal-title">全部归档</h2><div id="results"></div>';
    listEntries('');
    $('#query')?.addEventListener('input', e => listEntries(e.target.value.trim()));
  }
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  ($('#query') || $('#dismiss')).focus({ preventScroll: true });
}

function listEntries(query) {
  $('#results').innerHTML = entries.map((entry, i) => {
    const matches = [entry.title, entry.date, entry.place, entry.intro, ...entry.notes].some(text => text.includes(query));
    return matches ? `<button class="row" data-post="${i}">${image(entry)}
      <span>${entry.title}<small>${entry.date}　${entry.place}</small></span></button>` : '';
  }).join('') || '<p>没有找到这篇手记，换个关键词试试。</p>';
}

function closeView() {
  if (modal.className === 'album' && returnToArticle) {
    show('article', returnToArticle.index);
    modal.scrollTop = returnToArticle.scroll;
    $('.photo').focus({ preventScroll: true });
  } else modal.close();
}

function step(n) {
  if (!modal.open) showCover(featured + n);
  else if (modal.className === 'album') show('album', active + n);
}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const {post, photo, view, step: direction} = button.dataset;
  if (view) show(view);
  if (post != null) show('article', Number(post));
  if (photo != null) show('album', Number(photo));
  if (direction) {
    step(Number(direction));
    if (modal.open) modal.querySelector(`[data-step="${direction}"]`).focus({preventScroll: true});
  }
});
$('#dismiss').addEventListener('click', closeView);
modal.addEventListener('cancel', event => {event.preventDefault(); closeView()});
modal.addEventListener('click', event => {if (event.target === modal) closeView()});
document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.target.tagName === 'INPUT') return;
  if (event.key === 'ArrowLeft') step(-1);
  if (event.key === 'ArrowRight') step(1);
});

for (const el of [$('.feature'), modal]) {
  let start;
  el.addEventListener('touchstart', event => {start = event.touches.length === 1 ? event.touches[0] : null}, {passive: true});
  el.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(55, Math.abs(dy) * 1.5)) step(dx < 0 ? 1 : -1);
    start = null;
  }, {passive: true});
}
showCover(0);
