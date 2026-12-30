// Enhance the article rendered by site.js. Nothing is sent to a server.
(() => {
  const book = document.getElementById('page');
  const get = (key, fallback) => {
    try {
      const value = JSON.parse(localStorage.getItem('sea-'+key));
      if (value && typeof value === 'object' && Array.isArray(value) === Array.isArray(fallback)) return value;
    } catch {}
    return fallback;
  };
  const set = (key, value) => {
    try { localStorage.setItem('sea-'+key, typeof value === 'string' ? value : JSON.stringify(value)); } catch {}
  };
  const bookmark = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4 q0-1 1-1h10q1 0 1 1v17l-6-4-6 4Z"/></svg>';
  const download = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>';
  function saveMarkdown(post) {
    const body = post.body.map(piece => {
      if (typeof piece === 'string') return piece;
      if (piece.heading) return '## ' + piece.heading;
      if (piece.lab) return '[在原文中操作演示](' + location.href + ')';
      return '```' + (piece.filename ? piece.lang.toLowerCase() : '') + '\n' + piece.code + '\n```';
    });
    const refs = post.links.map(([name,url]) => '- [' + name + '](' + url + ')').join('\n');
    const text = ['# ' + post.title, ...body, '## 延伸阅读', refs].join('\n\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([text],{ type:'text/markdown;charset=utf-8' }));
    link.download = post.slug + '.md';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1500);
  }

  function constellation(post) {
    const sibling = posts.find(p => p !== post && p.topic === post.topic);
    if (!sibling) return '';
    return `<aside class="reading-stars" aria-label="关联手记">
      <h2>知识星图</h2>
      <div class="reading-chart">
        <svg viewBox="0 0 220 178" aria-hidden="true">
          <g class="reading-orbits">
            <path d="M5 101 55 113 100 55 53 44 14 67M100 55 148 22 204 42 180 85 165 139 115 159"/>
            <ellipse cx="110" cy="90" rx="105" ry="43" transform="rotate(-27 110 90)"/>
          </g>
          <g class="reading-specks"><circle cx="53" cy="44" r="2"/><circle cx="148" cy="22" r="2.2"/><circle cx="180" cy="85" r="2"/><circle cx="115" cy="159" r="1.8"/><circle cx="204" cy="42" r="1.5"/><circle cx="5" cy="101" r="1.5"/></g>
          <path class="reading-branch" d="M55 113 100 55 165 139"/>
          <path class="reading-ray" pathLength="100" d="M55 113 100 55 165 139"/>
        </svg>
        <a href="notes.html#topic/${encodeURIComponent(post.topic)}" title="浏览${post.topic}手记">${post.topic}</a>
        <button type="button" aria-current="page" title="回到本文开头">${post.subject}</button>
        <a href="#read/${sibling.slug}" title="${sibling.title}">${sibling.subject}</a>
      </div>
      <a class="reading-neighbor" href="#read/${sibling.slug}">${sibling.title}${icon('arrow')}</a>
    </aside>`;
  }

  let stop = () => {};
  function mount() {
    stop();
    const post = posts.find(p => location.hash === '#read/' + p.slug);
    const article = book.querySelector('article.article');
    if (!article || !post) return;
    const {slug} = post;
    const outline = [...article.querySelectorAll('.prose > h2,.refs > h2')];
    const saved = new Set(get('saved', []));
    const previous = Number(get('progress', {})[slug] || 0);
    set('last', slug);
    book.classList.add('reading-layout');
    article.querySelector('h1').insertAdjacentHTML('afterend', picture(post.cover));
    article.insertAdjacentHTML('beforebegin', `
      <div class="reading-meter" aria-hidden="true"></div>
      <aside class="reading-rail" aria-label="阅读工具">
        <button type="button" class="reading-toc" aria-controls="reading-index" aria-expanded="false">${icon('list-view')} 目录 <span>0%</span></button>
        <div id="reading-index">
          ${outline.map(h => '<button type="button">'+h.textContent+'</button>').join('')}
        </div>
        <div class="reading-tools">
          <button type="button" class="reading-save"></button>
          <button type="button" class="reading-export" title="下载 Markdown">${download}<span>导出</span></button>
          <button type="button" class="reading-focus" aria-label="专注阅读" title="专注阅读">${icon('expand')}<span>专注</span></button>
        </div>
      </aside>`);
    article.insertAdjacentHTML('afterend',constellation(post));
    const current = book.querySelector('.reading-chart button');
    if (current) current.onclick = () => window.scrollTo({ top:0, behavior:motion() });
    const toc = book.querySelector('.reading-toc');
    const tocItems = book.querySelectorAll('#reading-index button');
    const meter = book.querySelector('.reading-meter');
    const progress = toc.querySelector('span');
    const save = book.querySelector('.reading-save');
    const toggle = open => toc.setAttribute('aria-expanded',open);
    const wide = matchMedia('(min-width: 980px)');
    const sync = () => toggle(wide.matches);
    sync();
    wide.addEventListener('change', sync);
    toc.onclick = () => toggle(toc.getAttribute('aria-expanded') === 'false');
    tocItems.forEach((item,i) => {
      item.onclick = () => {
        if (!wide.matches) toggle(false);
        outline[i].setAttribute('tabindex','-1');
        outline[i].focus({preventScroll:true});
        outline[i].scrollIntoView({behavior:motion(),block:'start'});
      };
    });
    const mark = () => {
      save.setAttribute('aria-pressed',saved.has(slug));
      save.innerHTML = bookmark + (saved.has(slug) ? '已收藏' : '收藏');
    };
    mark();
    save.onclick = () => {
      if (saved.has(slug)) saved.delete(slug);
      else saved.add(slug);
      set('saved', [...saved]);
      mark();
    };
    book.querySelector('.reading-export').onclick = () => saveMarkdown(post);
    const focus = book.querySelector('.reading-focus');
    function setFocus(on) {
      book.classList.toggle('reading-quiet',on);
      focus.innerHTML = on ? icon('close-icon') + '<span>退出</span>' : icon('expand') + '<span>专注</span>';
      focus.title = on ? '退出专注阅读 (Esc)' : '专注阅读';
      focus.setAttribute('aria-label',focus.title);
    }
    focus.onclick = () => setFocus(!book.classList.contains('reading-quiet'));
    const escapeFocus = event => {
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) setFocus(false);
    };
    addEventListener('keydown',escapeFocus);

    const refs = article.querySelector('.refs');
    const finish = () => Math.max(1,refs.getBoundingClientRect().top + scrollY - innerHeight * .72);
    if (previous >= 5 && previous < 100) {
      const resume = document.createElement('button');
      resume.className = 'reading-resume';
      resume.innerHTML = icon('arrow') + '继续阅读 ' + previous + '%';
      article.querySelector('h1').before(resume);
      resume.onclick = () => {
        resume.remove();
        window.scrollTo({top:finish()*previous/100,behavior:motion()});
      };
    }

    let frame = 0, last = -1, high = previous;
    function update() {
      frame = 0;
      const position = Math.max(0, Math.min(100, Math.floor(scrollY / finish() * 100)));
      if (last !== position) {
        last = position;
        meter.style.transform = 'scaleX(' + position/100 + ')';
        progress.textContent = position + '%';
        if (position > high) {
          high = position;
          set('progress',{...get('progress',{}),[slug]:high});
          if (high === 100) set('read', [...new Set([...get('read',[]),slug])]);
        }
      }
      const active = position === 100 ? outline.length-1 :
        outline.findLastIndex(h => h.getBoundingClientRect().top < Math.max(160, innerHeight*.36));
      tocItems.forEach((b,i) => {
        if (i === active) b.setAttribute('aria-current','location');
        else b.removeAttribute('aria-current');
      });
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    schedule();
    addEventListener('scroll',schedule,{passive:true});
    addEventListener('resize',schedule);
    const resize = new ResizeObserver(schedule);
    resize.observe(article);
    stop = () => {
      stop = () => {};
      resize.disconnect();
      removeEventListener('scroll',schedule);
      removeEventListener('resize',schedule);
      wide.removeEventListener('change',sync);
      cancelAnimationFrame(frame);
      removeEventListener('keydown',escapeFocus);
      book.classList.remove('reading-layout','reading-quiet');
    };
  }
  addEventListener('hashchange',mount);
  mount();
})();
