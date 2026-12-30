// Overview of topics, then one readable constellation of articles at a time.
(() => {
  const atlas = $('.atlas');
  if (!atlas) return;
  const home = section === 'home';
  const titleTag = home ? 'h2' : 'h1';
  const expandIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6m0-6-6.5 6.5M4 14v6h6m-6 0 6.5-6.5"/></svg>';
  atlas.innerHTML = `
    <canvas class="star-dust" aria-hidden="true"></canvas>
    <div class="observatory">
      <div class="atlas-text">
        <${titleTag}>技术手记</${titleTag}>
        <div class="star-summary" aria-live="polite"></div>
      </div>
      <div class="stellar">
        <div class="star-graph" role="group" aria-label="知识星图，悬停星球或名称暂停公转，拖动或用方向键旋转，选行星展开主题，点星星查看手记">
        </div>
        <div class="orbit-pager" hidden>
          <button type="button" aria-label="上一组" title="上一组">${icon('arrow')}</button>
          <span aria-live="polite"></span>
          <button type="button" aria-label="下一组" title="下一组">${icon('arrow')}</button>
        </div>
        <div class="sky-tools" role="group" aria-label="调整星图">
          <button data-view="out" title="缩小星图" aria-label="缩小星图"><svg viewBox="0 0 24 24"><path d="M4 12h16"/></svg></button>
          <button data-view="in" title="放大星图" aria-label="放大星图"><svg viewBox="0 0 24 24"><path d="M4 12h16M12 4v16"/></svg></button>
          <button data-view="expand" title="全屏星图" aria-label="全屏星图">${expandIcon}</button>
          <button data-view="reset" title="重置星图" aria-label="重置星图">${icon('locate')}</button>
        </div>
      </div>
    </div>`;
  const canvas = atlas.querySelector('canvas');
  const context = canvas.getContext('2d');
  const field = atlas.querySelector('.star-graph');
  const description = atlas.querySelector('.star-summary');
  const controls = atlas.querySelector('.sky-tools');
  const expand = controls.querySelector('[data-view="expand"]');
  const clamp = (v,min,max) => Math.min(max,Math.max(min,v));
  const tau = Math.PI*2;
  const orbitSeconds=120;
  const catalog=new Map(groups.slice(1).map(name=>[name,[]]));
  for (const post of posts) catalog.get(post.topic).push(post);
  const preferred=['Python','WayPoint','数据库'];
  const ordered=[...new Set([...preferred.filter(name=>catalog.has(name)),...catalog.keys()])];
  const topics=ordered.map((name,index)=>({name,index,items:catalog.get(name)}));
  const pager=atlas.querySelector('.orbit-pager');
  const stars=[];
  const batchSize=8;
  let topic=null, active=null, batch=0;
  const initialAxes=()=>[[1,0,0],[0,1,0],[0,0,1]];
  let axes=initialAxes(), zoom=1, drag, moved=false, full=false;
  let width=0,height=0,w=0,h=0,ratio=1,raf=0,visible=false;
  let dust, night, clock=0,stamp=0,originX=0,originY=0;
  let orbitAngle=0, lastFrame=0, hovering=false, keyboardFocus=false;

  // The dust and article nodes share the same camera.
  function orbit(roll,tilt) {
    const a=Math.cos(roll),b=Math.sin(roll);
    return {roll,tilt,u:[a,b,0],v:[-b*tilt,a*tilt,Math.sqrt(1-tilt*tilt)]};
  }
  const disc=orbit(-.41,.72);
  // The bright outer band and all orbiting topics use one radius in the
  // disc plane. Its projected ellipse follows the camera when dragged.
  const ringRadius=.42;
  const trioAngles=[3.4,5.36,.66];
  function orbitSlot(i,count) {
    const phase=(count===2?3.38:Math.PI+.15)+i*tau/count-disc.roll;
    if (!topic) return [ringRadius,count===trioAngles.length ? trioAngles[i] : phase];
    return [i%2 ? .312 : .342,Math.atan2(Math.sin(phase)/disc.tilt,Math.cos(phase))];
  }
  function addStar(item,[distance,azimuth],post=null,fixed=false) {
    const el=document.createElement(item?'button':'i');
    const s={distance,azimuth,post,item,el};
    stars.push(s);
    field.append(el);
    if (!item) {
      el.className='orbit-sun';
      el.append(eclipseArt(isNight()));
      el.setAttribute('aria-hidden','true');
      return;
    }
    el.type='button';
    el.className='star-button '+(post?'moonlet':fixed?'sunstar central':'sunstar');
    if (post) {
      el.setAttribute('aria-label',post.subject+'，'+post.title);
      el.innerHTML='<i></i><span>'+esc(post.subject)+'</span>';
      el.classList.toggle('visited',shelf('read').includes(post.slug));
      el.setAttribute('aria-pressed','false');
    } else {
      el.setAttribute('aria-label',fixed?'返回全部主题':item.name+'，'+item.items.length+' 篇手记');
      el.append(planetArt(item.index));
      if (!fixed) el.insertAdjacentHTML('beforeend','<span>'+esc(item.name)+'<small>'+item.items.length+' 篇</small></span>');
    }
    s.label=el.querySelector('span');
    el.onclick=event=>{
      if (moved && event.detail) return;
      if (!post) {
        if (fixed) backToTopics();
        else openMap(item,0,true);
      } else {
        active=active===post?null:post;
        for (const star of stars) if (star.post) star.el.setAttribute('aria-pressed',String(star.post===active));
        summary();
      }
    };
  }

  function summary() {
    atlas.querySelector(titleTag).textContent=active?.subject || topic?.name || '技术手记';
    let href,text,action;
    if (active) {
      href=(home?'notes.html':'')+'#read/'+active.slug;
      text=active.title;
      action=shelf('read').includes(active.slug) ? '再读一次' : '阅读手记';
    } else if (topic) {
      href=(home?'notes.html':'')+'#topic/'+encodeURIComponent(topic.name);
      text='选一颗星，读一篇手记。';
      action='浏览全部 '+topic.items.length+' 篇';
    } else {
      href=home?'notes.html#archive':'#archive';
      text=topics.length+' 个主题 · '+posts.length+' 篇手记';
      action='文章归档';
    }
    atlas.classList.toggle('inside-topic',!!topic);
    atlas.classList.toggle('previewing',!!active);
    description.innerHTML=`<p>${esc(text)}</p><div><a href="${href}">${action} ${icon('arrow')}</a>
      ${topic?'<button type="button" class="atlas-back">返回星系</button>':''}</div>`;
    const back=description.querySelector('button');
    if (back) back.onclick=backToTopics;
    description.querySelector('a').onclick=e=>{
      if (e.metaKey||e.ctrlKey||e.altKey||e.shiftKey) return;
      if (full) toggleFull();
      if (!home && topic && !active) {
        e.preventDefault();
        const name=topic.name;
        document.querySelectorAll('.topics button').forEach(b=>{ if (b.textContent===name) b.click(); });
        $('.section-bar').scrollIntoView({behavior:motion()});
      }
    };
    if (!home && !topic) {
      let last;
      try { last=posts.find(p=>p.slug===localStorage.getItem('sea-last')); } catch {}
      if (last) description.querySelector('div').insertAdjacentHTML('beforeend',`<a class="last-star" title="${esc(last.title)}" href="#read/${last.slug}">上次阅读</a>`);
    }
  }

  function backToTopics() {
    openMap(null,Math.floor(topic.index/batchSize),true);
  }
  // Only create buttons for the current level, even for a large archive.
  function openMap(next,number=0,focus=false) {
    const previous=topic;
    const origin=stars.find(s=>s.item===(next||previous) && !s.post);
    if (next!==topic) { axes=initialAxes();zoom=1; }
    topic=next;
    batch=number;
    active=null;
    const items=topic?topic.items:topics;
    const total=Math.ceil(items.length/batchSize);
    const visibleItems=items.slice(batch*batchSize,(batch+1)*batchSize);
    hovering=keyboardFocus=false;
    field.replaceChildren();
    stars.length=0;
    field.classList.toggle('detail',!!topic);
    field.classList.toggle('crowded',!topic && visibleItems.length>5);
    addStar(topic,[0,0],null,true);
    visibleItems.forEach((item,i)=>{
      const pos=orbitSlot(i,visibleItems.length);
      if (topic) addStar(topic,pos,item);
      else addStar(item,pos);
    });
    pager.hidden=total<2;
    pager.querySelector('span').textContent=(batch+1)+' / '+total;
    pager.firstElementChild.disabled=batch===0;
    pager.lastElementChild.disabled=batch>=total-1;
    summary();
    if (!visible && !full) {
      field.classList.remove('projected');
      return;
    }
    measureStars();render();
    const anchor=stars.find(s=>s.item===(next||previous) && !s.post) || stars[1];
    if (focus) anchor?.el.focus({preventScroll:true});
    if (origin && anchor && previous!==topic && motion()==='smooth') {
      anchor.el.animate([{transform:'translate('+(origin.px-anchor.px)+'px,'+(origin.py-anchor.py)+'px)'},{transform:'none'}],
        {duration:490,easing:'cubic-bezier(.2,.75,.2,1)'});
      for (const s of stars) if (s!==anchor) s.el.animate([{opacity:0,scale:.6},{opacity:1,scale:1}],{duration:390,delay:90,fill:'backwards'});
    }
  }
  pager.onclick=e=>{
    const b=e.target.closest('button');
    if (!b || b.disabled) return;
    openMap(topic,batch+(b===pager.firstElementChild?-1:1));
    if (b.disabled) (b===pager.firstElementChild?pager.lastElementChild:pager.firstElementChild).focus({preventScroll:true});
  };
  // Turn in screen space so the near side follows the pointer, even after
  // a half turn. Apply the same orthographic view to the stars and the dust.
  function turn(dx,dy) {
    const angle=Math.hypot(dx,dy);
    if (!angle) return;
    const u=dx/angle,v=dy/angle,cos=Math.cos(angle),sin=Math.sin(angle);
    for (const axis of axes) {
      const along=axis[0]*u+axis[1]*v;
      const shift=along*(cos-1)+axis[2]*sin;
      axis[0]+=u*shift;
      axis[1]+=v*shift;
      axis[2]=axis[2]*cos-along*sin;
    }
    render();
  }
  function project(x,y,depth) {
    const [a,b,c]=axes;
    return [x*a[0]+y*b[0]+depth*c[0],x*a[1]+y*b[1]+depth*c[1],x*a[2]+y*b[2]+depth*c[2]];
  }
  function createSky() {
    night=isNight();
    const center=field.querySelector('.orbit-sun');
    if (center) {
      const art=eclipseArt(night);
      if (center.firstChild!==art) center.replaceChildren(art);
    }
    dust=makeStardust(w,night,ringRadius);
  }
  function projectedOrbit() {
    const u=project(...disc.u),v=project(...disc.v);
    let spread=1+(zoom-1)*.4;
    if (!topic && stars.length>1) {
      // Fit the entire ellipse, never clamp an individual planet. Reserve
      // room for Saturn's rings at either end, even after a drag or zoom.
      const r=stars[1].radius;
      const rx=w*ringRadius*Math.hypot(u[0],v[0]);
      const ry=h*ringRadius*Math.hypot(u[1],v[1]);
      const roomX=Math.min(originX,width-originX)-2*r;
      const roomY=h/2-1.2*r;
      spread=Math.min(spread,roomX/Math.max(1,rx),roomY/Math.max(1,ry));
    }
    return {u,v,spread};
  }
  function draw() {
    if (!dust || !w) return;
    const {u,v,spread}=projectedOrbit();
    const screenAxis=([x,y])=>[x*w*spread,y*h*spread];
    context.setTransform(ratio,0,0,ratio,0,0);
    context.clearRect(0,0,width,height);
    dust(context,clock,width,height,originX,originY,screenAxis(u),screenAxis(v));
  }

  function measureStars() {
    const count=stars.length-1;
    const size=clamp(Math.min(w*.071,h*.177),38,115);
    const scale=topic ? 1.48 : count>5 ? .74 : count>3 ? .88 : 1;
    field.style.setProperty('--planet-size',Math.round(size*scale)+'px');
    field.style.setProperty('--eclipse-size',Math.round(size*(count>5?1.14:1.46))+'px');
    for (const s of stars) {
      s.radius=s.post ? 6 : s.el.offsetWidth/2;
      if (!s.label) continue;
      s.halfWidth=s.label.offsetWidth/2;
      s.halfHeight=s.label.offsetHeight/2;
    }
  }
  // Only labels move to find space. A little extra clearance keeps the
  // nearest name visible when several discs overlap at the eclipse.
  function labelPosition(s,labels) {
    const hw=s.halfWidth,hh=s.halfHeight;
    const shift=Math.min(hw*.5,s.r+4);
    const reach=hw+s.r;
    const offsets=[[0,0],[-shift,0],[shift,0],[0,hh],[0,2*hh],[-reach,0],[reach,0]];
    for (const side of [s.side,-s.side]) {
      for (const [dx,dy] of offsets) {
        // Use the spare half-line over the lake at the low end of the orbit.
        const y=clamp(s.py+side*(s.r+5+hh+dy),hh,h);
        if ((y-s.py)*side < s.r+hh) continue;
        const x=clamp(s.px+dx,hw,w-hw);
        if (labels.some(box=>Math.abs(x-box.x)<hw+box.hw+3 && Math.abs(y-box.y)<hh+box.hh)) continue;
        const blocked=stars.some(other=>{
          if (other===s) return false;
          const gapX=Math.max(0,Math.abs(x-other.px)-hw);
          const gapY=Math.max(0,Math.abs(y-other.py)-hh);
          return gapX*gapX+gapY*gapY < other.r*other.r;
        });
        if (!blocked) return {x,y,hw,hh,side};
      }
    }
  }
  function layerStars() {
    const nearFirst=stars.slice().sort((a,b)=>b.z-a.z);
    const labels=[];
    for (const [i,s] of nearFirst.entries()) {
      s.el.style.zIndex=nearFirst.length-i;
      if (!s.label) continue;
      const covered=nearFirst.some((other,j)=>j<i && Math.hypot(s.px-other.px,s.py-other.py)<other.r);
      const box=covered ? null : labelPosition(s,labels);
      s.label.classList.toggle('occluded',!box);
      if (!box) continue;
      labels.push(box);
      if (s.lastSide && box.side!==s.lastSide && motion()==='smooth') {
        s.label.animate([{opacity:0},{opacity:1}],{duration:160});
      }
      s.lastSide=box.side;
      s.label.style.transform='translate('+(box.x-s.px)+'px,'+(box.y-s.py)+'px)';
    }
  }
  function renderStars() {
    if (!w || !h) return;
    // Move within the dust plane without changing the user's viewing angle.
    const {u,v,spread}=projectedOrbit();
    for (const s of stars) {
      const angle=s.azimuth+(topic ? 0 : orbitAngle);
      const a=s.distance*Math.cos(angle),b=s.distance*Math.sin(angle);
      const x=a*u[0]+b*v[0],y=a*u[1]+b*v[1],depth=a*u[2]+b*v[2];
      s.px=w*(.5+spread*x);
      s.py=h*(.5+spread*y);
      s.z=depth;
      s.side=y < -.6*Math.abs(x) ? -1 : 1;
      const weight=!topic && s.item && s.item.index===1 ? .86 : 1;
      const apparent=weight*(1+depth*.29)*(1+(zoom-1)*.18);
      s.r=s.radius*apparent;
      s.el.style.setProperty('--apparent',apparent.toFixed(3));
      s.el.style.translate='calc('+s.px+'px - 50%) calc('+s.py+'px - 50%)';
    }
    layerStars();
  }
  function render() {
    renderStars();
    draw();
    controls.children[0].disabled=zoom<=.78;
    controls.children[1].disabled=zoom>=1.65;
  }
  function step(now) {
    // Consume paused frames too, so resuming never catches up on elapsed time.
    const dt=lastFrame ? Math.min(.1,(now-lastFrame)/1000) : 0;
    lastFrame=now;
    clock+=dt;
    if (!topic && !hovering && !drag && !keyboardFocus) {
      orbitAngle=(orbitAngle+tau*dt/orbitSeconds)%tau;
      renderStars();
    }
    if (now-stamp>=55) {
      stamp=now;
      draw();
    }
    raf=requestAnimationFrame(step);
  }
  function sync() {
    cancelAnimationFrame(raf);
    lastFrame=0;
    if (visible && w && night!==isNight()) {
      createSky();
      draw();
    }
    const play=visible && !document.hidden && !dialog.open && motion()!=='auto';
    if (play) raf=requestAnimationFrame(step);
    else draw();
  }
  function measure() {
    if (!visible && !full) return;
    const newW=field.clientWidth, newH=field.clientHeight;
    if (!newW || !newH) return;
    const rect=field.getBoundingClientRect(), base=atlas.getBoundingClientRect();
    originX=rect.x-base.x-atlas.clientLeft+newW/2;
    originY=rect.y-base.y-atlas.clientTop+newH/2;
    if (w===newW && h===newH && width===atlas.clientWidth && height===atlas.clientHeight && night===isNight()) {
      if (!field.classList.contains('projected')) {
        measureStars();
        render();
        field.classList.add('projected');
      } else draw();
      return;
    }
    const updateDust=w!==newW || night!==isNight();
    w=newW; h=newH;
    measureStars();
    width=atlas.clientWidth;height=atlas.clientHeight;
    ratio=Math.min(devicePixelRatio,1.75,Math.sqrt(2200000/(width*height)));
    canvas.width=width*ratio;canvas.height=height*ratio;
    if (updateDust) createSky();
    render();
    field.classList.add('projected');
  }
  function reset() {
    axes=initialAxes();zoom=1;orbitAngle=0;openMap(null);
  }
  function toggleFull() {
    full=!full;
    atlas.classList.toggle('chart-open',full);
    document.body.classList.toggle('looking-up',full);
    expand.innerHTML=full?icon('close-icon'):expandIcon;
    expand.title=full?'退出全屏星图':'全屏星图';
    expand.setAttribute('aria-label',expand.title);
    expand.focus({preventScroll:true});
    measure();
  }
  controls.onclick=e=>{
    const button=e.target.closest('button');
    if (!button) return;
    switch(button.dataset.view) {
      case 'reset':reset();break;
      case 'expand':toggleFull();break;
      case 'in':case 'out':
        zoom=clamp(zoom+(button.dataset.view==='in' ? .16 : -.16),.78,1.65);
        render();
    }
  };
  // Listen on the field so replacing a topic's buttons needs no rebinding.
  // Empty sky remains live, including when the page scrolls under the pointer.
  field.onpointerover=e=>{
    keyboardFocus=false;
    hovering=e.pointerType!=='touch' && !!e.target.closest('.sunstar,.orbit-sun');
  };
  field.onpointerleave=()=>{ hovering=false; };
  field.onfocusin=e=>{ keyboardFocus=e.target.matches(':focus-visible'); };
  field.onfocusout=()=>{ keyboardFocus=false; };
  field.onpointerdown=e=>{
    if (drag || e.button!==0 || !e.isPrimary) return;
    const button=e.target.closest('button');
    (button || field).setPointerCapture(e.pointerId);
    // When grabbing a far-side star directly, follow that star instead.
    const hit=stars.find(s=>s.el===button);
    const sign=hit && hit.z<0 ? -1 : 1;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,button,sign};
    moved=false;
  };
  field.onpointermove=e=>{
    if (drag?.id!==e.pointerId) return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if (!moved) {
      if (Math.hypot(dx,dy)<5) return;
      moved=true;
      field.classList.add('turning');

    }
    drag.x=e.clientX;drag.y=e.clientY;
    turn(drag.sign*dx*Math.PI/w,drag.sign*dy*Math.PI/h);
  };
  field.onpointerup=field.onlostpointercapture=field.onpointercancel=e=>{
    if (drag?.id!==e.pointerId) return;
    if (e.type==='pointerup' && !moved && !drag.button) reset();
    field.classList.remove('turning');
    drag=null;
  };
  field.onkeydown=e=>{
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const direction={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if (!direction) return;
    e.preventDefault();
    keyboardFocus=true;
    turn(direction[0]*.16,direction[1]*.16);
  };
  document.addEventListener('keydown',e=>{
    if (!full || dialog.open) return;
    if (e.key==='Escape') toggleFull();
    if (e.key==='Tab') {
      const list=[...atlas.querySelectorAll('a,button:enabled')].filter(el=>el.getClientRects().length);
      if (document.activeElement===(e.shiftKey?list[0]:list.at(-1))) {
        e.preventDefault(); (e.shiftKey?list.at(-1):list[0]).focus();
      }
    }
  });
  document.fonts.ready.then(()=>{ if (visible) { measureStars();render(); } });
  const observe = new ResizeObserver(measure);
  observe.observe(description);
  observe.observe(atlas);observe.observe(field);
  new IntersectionObserver(([e])=>{ visible=e.isIntersecting;if (visible) measure();sync(); }).observe(atlas);
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']});
  new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',sync);
  function routeAtlas() {
    if (full) toggleFull();
    if (!atlas.hidden) openMap(topics.find(t=>t.name===selected) || null);
  }
  window.addEventListener('topicchange',routeAtlas);
  window.addEventListener('hashchange',routeAtlas);
  window.addEventListener('pageshow',routeAtlas);
  routeAtlas();
})();
