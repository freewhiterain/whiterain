// The scene is painted over the studio stills. Keep controls and light effects in
// the original 1774 × 887 coordinate system, including when a phone crops the art.
(() => {
  const studio = $('#studio'), view = $('.window-view'), canvas = $('#studio-lights');
  const ctx = canvas.getContext('2d');
  const objects = $('.desk-objects'), mic = $('.mic'), lamp = $('.lamp'), book = $('.notebook');
  const reveal = $('#reveal-desk'), pause = $('#pause-room');
  const narrow = matchMedia('(max-width:680px),(max-aspect-ratio:1/1)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const spots = [
    [mic,1180,433,161,331],
    [lamp,1559,375,270,165],
    [$('.headphones'),1400,633,222,179],
    [book,1160,767,355,126]
  ];
  let w,h,s,dx,dy,waveBars,visible=false,paused=motion()==='auto',raf=0;
  let time=0,last=0,energy=0,night=+isNight(),hovering=false;
  const muted = () => !ctx || paused || document.hidden || !visible || !$('#practice').hidden;
  const clamp = (n,min,max) => Math.min(max,Math.max(min,n));

  function layout() {
    w=studio.clientWidth;
    h=studio.clientHeight;
    if (!w || !h) return;
    document.body.style.setProperty('--studio-height',h+'px');
    const portrait=narrow.matches;
    const artHeight=portrait ? Math.min(h*.58, w*1.4) : h;
    s=Math.max(w/1774,artHeight/887);
    const width=1774*s,height=887*s;
    // Hold the mic left of the lamp, leaving space for copy and the radio.
    dx=portrait ? (w-width)*(w<541 ? .94 : .88) : Math.min((w-width)*.7,w-1424*s-72);
    dy=(h-height)*(portrait ? 1 : .55);
    studio.style.setProperty('--skyline',(dy+2)+'px');
    Object.assign(view.style,{width:width+'px',height:height+'px',left:dx+'px',top:dy+'px'});
    // Shorten the waveform in a narrow landscape window before it reaches the text.
    const edge=portrait ? 0 : $('.offer-lead').getBoundingClientRect().right+20;
    waveBars=clamp(Math.floor((dx+1098*s-edge)/(5.1*s)),0,47);
    for(const [el,x,y,width,height] of spots) {
      const center=dx+(portrait && el===book ? 1280 : x)*s;
      const left=Math.max(0,center-width*s/2),right=Math.min(w,center+width*s/2);
      const px=(left+right)/2,py=dy+y*s;
      el.hidden = right-left<20 || py<60 || py>h-10;
      Object.assign(el.style,{left:px+'px',top:py+'px',width:(right-left)+'px',height:height*s+'px'});
      el.style.setProperty('--nudge', (clamp(px,64,w-64)-px)+'px');
    }
    if (!ctx) return;
    const dpr=Math.min(window.devicePixelRatio||1,1.65,2300/w,2400/h);
    canvas.width=Math.round(w*dpr);
    canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    paint();
  }

  function glow(x,y,r,rgb,alpha) {
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba('+rgb+','+alpha+')');
    g.addColorStop(1,'rgba('+rgb+',0)');
    ctx.fillStyle=g;
    ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function spark(x,y,r,light) {
    ctx.globalAlpha=light;
    ctx.fillStyle='#fff9d3';
    ctx.fillRect(x-r*.28,y-r,r*.56,r*2);
    ctx.fillRect(x-r,y-r*.22,r*2,r*.44);
    ctx.globalAlpha=1;
  }
  // Stable positions avoid a different constellation on resize or theme change.
  let seed=5872;
  function random() { seed=(seed*16807)%2147483647; return seed/2147483647; }
  const stars=Array.from({length:105},()=>[random()*.8,random()*.51,random()**4*2+.62,random()*6.28]);
  const flecks=Array.from({length:62},()=>[random(),random(),random(),random()*6.28]);
  const water=Array.from({length:120},()=>[random(),random(),random()*11,random()*6.28]);

  function sky(t) {
    if (night<.05) return;
    for(const [x,y,r,phase] of stars) {
      const a=(.61+.39*Math.sin(t*1.9+phase))*night;
      if (r>2.1) glow(x*w,y*h,9,'173,210,255',a*.38);
      spark(x*w,y*h,r,a);
    }
    const fraction=((t+8.7)%10.5)/1.65;
    if (fraction>=1) return;
    const x=w*(.69-.42*fraction),y=h*(.088+.235*fraction);
    const len=clamp(w*.17,90,310),rise=len*.29;
    ctx.globalAlpha=Math.sin(fraction*Math.PI)*night;
    const tail=ctx.createLinearGradient(x,y,x+len,y-rise);
    tail.addColorStop(0,'#ffffea');
    tail.addColorStop(.42,'#ffddaa9e');
    tail.addColorStop(1,'#b9deff00');
    ctx.fillStyle=tail;
    ctx.beginPath();
    ctx.moveTo(x,y-1);
    ctx.lineTo(x+len,y-rise);
    ctx.lineTo(x,y+1);
    ctx.fill();
    glow(x,y,12,'255,198,135',.95);
    ctx.globalAlpha=1;
  }

  function harbor(t) {
    for(const [u,v,length,phase] of water) {
      const x=30+u*650, y=613+v*(94-u*64);
      const pulse=Math.max(0,Math.sin(t*1.65+phase+v*2))**4;
      if(pulse<.03) continue;
      ctx.globalAlpha=pulse*.8;
      ctx.fillStyle=u>.53?'#fff0b2':'#c3efff';
      ctx.fillRect(x+Math.sin(t+phase)*4,y,length*pulse,1.35);
    }
    ctx.globalAlpha=1;
  }
  function lamplight(t) {
    glow(1563,392,246,'255,171,69',(.23+.032*Math.sin(t*1.35))*night);
    glow(1531,477,276,'255,176,82',(.11+.02*Math.cos(t))*night);
    // Coffee steam rises in narrow translucent filaments and disperses.
    for(let strand=0;strand<5;strand++) {
      const f=(t*.19+strand*.21)%1;
      const x=1625+Math.sin(t*1.2+f*4)*9+f*10;
      const y=661-131*f;
      const strength=Math.sin(Math.PI*f)*.14;
      glow(x,y,12+f*13,'255,247,212',strength);
    }
    for(const [u,v,r,phase] of flecks) {
      const x=826+u*924+8*Math.sin(t*.49+phase);
      const y=704-((v*580+t*(4+6*r))%580);
      const a=(.52+.47*Math.cos(phase+t*.94))*Math.sin((704-y)*Math.PI/580);
      if(a<.1) continue;
      if(r>.76) glow(x,y,10,'255,201,113',a*.5);
      spark(x,y,r*2+.58,a);
    }
  }

  // Two fading sound waves frame the grille. They are illustrative, never a recording.
  function waveform(t) {
    const strength=Math.max(energy,objects.classList.contains('show') ? .48 : 0);
    const mid=401, amp=17+strength*24, spacing=5.1;
    for(const [start,sign,size] of [[1098,-1,waveBars],[1268,1,31]]) {
      if (size<5) continue;
      const fade=ctx.createLinearGradient(start,mid,start+sign*spacing*size,mid);
      fade.addColorStop(0,'#ffecad00');
      fade.addColorStop(.19,'#fff3b5');
      fade.addColorStop(.65,'#fff5d9');
      fade.addColorStop(1,'#ffe5ac00');
      ctx.globalAlpha=.6+strength*.37;
      ctx.strokeStyle=fade;
      ctx.lineWidth=1.85;
      ctx.lineCap='round';
      ctx.beginPath();
      for(let i=0;i<size;i++) {
        const p=i/size;
        const taper=Math.sin(p*Math.PI)**1.3;
        const sample=.12+.84*(.5+.5*Math.sin(t*3.3-i*.61))*(.56+.44*Math.sin(t*1.8+i*.29));
        const a=1+amp*taper*sample;
        const x=start+sign*spacing*i;
        ctx.moveTo(x,mid-a);
        ctx.lineTo(x,mid+a);
      }
      ctx.shadowBlur=6; ctx.shadowColor=night>.5?'#ffb666':'#164789';
      ctx.stroke();
      ctx.shadowBlur=0;
      ctx.globalAlpha=1;
    }
  }
  function paint() {
    if(!ctx) return;
    ctx.clearRect(0,0,w,h);
    if (!$('#practice').hidden) return;
    sky(time);
    ctx.save();
    ctx.translate(dx,dy);
    ctx.scale(s,s);
    harbor(time);
    lamplight(time);
    waveform(time);
    ctx.restore();
  }
  function frame(now) {
    raf=0;
    if(muted()) return;
    if(now-last>=33) {
      const dt=Math.min(.06,(now-last)/1000);
      last=now;
      time+=dt;
      energy+=(+hovering-energy)*.16;
      night+=(+isNight()-night)*.095;
      paint();
    }
    raf=requestAnimationFrame(frame);
  }
  function sync() {
    if(raf) cancelAnimationFrame(raf);
    raf=0;
    if(muted()) { night=+isNight();paint(); }
    else raf=requestAnimationFrame(frame);
  }
  function setPaused(value) {
    paused=value;
    studio.classList.toggle('paused',value);
    pause.title=value?'播放场景动效':'暂停场景动效';
    pause.setAttribute('aria-label',pause.title);
    pause.innerHTML=icon(value?'listen':'pause');
    sync();
  }
  function revealDesk(show) {
    objects.classList.toggle('show',show);
    reveal.setAttribute('aria-pressed',String(show));
    reveal.querySelector('span').textContent=show?'收起提示':'探索书桌';
    paint();
  }
  pause.onclick=()=>setPaused(!paused);
  reveal.onclick=()=>revealDesk(!objects.classList.contains('show'));
  // The painted switch lights up the whole room from the lampshade outward.
  // Retain the site's regular crossfade when view transitions aren't supported.
  lamp.onclick=()=>{
    const toggle=()=>$('#theme').click();
    if (!document.startViewTransition || paused || motion()==='auto') return toggle();
    if (root.classList.contains('lamp-change')) return;
    const rect=lamp.getBoundingClientRect();
    root.style.setProperty('--light-origin',(rect.left+rect.width/2)+'px '+(rect.top+rect.height/2)+'px');
    root.classList.add('lamp-change');
    const change=document.startViewTransition(()=>{
      toggle();
      night=+isNight();
      paint();
    });
    change.finished.finally(()=>{
      root.classList.remove('lamp-change');
      root.style.removeProperty('--light-origin');
    });
  };
  $('.headphones').onclick=()=>$('#radio-open').click();
  function updateLamp() {
    const label=isNight()?'切到白天':'切到夜晚';
    lamp.querySelector('span').textContent=label;
    lamp.setAttribute('aria-label','台灯，'+label);
    if(paused) sync();
  }
  for(const el of [mic,$('.try')]) {
    el.onpointerenter=el.onfocus=()=>{hovering=true;};
    el.onpointerleave=el.onblur=()=>{hovering=false;};
  }
  document.addEventListener('keydown',event=>{
    if (event.key==='Escape' && !dialog.open && $('#radio-panel').hidden) revealDesk(false);
  });
  addEventListener('hashchange',()=>{
    revealDesk(false);
    if ($('#practice').hidden) layout();
    sync();
  });
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',()=>setPaused(motion()==='auto'));
  new MutationObserver(updateLamp).observe(root,{attributes:true,attributeFilter:['class']});
  new ResizeObserver(layout).observe(studio);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(studio);
  narrow.addEventListener('change',layout);
  layout();
  updateLamp();
  setPaused(paused);
  objects.hidden=false;
  pause.hidden=!ctx;
  $('.room-controls').hidden=false;
})();
