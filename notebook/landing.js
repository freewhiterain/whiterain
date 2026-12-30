// All pages use ordinary links, including the mobile menu.
(() => {
  const bar=$('.topline'), menu=$('#menu');
  const mobile=matchMedia('(max-width:680px)');
  const setMenu = open => {
    bar.classList.toggle('expanded',open);
    menu.setAttribute('aria-expanded',open);
    menu.setAttribute('aria-label',open?'收起导航':'打开导航');
    menu.innerHTML=icon(open?'close-icon':'bars');
  };
  menu.onclick=event => {
    const open=!bar.classList.contains('expanded');
    setMenu(open);
    if (open && event.detail===0) $('#navigation a').focus();
  };
  mobile.addEventListener('change',() => setMenu(false));
  document.addEventListener('pointerdown',e => {
    if (bar.classList.contains('expanded') && !bar.contains(e.target)) setMenu(false);
  });
  document.addEventListener('keydown',e => {
    if (e.key==='Escape' && bar.classList.contains('expanded')) {
      setMenu(false);
      menu.focus({preventScroll:true});
    }
  });
  document.addEventListener('focusin',e => {
    if (bar.classList.contains('expanded') && !bar.contains(e.target)) setMenu(false);
  });
  bar.addEventListener('click',e => {
    // The toggle replaces its SVG, so use the original path for icon clicks.
    if (!e.composedPath().includes(menu) && bar.classList.contains('expanded')) setMenu(false);
    const link = e.target.closest('a');
    if (link?.href===location.href && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      window.scrollTo({top:0,behavior:motion()});
    }
  });
  // The other documents start on their own background, away from the harbor.
  if (document.body.dataset.page!=='home') {
    bar.classList.add('over');
    return;
  }
  // Demo count only. A browser can add one star and take it back.
  const star=$('#starlight'), count=star.querySelector('.star-count');
  const baseCount=Number(count.textContent);
  function showStar(lit) {
    star.setAttribute('aria-pressed',String(lit));
    star.title=lit ? '收回星光' : '点亮星光';
    count.textContent=baseCount+Number(lit);
  }
  try { showStar(localStorage.getItem('sea-starlight')==='on'); } catch {}
  star.onclick=()=>{
    const lit=star.getAttribute('aria-pressed')!=='true';
    showStar(lit);
    try { localStorage.setItem('sea-starlight',lit?'on':'off'); } catch {}
    if (lit && motion()==='smooth') {
      star.querySelector('.spark').animate([
        {transform:'scale(1)'}, {transform:'scale(1.65) rotate(45deg)'}, {transform:'rotate(90deg)'}
      ],{duration:490,easing:'ease-out'});
    }
  };
  // Keep the full line in the layout and accessible to screen readers.
  const tagline=$('#tagline');
  if (tagline) {
    // Use the keystrokes of a Chinese keyboard, including v for ü.
    const pinyin={
      把:'ba', 旅:'lv', 途:'tu', 写:'xie', 成:'cheng', 代:'dai', 码:'ma',
      日:'ri', 落:'luo', 留:'liu', 在:'zai', 这:'zhe', 里:'li'
    };
    const letters=Array.from(tagline.textContent);
    const typed=document.createElement('span');
    const committed=document.createTextNode('');
    const composing=document.createElement('span');
    typed.className='typed';
    typed.setAttribute('aria-hidden','true');
    composing.className='pinyin';
    typed.append(committed,composing);

    // Each frame holds a committed prefix, the current syllable and a duration.
    const frames=[['','',380]];
    let line='';
    for (const letter of letters) {
      const keys=pinyin[letter] || '';
      for (let i=1; i<=keys.length; i++) {
        frames.push([line,keys.slice(0,i),i===keys.length ? 90 : 38]);
      }
      line+=letter;
      frames.push([line,'',letter==='，' ? 195 : 40]);
    }
    frames.at(-1)[2]=3000;
    for (let i=letters.length-1; i>0; i--) {
      frames.push([letters.slice(0,i).join(''),'',68]);
    }
    let timer, visible=false;
    function play(index) {
      const [text,keys,delay]=frames[index];
      committed.data=text;
      composing.textContent=keys;
      timer=setTimeout(()=>play((index+1)%frames.length),delay);
    }
    function syncTyping() {
      tagline.classList.add('ready');
      const run=visible && !document.hidden && !tagline.closest('[inert]') && motion()==='smooth';
      if (run===typed.isConnected) return;
      tagline.classList.toggle('typing',run);
      if (run) {
        tagline.append(typed);
        play(0);
      } else {
        clearTimeout(timer);
        typed.remove();
      }
    }
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      syncTyping();
    }).observe(tagline);
    new MutationObserver(syncTyping).observe(root,{attributes:true,attributeFilter:['class']});
    new MutationObserver(syncTyping).observe(tagline.parentElement,{attributes:true,attributeFilter:['inert']});
    document.addEventListener('visibilitychange',syncTyping);
  }
})();
