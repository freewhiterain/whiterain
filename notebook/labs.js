(() => {
  const lines = ['INFO harbor', 'TIMEOUT boat', 'INFO light', 'TIMEOUT tide', 'INFO dawn'];

  function mountYield(host) {
    host.setAttribute('aria-label', '逐行读取日志的生成器演示');
    host.innerHTML = `
      <div class="lab-tools">
        <button class="lab-next" type="button">next()</button>
        <button class="lab-reset" type="button">重置</button>
        <span class="lab-counter"></span>
      </div>
      <div class="lab-lines" role="list">
        ${lines.map((text, index) => `<div role="listitem" class="lab-row">
          <span aria-hidden="true">${index + 1}</span>${text}<span class="lab-state"></span>
        </div>`).join('')}
      </div>
      <div class="lab-result" role="status"></div>`;
    const rows = host.querySelectorAll('.lab-row');
    const next = host.querySelector('.lab-next');
    const reset = host.querySelector('.lab-reset');
    const counter = host.querySelector('.lab-counter');
    const result = host.querySelector('.lab-result');

    let cursor;
    let stream;
    function* timeouts() {
      while (cursor < lines.length) {
        const value = lines[cursor++];
        if (value.startsWith('TIMEOUT')) yield value;
      }
    }
    function render(step) {
      rows.forEach((row, i) => {
        const current = i === cursor - 1 && !step?.done;
        const read = i < cursor;
        row.classList.toggle('lab-read', read);
        row.classList.toggle('lab-current', current);
        row.querySelector('.lab-state').textContent = !read ? '' :
          current ? '暂停' : lines[i].startsWith('TIMEOUT') ? '已返回' : '跳过';
      });
      next.disabled = Boolean(step?.done);
      reset.disabled = cursor === 0;
      counter.textContent = `已读 ${cursor} / ${lines.length} 行`;
      result.textContent = !step ? '点击 next()，读到第一条超时记录。' :
        step.done ? '读到末尾，抛出 StopIteration。' :
        `停在第 ${cursor} 行，返回 ${step.value}。`;
    }
    function restart() {
      cursor = 0;
      stream = timeouts();
      render();
    }
    next.onclick = () => render(stream.next());
    reset.onclick = restart;
    restart();
  }

  // Positions are anchors on the illustration. Each leg has its own
  // direction arrow and illustrative duration, independent of SVG length.
  const stops = {
    home: [45, 67, '民宿'],
    pier: [169, 122, '码头'],
    light: [341, 64, '灯塔'],
    books: [491, 113, '旧书店'],
  };
  const routes = [
    [
      ['home', 'light', 30, 'Q191 9 341 64', 191, 39, 0],
      ['light', 'pier', 18, 'L169 122', 255, 93, 161],
      ['pier', 'books', 29, 'Q334 147 491 113', 332, 132, -2],
    ],
    [
      ['home', 'pier', 14, 'L169 122', 107, 94.5, 24],
      ['pier', 'light', 18, 'L341 64', 255, 93, -19],
      ['light', 'books', 13, 'L491 113', 416, 88.5, 18],
    ],
  ];
  const map = `
    <svg class="lab-map" viewBox="0 0 540 189" aria-hidden="true">
      <path class="lab-hills" d="M0 76V0h540v50Q475 5 415 35T260 18Q191-3 121 38T0 76Z"/>
      <g class="lab-trees" fill="none" stroke-width="2.5">
        <path d="m68 24 8-12 8 12m-2 4 13-19 12 19m-84 73 6-10 6 10m-4 3 10-15 10 15m339-67 9-14 9 14m-2 4 13-21 13 21m-4-4 8-12 8 12"/>
        <path d="m287 116 6-9 6 9m-3 1 9-14 9 14M500 27l5-8 5 8"/>
      </g>
      <path class="lab-bay" d="M-5 137q50-26 97-6t88 12q64-14 126-1t106 0q40-14 67-8t65-16v74H-5Z"/>
      <g stroke="#fff" opacity=".7" stroke-width="2">
        <path d="M16 153h17m4 0h4m-14 12h27m40 6h14m76-10h24m-7 6h16m35-16h10m29 16h23m7 0h9m-21 9h22m44-15h17m76 7h23m-19 9h34m8-25h18"/>
      </g>
      <g class="lab-buildings" stroke-width="1.8">
        <g transform="translate(45 67)">
          <path fill="#fff5dc" d="M-15-34h30v24h-30Z"/>
          <path fill="#db7860" d="m-21-31 19-18 24 18Z"/>
          <path fill="#6498b3" d="M-10-24h6v6h-6Zm12 14v-11h7v11Z"/>
        </g>
        <g transform="translate(169 122)">
          <path fill="#fffdf1" d="M-15-23H14l-5 9h-18ZM0-24v-25l-12 22H0Z"/>
          <path fill="#de7659" d="m0-49 11 4L0-41Z"/>
          <path d="M-22-12q5 4 10 0t10 0 10 0 10 0" fill="none"/>
        </g>
        <g transform="translate(341 64)">
          <path fill="#fff9df" d="M-10-8l4-30H6l4 30Zm3-32v-9H7v9Z"/>
          <path fill="#d5664f" d="m-9-15 1-7H8l1 7Zm2-14 1-6H6l1 6Zm-4-20L0-56l11 7Z"/>
          <path d="M-12-39h24M-16-9h32"/>
        </g>
        <g transform="translate(491 113)">
          <path fill="#fff4d7" d="M-18-42h36v31h-36Z"/>
          <path fill="#7daaa1" d="M-16-42h32l6 10h-44ZM-12-11v-15h8v15Zm14-14h10v8H2Z"/>
          <path d="M-10-42v9M0-42v9m10-9v9"/>
        </g>
        <g transform="translate(425 173) scale(.62)">
          <path fill="#fffdf2" d="M-21 0h39L8 8h-19ZM0-1v-37L-16-5H0Z"/>
        </g>
      </g>
      <g class="lab-trail"></g>
    </svg>`;

  function mountRoute(host) {
    host.setAttribute('aria-label', '比较两种游览顺序的交通耗时');
    host.innerHTML = `
      <div class="lab-tools">
        <button type="button">原顺序</button>
        <button type="button">顺路走</button>
        <span class="lab-total"></span>
      </div>
      ${map}
      <div class="lab-legends"></div>
      <div class="lab-summary" role="status"></div>
      <div class="lab-note">示意路线，耗时为假设值，仅计交通时间。</div>`;

    const sum = route => route.reduce((total, leg) => total + leg[2], 0);
    const buttons = host.querySelectorAll('button');
    function draw(index) {
      const route = routes[index];
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', i === index));
      host.querySelector('.lab-trail').innerHTML = route.map(([from, , , curve, x, y, angle]) => `
        <path d="M${stops[from][0]} ${stops[from][1]}${curve}" stroke-dasharray="5 6"/>
        <path d="m-5-5 7 5-7 5" transform="translate(${x} ${y})rotate(${angle})"/>
      `).join('') + Object.values(stops).map(([x,y]) => `<circle cx="${x}" cy="${y}" r="4.5"/>`).join('');
      const names = [stops[route[0][0]][2], ...route.map(leg => stops[leg[1]][2])];
      host.querySelector('.lab-legends').innerHTML = `<span>${names[0]}</span>` + route.map(([,to,mins]) =>
        `<span class="lab-leg">${mins} 分</span><span>${stops[to][2]}</span>`).join('');
      const saved = sum(routes[0]) - sum(route);
      host.querySelector('.lab-total').textContent = `${sum(route)} 分钟`;
      host.querySelector('.lab-summary').textContent = `${names.join('，')}，共 ${sum(route)} 分钟` +
        (index ? `，比原顺序少 ${saved} 分钟。` : '。');
    }
    buttons.forEach((button, i) => button.onclick = () => draw(i));
    draw(0);
  }

  function mountEvict(host) {
    host.setAttribute('aria-label', '模拟缓存满时写入新键');
    const policies = ['allkeys-lru', 'volatile-lru', 'noeviction'];
    const keys = [['地图', '永不过期', '9 分钟前'], ['草稿', '剩 10 分钟', '5 分钟前'], ['天气', '剩 2 分钟', '刚刚']];
    host.innerHTML = `
      <div class="lab-tools"><select aria-label="淘汰策略">${policies.map(p => `<option>${p}</option>`).join('')}</select>
        <span class="lab-counter">容量已满</span></div>
      <div class="lab-cache"></div>
      <div class="lab-tools"><button class="lab-next">写入「车票」</button><button>重置</button></div>
      <div class="lab-result" role="status"></div>
      <div class="lab-note">演示假设每个键大小相同，按上次访问时间精确排序。Redis 实际使用近似 LRU。</div>`;
    const policy = host.querySelector('select');
    const [write, reset] = host.querySelectorAll('button');
    function render(added) {
      const victim = added && policy.selectedIndex < 2 ? policy.selectedIndex : -1;
      host.querySelector('.lab-cache').innerHTML = keys.map((key,i) => {
        const [name, ttl, last] = i === victim ? ['车票', '剩 15 分钟', '刚刚'] : key;
        return `<div class="${i === victim ? 'lab-new' : ''}"><strong>${name}</strong>${ttl}<small>${last}</small></div>`;
      }).join('');
      write.disabled = added;
      reset.disabled = !added;
      host.querySelector('.lab-result').textContent = !added ? '下方时间是上次访问记录。试着再写入一个键。' :
        ['「地图」最久没被访问，即使没有过期时间也可能被淘汰。',
         '「地图」没有设置过期时间，跳过它。余下两项中，「草稿」更久没被访问，先被淘汰。',
         '可用空间不足，服务器拒绝了这次写入。三个键都还在。'][policy.selectedIndex];
    }
    write.onclick = () => render(true);
    reset.onclick = policy.onchange = () => render(false);
    render(false);
  }

  function mountLookup(host) {
    host.setAttribute('aria-label', '比较覆盖索引与回表路径');
    host.innerHTML = `
      <div class="lab-tools"><button>只读标题</button><button>再取正文</button></div>
      <div class="lab-lookup">
        <span>二级索引<small>ix_list</small></span><i></i>
        <span>叶子记录<small>id = 42</small></span><i></i>
        <span>聚簇索引<small>PRIMARY</small></span>
      </div>
      <div class="lab-result" role="status"></div>
      <div class="lab-note">假设查询走 ix_list，这里只画出其中一条记录的查找路径。</div>`;
    const buttons = host.querySelectorAll('button');
    function draw(index) {
      buttons.forEach((b,i) => b.setAttribute('aria-pressed', index === i));
      host.querySelector('.lab-lookup').classList.toggle('lab-extra', index === 1);
      host.querySelector('.lab-result').textContent = index === 1 ?
        '缺少 body。拿叶子里的主键 42 到聚簇索引取回正文。' :
        'id、title 和 published_at 都在二级索引里，已经凑齐所需字段。';
    }
    buttons.forEach((button,i) => button.onclick = () => draw(i));
    draw(0);
  }

  window.mountLab = (host, type) => {
    const render = { yield:mountYield, route:mountRoute, lookup:mountLookup, evict:mountEvict }[type];
    if (!render) return;
    const lab = document.createElement('div');
    lab.className = 'lab';
    lab.setAttribute('role', 'group');
    render(lab);
    host.replaceChildren(lab);
  };
})();
