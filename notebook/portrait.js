// Demo selections describe work on the site, not the author's professional background.
(() => {
  const stars = [
    {label:'Canvas', glyph:'glitter', angle:-111, name:'亲手画一片星空', detail:'在云海上按住鼠标，途经的星点会一颗颗连起来。松手后，线条慢慢隐去，星空留给下一位过路人。', action:'去画星星', href:'index.html'},
    {label:'LangGraph', glyph:'branch', angle:-42, name:'旅途的分岔口', detail:'景点、住宿和餐馆可以同时找，路程却要等地点确定才能算。沿着一次旅行计划，看看几个智能体怎样分工。', action:'看协作手记', href:'notes.html#read/waypoint-parallel'},
    {label:'Python', glyph:'python', angle:16, name:'停在下一行', detail:'翻找一条迟到的请求记录，要把整本日志都读完吗？试着一步一步运行生成器，看看它在什么地方停下。', action:'试试生成器', href:'notes.html#read/python-yield'},
    {label:'Audio', glyph:'note', angle:75, name:'海风留声机', detail:'把琴声调轻，再把海浪推近一点。白天的晴窗和夜里的潮汐，各有一支自己的曲子。', action:'打开海岸电台'},
    {label:'MySQL', glyph:'db', angle:137, name:'从目录找一页', detail:'沿着博客目录查询文章，什么时候只看索引就够了？把正文加进查询里，看看多走了哪一步。', action:'读索引手记', href:'notes.html#read/innodb-covering'},
    {label:'Redis', glyph:'merge', angle:195, name:'消失的十分钟', detail:'有效期还剩十分钟，缓存却不见了。沿着一个键的去向，分清时间到了和空间不足的区别。', action:'读缓存手记', href:'notes.html#read/redis-ttl'}
  ];

  const moments = [
    {name:'此刻，在书桌前', pos:'right top', image:'月光落进书房，窗外是海港的灯火', note:'窗外落着小雨。把今晚的最后一个音，交给远处的潮声。', action:'打开海岸电台'},
    {name:'给星空写一封信', pos:'right bottom', image:'一架纸飞机飞过落日下的海湾', note:'从一条简短的诗句开始，给海岸添上纸飞机、涟漪和可以触碰的星光。', action:'去看海', href:'index.html#sea'},
    {name:'把远方连成一条线', pos:'left top', image:'列车窗前铺开的地图与指南针', note:'从车窗边展开的地图，到屏幕上一道弯弯的航迹。转动地球，看另一座城市几点天亮。', action:'看旅行项目', href:'waypoint.html'},
    {name:'给问题留一页纸', pos:'left bottom', image:'阳光照亮书架与窗台的白花', note:'有些问题，画出来才想得明白。把代码、图解和可以亲手试的小实验装进同一本手记。', action:'翻阅技术手记', href:'notes.html'}
  ];

  const dial = $('.astrolabe'), story = $('#space-view .story');
  const greeting = story.innerHTML;
  const go = ({href, action}, primary = false) => {
    const element = document.createElement(href ? 'a' : 'button');
    if (href) element.href = href;
    else element.onclick = () => $('#radio-open').click();
    if (primary) element.className = 'primary';
    element.innerHTML = action + icon(href ? 'arrow' : 'note');
    return element;
  };

  const select = chosen => {
    for (const button of dial.querySelectorAll('.orbiter')) {
      button.setAttribute('aria-pressed', button === chosen);
    }
    story.innerHTML = greeting;
    if (chosen) {
      const item = stars[chosen.dataset.star];
      story.querySelector('.eyebrow').innerHTML = icon(item.glyph) + item.label;
      $('#space-heading').textContent = item.name;
      story.querySelector('p').textContent = item.detail;
      const back = document.createElement('button');
      back.textContent = '回到自我介绍';
      back.onclick = () => {
        select();
        chosen.focus({preventScroll:true});
      };
      story.querySelector('.story-links').replaceChildren(go(item,true), back);
    }
    if (motion() !== 'auto') story.animate([{opacity:.3, translate:'0 6px'}, {opacity:1,translate:'0 0'}], {duration:310});
  };
  $('.self-image').onclick = () => select();
  stars.forEach(({label, glyph, angle}, i) => {
    const button = document.createElement('button');
    const theta = angle * Math.PI / 180;
    button.className = 'orbiter';
    button.style.left = 50 + 43.4 * Math.cos(theta) + '%';
    button.style.top = 50 + 43.4 * Math.sin(theta) + '%';
    button.dataset.star = i;
    button.setAttribute('aria-pressed','false');
    button.innerHTML = icon(glyph) + '<span>' + label + '</span>';
    button.onclick = () => select(button.matches('[aria-pressed=true]') ? null : button);
    dial.append(button);
  });

  const album = $('.moments'), artwork = $('.studio'), caption = $('.instant figcaption');
  const flip = index => {
    const item = moments[index];
    Array.from(album.children).forEach((button,i) => button.setAttribute('aria-pressed', i === index));
    artwork.style.backgroundPosition = item.pos;
    artwork.classList.toggle('rainfall', index === 0);
    artwork.setAttribute('aria-label',item.image);
    caption.textContent = item.note;
    caption.append(go(item));
    if (motion() !== 'auto') artwork.animate([{opacity:.45}, {opacity:1}], {duration:350});
  };
  moments.forEach(({name},i) => {
    const button = document.createElement('button');
    button.textContent = name;
    button.onclick = () => flip(i);
    album.append(button);
  });
  flip(0);
  $('.footprints').onclick = () => {
    $('#sketchbook').scrollIntoView({behavior:motion(),block:'start'});
    album.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  };
})();
