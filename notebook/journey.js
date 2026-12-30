(() => {
  const planning = document.getElementById('planning');
  // Only a local preview can point at the developer's WayPoint instance.
  const startTrip = document.getElementById('start-trip');
  if (location.protocol === 'file:' || ['127.0.0.1','localhost','[::1]'].includes(location.hostname)) {
    startTrip.href = 'http://127.0.0.1:18000/';
    startTrip.target = '_blank';
    startTrip.rel = 'noopener';
    startTrip.title = '在新标签页打开本机 WayPoint';
    startTrip.hidden = false;
  }

  const cities = [
    {
      city:'厦门', english:'Xiamen', coords:'24° 27′ N   118° 04′ E', accent:'#20627d',
      tagline:'坐船去听琴声，沿着海岸等天黑。',
      stops:[
        ['08:30','鼓浪屿','坐早班船，去红瓦巷里散步'],
        ['13:00','沙坡尾','在旧渔港边吃一碗沙茶面'],
        ['17:30','环岛路','沿海骑行，等街灯一盏盏亮起']
      ],
      wishes:[
        '渡轮在海上划出一道白线，\n我站在甲板上，\n替你吹了一会儿风。',
        '巷子尽头飘来一首钢琴曲。\n我多走了一圈，\n刚好听完。',
        '今天的海有点蓝，\n像你从前写信时，\n用的那瓶墨水。'
      ]
    },
    {
      city:'大理', english:'Dali', coords:'25° 36′ N   100° 16′ E', accent:'#426751',
      tagline:'顺着稻田的小路，去看苍山上的云。',
      stops:[
        ['08:00','龙龛码头','看晨光把洱海一点点照亮'],
        ['12:30','喜洲古镇','尝一块刚出炉的喜洲粑粑'],
        ['16:30','海舌公园','沿湖散步，看云影漫过苍山']
      ],
      wishes:[
        '风一吹，稻田就有了浪。\n我把车停在树下，\n等一朵云翻过苍山。',
        '日子慢下来的时候，\n才听见自行车铃声，\n在田野里绕了好远。',
        '洱海装得下整座苍山，\n这张小小的纸，\n只装得下一阵风。'
      ]
    },
    {
      city:'京都', english:'Kyoto', coords:'35° 01′ N   135° 46′ E', accent:'#8e463d',
      tagline:'沿石阶慢慢走，看晚霞落在屋檐上。',
      stops:[
        ['08:00','清水寺','趁清晨，听木廊下的脚步声'],
        ['13:30','二年坂','找间临街的茶屋吃抹茶点心'],
        ['17:00','八坂塔','走上石板坡，等塔影落进晚霞']
      ],
      wishes:[
        '黄昏走得很慢，\n走完一条石板路，\n灯笼才亮了三盏。',
        '雨停以后，\n每一块湿漉漉的石板，\n都藏了一小片晚霞。',
        '一片花瓣落进了书里。\n等你翻到这一页，\n京都又是春天。'
      ]
    }
  ];
  const daylight = [
    '<path d="M2 17h20M5 21h14M6 17a6 6 0 0 1 12 0M12 8V2m-3 3 3-3 3 3M2 10l2 2m18-2-2 2"/>',
    '<use href="#sun"/>',
    '<path d="M2 17h20M5 21h14M6 17a6 6 0 0 1 12 0M12 2v6M9 5l3 3 3-3M2 10l2 2m18-2-2 2"/>'
  ];
  const gallery = $('.panoramas');
  const stops = $('.day-stops');
  const canvas = $('.travel-print canvas');
  const loading = $('.travel-print p');
  const greeting = $('#greeting');
  const save = $('#save-letter');
  const status = $('#letter-status');
  const drafts = cities.map(({wishes}) => ({lines:wishes[0], preset:0}));
  let current = 0;
  let exporting = false;
  let deskReady = false;

  // Only the image for the current city may paint the print, even on a slow connection.
  function preview() {
    if (!deskReady) return;
    const {lines} = drafts[current];
    const image = posters[current].querySelector('img');
    const overflow = travelCardRows(lines).length > 3;
    const failed = image.complete && !image.naturalWidth;
    const ready = image.complete && !failed;
    loading.hidden = ready;
    if (!ready) loading.textContent = failed ? '插画加载失败，请刷新页面重试。' : '正在准备明信片…';
    canvas.hidden = !ready;
    save.disabled = !ready || exporting || overflow;
    greeting.setAttribute('aria-invalid', String(overflow));
    status.textContent = overflow ? '寄语最多写 3 行，每行 12 个字，含标点。' : '';
    if (!ready) return;
    const city = cities[current];
    drawTravelCard(canvas, {...city, image, lines, date:new Date()});
    canvas.setAttribute('aria-label', city.city + '明信片，' + lines);
  }

  const posters = cities.map(({city,english,tagline}, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'panorama';
    button.innerHTML = `
      <img src="notebook/${english.toLowerCase()}.webp" alt="" width="1536" height="1024" decoding="async" fetchpriority="low">
      <span class="place"><strong>${city}</strong><i lang="en">${english}</i></span>
      <span class="city-line">${tagline}</span>
      <span class="to-letter"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></svg>写张明信片</span>`;
    const image = button.querySelector('img');
    image.onload = image.onerror = () => { if (i === current) preview(); };
    button.onclick = () => {
      if (i === current) goTo($('#postcard'));
      else choose(i);
    };
    gallery.append(button);
    return button;
  });

  function choose(index) {
    current = (index + cities.length) % cities.length;
    const {city, stops:route} = cities[current];
    posters.forEach((button, i) => {
      const active = i === current;
      button.classList.toggle('selected', active);
      button.setAttribute('aria-label', cities[i].city + (active ? '，写张明信片' : '，查看一日行程'));
    });
    $('#city-index').textContent = String(current + 1).padStart(2,'0');
    stops.setAttribute('aria-label', city + '一日行程示例');
    stops.innerHTML = route.map(([time,place,note],i) => `
      <li>
        <div><svg viewBox="0 0 24 24" aria-hidden="true">${daylight[i]}</svg><time>${time}</time><strong>${place}</strong></div>
        <p>${note}</p>
      </li>`).join('');
    $('#letter-city').textContent = '写在' + city;
    greeting.value = drafts[current].lines;
    preview();
  }
  $('#prev-city').onclick = () => choose(current-1);
  $('#next-city').onclick = $('#next-view').onclick = () => choose(current+1);
  gallery.onkeydown = e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    choose(posters.indexOf(e.target) + (e.key === 'ArrowLeft' ? -1 : 1));
    posters[current].focus({preventScroll:true});
  };

  greeting.oninput = () => {
    const draft = drafts[current];
    draft.lines = draft.custom = greeting.value;
    preview();
  };
  $('#next-line').onclick = () => {
    const draft = drafts[current];
    const presets = [...cities[current].wishes];
    if (draft.custom) presets.push(draft.custom);
    draft.preset = (draft.preset + 1) % presets.length;
    greeting.value = draft.lines = presets[draft.preset];
    preview();
  };
  save.onclick = async () => {
    exporting = save.disabled = true;
    try {
      await saveTravelCard(canvas, cities[current].city);
    } catch {
      status.textContent = location.protocol === 'file:' ? '请通过本地网站打开页面再保存。' : '图片保存失败，请重试。';
    } finally {
      exporting = false;
      save.disabled = canvas.hidden || greeting.getAttribute('aria-invalid') === 'true';
    }
  };

  function goTo(target) {
    const hash = '#' + target.id;
    if (location.hash !== hash) history.pushState(null,'',hash);
    target.scrollIntoView({behavior:motion()});
    target.focus({preventScroll:true});
  }
  $('.watch-demo').addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    goTo(planning);
  });
  // Create the high-resolution print only as the desk approaches the viewport.
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    deskReady = true;
    preview();
  }, {rootMargin:'240px'}).observe($('#postcard'));
  canvas.addEventListener('contextrestored', preview);

  // Keep the equalizer accessible without covering the words on small screens.
  const radio = $('#radio');
  const narrow = matchMedia('(max-width:740px)');
  const readingAreas = [stops, $('.letter')];
  function dockRadio() {
    if (!narrow.matches || !planning.classList.contains('in-view')) {
      radio.classList.remove('at-edge');
      return;
    }
    const player = radio.getBoundingClientRect();
    const overlap = readingAreas.some(area => {
      const {top, bottom} = area.getBoundingClientRect();
      return top < player.bottom && bottom > player.top;
    });
    radio.classList.toggle('at-edge', overlap);
  }
  window.addEventListener('scroll', dockRadio, {passive:true});
  window.addEventListener('resize', dockRadio);
  new IntersectionObserver(([entry]) => {
    planning.classList.toggle('in-view',entry.isIntersecting);
    dockRadio();
  },{rootMargin:'0px 0px -1px'}).observe(planning);
  choose(0);
})();
