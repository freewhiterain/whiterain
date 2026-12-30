// One camera follows the document. Scroll position is the only source of depth,
// including touch, Page Up/Down, browser history and fragment navigation.
(() => {
  const journey = $('.descent'), camera = $('.dive-camera');
  const bay = $('.sky-bay'), wave = $('.tide'), water = $('.open-ocean');
  // Check the applied gradient once. Without it a moving image exposes a hard edge.
  const mask = getComputedStyle(wave);
  const canBlend = (mask.maskImage || mask.webkitMaskImage || '').includes('linear-gradient');
  const greeting = $('.overture'), light = $('.sunbeams'), jelly = $('.shoal');
  const poem = $('.breath'), album = $('.keepsakes'), notes = $('.field-notes');
  const journal = $('.journal'), map = $('.orbits');
  const links = Array.from($('.depth-scale').querySelectorAll('a'));
  const needle = $('.depth-scale>span'), next = $('.dive-next');
  const canvas = $('.plankton'), pen = canvas.getContext('2d');
  const planets = [$('.saturn'),$('.larimar')];
  const stops = [0,1,20,60,120];
  const clamp = n => Math.min(1,Math.max(0,n));
  function ease(a,b,t) {
    const n = clamp((t-a)/(b-a));
    return n*n*(3-2*n);
  }
  function layer(el,alpha,y=0,scale=1) {
    el.style.visibility = alpha>0 ? 'visible' : 'hidden';
    el.style.opacity = alpha;
    if (el.classList.contains('dive-chapter') && el.inert !== (alpha<.5)) el.inert = alpha<.5;
    el.style.transform = still ? 'none' : 'translate3d(0,'+y+'%,0) scale('+scale+')';
  }

  let w=0,h=0,step=0,end=0,depth=0,still=false,frame=0,dirty=true;
  let orbitTime=0,time=0,last=0,previousDraw=0,artReady=false;
  function measure() {
    if (document.body.classList.contains('retreat')) return;
    w=camera.clientWidth;
    h=camera.clientHeight;
    step=$('#surface').offsetTop;
    end=journey.offsetHeight-h;
    const ratio=Math.min(devicePixelRatio,1.6,Math.sqrt(1800000/(w*h)));
    canvas.width=Math.round(w*ratio);
    canvas.height=Math.round(h*ratio);
    pen.setTransform(ratio,0,0,ratio,0,0);
    schedule();
  }

  function showDepth(t) {
    const index=Math.round(t), lo=Math.min(3,Math.floor(t));
    const meters=Math.round(stops[lo]+(stops[lo+1]-stops[lo])*(t-lo));
    if (needle.textContent!==meters+' m') needle.textContent=meters+' m';
    needle.style.top=(10+t*20)+'%';
    links.forEach((link,i)=>{
      if (index===i) link.setAttribute('aria-current','step');
      else link.removeAttribute('aria-current');
    });
    const target=links[Math.floor(t+.1)+1];
    next.setAttribute('href',target?.hash || '#author');
    next.setAttribute('aria-label',target?.title || '关于白雨');
  }

  function position(dt) {
    const y=window.scrollY;
    const goal=Math.min(4,Math.max(0,y/step));
    still=motion()==='auto';
    // Smooth discrete wheel ticks without capturing scroll. A restored position,
    // large jump or a user requesting reduced motion must take effect at once.
    const gap=goal-depth;
    dirty=!still && dt>0 && Math.abs(gap)>.001 && Math.abs(gap)<.75;
    const t=depth=dirty ? goal-gap*Math.exp(-dt/.062) : goal;
    const plunge=ease(1.02,1.86,t);
    const approach=ease(.01,.90,t);
    document.body.classList.toggle('submerged',t>(still ? 1.54 : 1.25));
    document.body.classList.toggle('ashore',y>end+Math.min(.09*h,74));
    showDepth(t);
    camera.style.setProperty('--tail',1-ease(end,end+85,y));

    // Align the solar disc at 58% of the first view with the one at 23% of
    // the second. A feathered moving mask brings the crest up from below.
    const crossfade=still || !canBlend;
    const crest=crossfade ? ease(.26,.84,t) : ease(.015,.25,t);
    const drop=isNight()?35.9:35.2;
    // With parallax off the shore stays in frame, so fade it out with the crest.
    if (crossfade) layer(bay,1-crest);
    else layer(bay,1-ease(.98,1.08,t),-drop*approach,1+.055*approach);
    bay.style.setProperty('--shore-end',crossfade ? '100%' : (100-7*ease(.01,.16,t))+'%');
    layer(greeting,1-ease(.035,.51,t),-60*ease(0,.72,t));
    const diveY=crossfade ? 0 : drop*(1-approach)-93*plunge;
    layer(wave,crest*(1-ease(1.36,1.81,t)),diveY,1+.09*plunge);
    // Only uncover the top of the image once it touches the viewport edge.
    const edge=crossfade ? -16 : 50*Math.max(0,1-1.55*approach)-16*ease(.9,1,t);
    wave.style.setProperty('--crest-fade',`transparent ${edge}%,#000 ${edge+15}%`);
    const beyond=ease(1.32,3.45,t);
    water.style.transform=still?'none':'scale('+(1.25-.25*beyond)+')';
    layer(light,ease(1.23,1.88,t)*(1-ease(2.28,3.65,t)));

    // Stagger foreground entries. The preceding scene remains in frame while
    // the next approaches, so a slow scroll never pauses on an empty slide.
    const rise=ease(1.29,2.02,t), leave=ease(2.08,2.91,t);
    layer(jelly,ease(1.34,1.8,t)*(1-ease(2.36,2.84,t)),
      68*(1-rise)-93*leave,.72+.28*rise+.14*leave);
    layer(poem,ease(1.59,1.96,t)*(1-ease(2.11,2.48,t)),140*(1-rise)-180*leave);
    const collect=ease(2.23,2.98,t), release=ease(3.07,3.78,t);
    layer(album,ease(2.22,2.76,t)*(1-ease(3.25,3.69,t)),
      60*(1-collect)-85*release,.86+.14*collect+.08*release);

    const deep=ease(3.32,3.96,t);
    layer(notes,deep);
    map.style.transform=still?'none':'scale('+(1+.17*(1-deep))+')';
    const read=ease(3.5,3.86,t);
    journal.style.opacity=read;
    journal.style.transform=still?'none':'translate3d(0,'+(62*(1-read))+'%,0)';
    if (t>2.4) preparePlanets();
  }

  // A shared particle field carries through the waterline. Vertically moving
  // motes have a depth-dependent velocity and drift even when the wheel stops.
  const specks=Array.from({length:155},(_,i)=>({
    u:Math.random(),v:Math.random(),z:.2+.8*Math.random(),bubble:i%13===0
  }));
  const ripples=[];
  camera.addEventListener('pointerdown',e=>{
    if (still || e.target.closest('a,button') || !e.isPrimary) return;
    ripples.push({x:e.clientX,y:e.clientY-camera.getBoundingClientRect().top,start:time});
    if (ripples.length>5) ripples.shift();
  },{passive:true});
  function paint() {
    pen.clearRect(0,0,w,h);
    if (still) return;
    const immersed=ease(.65,1.62,depth);
    const count=Math.min(specks.length,Math.round(w*h/6800)+46);
    for (let i=0; i<count; i++) {
      const {u,v,z,bubble}=specks[i];
      const pulse=.5+.5*Math.sin(i*43+time*(.63+z));
      const x=w*u+Math.sin(time*.36+i)*z*18;
      const y=h*((v+2-(time*.019+depth*.43)*z%1)%1);
      if (depth<.65) {
        // Small flashes in the band of reflected sunlight on the bay.
        if (v<.744 || Math.abs(u-.625)>.055+(v-.74)*.35) continue;
        pen.fillStyle=isNight()?'#deefff':'#fffbd7';
        pen.globalAlpha=pulse*.82;
        pen.fillRect(x,h*v,2+z*6,1.1);
      } else {
        if (y<h*(1-immersed)*.74) continue;
        pen.globalAlpha=immersed*(.12+.55*pulse)*z;
        pen.fillStyle='#cef4ff';
        if (bubble) {
          const size=1.2+z*3.4;
          pen.beginPath();
          pen.strokeStyle='#bce9ff';
          pen.lineWidth=.65;
          pen.arc(x,y,size,0,Math.PI*2);
          pen.stroke();
          pen.fillRect(x-size*.53,y-size*.73,1.4,1.2);
        } else pen.fillRect(x,y,.5+z*1.35,.5+z*1.35);
      }
    }
    for (const spot of ripples) {
      const r=(time-spot.start)/1.4;
      if (r>=1) continue;
      pen.globalAlpha=(1-r)**2*.8;
      pen.strokeStyle='#ebf9ff';
      pen.beginPath();
      pen.ellipse(spot.x,spot.y,3+65*r,3+(depth<.9?22:65)*r,0,0,Math.PI*2);
      pen.stroke();
    }
    pen.globalAlpha=1;
    if (ripples.length && time-ripples[0].start>=1.4) ripples.shift();
  }
  function preparePlanets() {
    if (artReady) return;
    planets.forEach((link,i)=>link.prepend(planetArt(i+1)));
    artReady=true;
  }
  function orbit() {
    planets.forEach((link,i)=>{
      const a=-.88+i*Math.PI+orbitTime*.042;
      const x=.66+(w/h>1 && w/h<1.3 ? .199 : .24)*Math.cos(a);
      const y=.457-.119*Math.cos(a)+.162*Math.sin(a);
      link.style.left=x*100+'%';
      link.style.top=y*100+'%';
    });
  }
  function render(now) {
    frame=0;
    if (!step || document.hidden || document.body.classList.contains('retreat')) return;
    const update=dirty;
    const dt=last ? Math.min(.06,(now-last)/1000) : 0;
    if (dirty) position(dt);
    const running=!still && !dialog.open && window.scrollY<end+h;
    if (running) {
      time+=dt;
      if (depth>3.27 && !map.matches(':focus-within') && !map.querySelector('a:hover')) orbitTime+=dt;
      last=now;
    } else last=0;
    if (update || now-previousDraw>=33) {
      if (depth>3.27) orbit();
      paint();
      previousDraw=now;
    }
    if ((running || dirty) && !frame) frame=requestAnimationFrame(render);
  }
  function schedule() {
    dirty=true;
    if (!frame) frame=requestAnimationFrame(render);
  }

  // Keyboard users can reach all scenes even while off-screen chapters are inert.
  camera.addEventListener('click',event=>{
    const link=event.target.closest('a[href^="#"]');
    if (!link || event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
    const dest=$(link.hash);
    if (!dest) return;
    event.preventDefault();
    if (location.hash!==link.hash) history.pushState(null,'',link.hash);
    dest.scrollIntoView({behavior:motion(),block:'start'});
    if (!event.detail) {
      const target=link.hash==='#works'?album:link.hash==='#galaxy'?notes:link.hash==='#front'?greeting:null;
      if (target) {
        const focus=()=>target.querySelector('a')?.focus({preventScroll:true});
        if (target.inert) document.addEventListener('scrollend',focus,{once:true});
        else focus();
      }
    }
  });
  new ResizeObserver(measure).observe(camera);
  new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:['class']});
  new MutationObserver(schedule).observe(dialog,{attributes:true,attributeFilter:['open']});
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',measure);
  addEventListener('pageshow',measure);
  addEventListener('hashchange',measure);
  document.addEventListener('visibilitychange',schedule);
  measure();
  window.requestIdleCallback?.(preparePlanets);
})();
