// The harbor's stars drift around fixed homes. A ripple displaces them without
// changing their original neighbours, so the same constellations re-form.
(() => {
  const canvas = document.querySelector('#network');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const mast = canvas.closest('.mast');
  const root = document.documentElement;
  const dialog = document.querySelector('dialog');
  const blue = '#9dd6ff', amber = '#ffce8d', tau = Math.PI * 2;
  const excluded = 'a,button,input,select,textarea,.topline,.scene-tools,[role="button"]';
  const clamp = v => Math.min(1, Math.max(0,v));
  const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
  const still = () => root.classList.contains('still');
  let width = 0, height = 0, reach, stars, edges, pointer = null, waves = [];
  let visible = false, frame = 0, last = 0, elapsed = 0, until = 0;
  let drawing = null, trail = [], meteors = [], meteorTimer;

  function arrange() {
    // A repeatable distribution keeps the drawing stable on navigation.
    let seed = 61992;
    const rand = () => (seed = seed*16807 % 2147483647) / 2147483647;
    const count = Math.round(Math.min(184, Math.max(36, 12+width*height/11900)));
    reach = Math.min(206, Math.sqrt(width*height/count)*1.56);
    stars = [];
    edges = [];
    for (let i=0; i<count; i++) {
      let x,y;
      for (let attempt=0; attempt<20; attempt++) {
        x = rand()*(width+54)-27;
        y = rand()*(height+54)-27;
        const center = ((x/width-.5)/.31)**2 + ((y/height-.48)/.25)**2;
        if (center<1 && rand()<.82) continue;
        if (stars.every(s => distance(s,{x,y})>reach*.255)) break;
      }
      stars.push({
        x,y, homeX:x,homeY:y, phase:rand()*tau, speed:.26+rand()*.42,
        size:.95+rand()**1.7*2.4, color:rand()<.22 ? amber : blue,
        limit:rand()<.28 ? 2 : 3, degree:0, glow:0, pull:0, dx:0,dy:0
      });
    }
    // Pick short edges first and cap the degree to avoid dense bright knots.
    const pairs = [];
    stars.forEach((a,i) => {
      for (let j=0; j<i; j++) {
        const b = stars[j], length = distance(a,b);
        if (length<reach) pairs.push({a,b,length});
      }
    });
    pairs.sort((a,b) => a.length-b.length);
    for (const pair of pairs) {
      const {a,b} = pair;
      if (a.degree===a.limit || b.degree===b.limit) continue;
      a.degree++;
      b.degree++;
      edges.push(pair);
    }
  }

  function dot(x,y,r,color,alpha) {
    ctx.beginPath();
    ctx.fillStyle = color;
    ctx.globalAlpha = clamp(alpha);
    ctx.arc(x,y,r,0,tau);
    ctx.fill();
  }
  function line(a,b,color,alpha) {
    ctx.beginPath();
    ctx.lineWidth = 1;
    ctx.strokeStyle = color;
    ctx.globalAlpha = clamp(alpha);
    ctx.moveTo(a.x,a.y);
    ctx.lineTo(b.x,b.y);
    ctx.stroke();
  }
  // A stroke follows the drag for a moment. Each stroke has its own connections.
  function addVertex(point) {
    const previous=trail.at(-1);
    if (previous?.stroke===drawing && distance(previous,point)<Math.min(42,reach*.28)) return;
    trail.push({...point,stroke:drawing,birth:elapsed});
    if (trail.length>76) trail.shift();
  }
  function lightTrails() {
    trail=trail.filter(p=>elapsed-p.birth<2.2);
    for (let i=0;i<trail.length;i++) {
      const p=trail[i], prev=trail[i-1], alpha=clamp(1-(elapsed-p.birth)/2.2);
      if (prev?.stroke===p.stroke) line(prev,p,blue,.9*alpha);
      const color=i%3 ? blue : amber;
      dot(p.x,p.y,10,color,.15*alpha);
      dot(p.x,p.y,3,color,alpha);
      dot(p.x,p.y,1.6,'#fff',alpha);
    }
    meteors=meteors.filter(m=>elapsed-m.birth<1.5);
    for (const m of meteors) {
      const p=(elapsed-m.birth)/1.5;
      if (p<=0) continue;
      const x=m.x-width*.36*p, y=m.y+height*.3*p;
      const fade=Math.sin(Math.PI*p);
      const dx=width*.11*fade, dy=height*.092*fade;
      const tail=ctx.createLinearGradient(x,y,x+dx,y-dy);
      tail.addColorStop(0,'#fff');
      tail.addColorStop(.18,m.color);
      tail.addColorStop(1,'#8ccaff00');
      line({x,y},{x:x+dx,y:y-dy},tail,fade);
      dot(x,y,9,m.color,.19*fade);
      dot(x,y,3,m.color,fade);
      dot(x,y,1.6,'#fff',fade);
    }
  }

  function paint(dt) {
    ctx.clearRect(0,0,width,height);
    const depth = clamp(window.scrollY/height);
    const radius = Math.min(245,reach*1.52);
    const follow = 1-Math.exp(-dt*7);
    waves = waves.filter(w => elapsed-w.birth < 1.9);
    for (const s of stars) {
      const phase = elapsed*s.speed+s.phase;
      const x = s.homeX+Math.sin(phase)*11;
      const y = s.homeY+Math.cos(phase*.81)*10-depth*s.size*9;
      let dx = 0, dy = 0;
      s.pull = 0;
      if (pointer) {
        s.pull = clamp(1-Math.hypot(pointer.x-x,pointer.y-y)/radius);
        dx = (pointer.x-x)*s.pull*.8;
        dy = (pointer.y-y)*s.pull*.8;
      }
      s.glow = s.pull;
      s.dx += (dx-s.dx)*follow;
      s.dy += (dy-s.dy)*follow;
      s.x = x+s.dx;
      s.y = y+s.dy;
      for (const wave of waves) {
        const age = elapsed-wave.birth;
        const d = Math.max(1,Math.hypot(x-wave.x,y-wave.y));
        const pulse = age-d/wave.speed;
        if (pulse<0 || pulse>1.05) continue;
        const force = Math.sin(pulse*6)*Math.exp(-pulse*3.6)*clamp(1-age/1.9);
        s.x += (x-wave.x)/d*force*reach*.96;
        s.y += (y-wave.y)/d*force*reach*.96;
        s.glow = Math.max(s.glow,force*2);
      }
    }
    for (const {a,b} of edges) {
      const opacity = clamp(1-distance(a,b)/(reach*1.21));
      line(a,b,a.color,opacity*(.28+.25*(a.glow+b.glow)));
    }
    for (const s of stars) {
      if (s.pull>0) line(s,pointer,s.color,s.pull*.51);
      const r = s.size*(1+.45*s.glow);
      const alpha = .68+.14*Math.sin(elapsed*s.speed*2+s.phase)+s.glow*.34;
      if (r>2) dot(s.x,s.y,r*2.7,s.color,.055+.12*s.glow);
      dot(s.x,s.y,r,s.color,alpha);
      if (s.glow>.25) dot(s.x,s.y,r*.52,'#fff',s.glow);
    }
    for (const wave of waves) {
      const age = elapsed-wave.birth;
      const fade = clamp(1-age/1.22);
      ctx.globalAlpha = .4*fade**2;
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#cef3ff';
      ctx.beginPath();
      ctx.arc(wave.x,wave.y,age*wave.speed,0,tau);
      ctx.stroke();
      for (const spark of wave.sparks) {
        const r = spark.range*(1-Math.exp(-age*2.7));
        const x = wave.x+Math.cos(spark.angle)*r;
        const y = wave.y+Math.sin(spark.angle)*r-age*11;
        dot(x,y,spark.size,spark.color,.93*fade);
      }
    }
    lightTrails();
  }

  // Render for short intervals only. Wall-clock time spent hidden or idle
  // doesn't advance the simulation or snap the stars to new positions.
  function active() {
    return width && visible && !document.hidden && !dialog?.open && !still();
  }
  function tick(now) {
    if (!last || now-last>=32) {
      const dt = last ? Math.min(.075,(now-last)/1000) : 0;
      last = now;
      elapsed += dt;
      paint(dt);
    }
    frame = elapsed<until ? requestAnimationFrame(tick) : 0;
  }
  function wake(seconds=4) {
    if (!active()) return;
    until = Math.max(until,elapsed+seconds);
    if (!frame) {
      last = 0;
      frame = requestAnimationFrame(tick);
    }
  }
  function passingStar() {
    if (!active()) return;
    meteors.push({birth:elapsed, color:Math.random()>.5 ? blue : amber,
      x:width*(.45+Math.random()*.55),y:height*(.03+Math.random()*.17)});
    wake(2);
    meteorTimer = setTimeout(passingStar,13000+Math.random()*13500);
  }
  function reset() {
    clearTimeout(meteorTimer);
    cancelAnimationFrame(frame);
    frame = 0;
    pointer = null;
    waves = [];
    drawing=null;
    trail=[];
    meteors=[];
    if (width && visible && !document.hidden) {
      paint(1);
      wake(6);
      if (active()) meteorTimer=setTimeout(passingStar,6600);
    }
  }
  new ResizeObserver(([entry]) => {
    ({width,height} = entry.contentRect);
    if (width && height) {
      const scale = Math.min(devicePixelRatio,2,Math.sqrt(2600000/(width*height)));
      canvas.width = Math.round(width*scale);
      canvas.height = Math.round(height*scale);
      ctx.setTransform(scale,0,0,scale,0,0);
      arrange();
    } else width = 0;
    reset();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    reset();
  }).observe(canvas);
  new MutationObserver(reset).observe(root,{attributes:true,attributeFilter:['class']});
  if (dialog) new MutationObserver(reset).observe(dialog,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',reset);

  function localPoint(event) {
    const box = canvas.getBoundingClientRect();
    return {x:event.clientX-box.left,y:event.clientY-box.top};
  }
  function burst(point,wide=false) {
    if (!active()) return;
    const speed = wide ? Math.hypot(width,height)*.72 : Math.max(340,reach*3.5);
    const sparks = Array.from({length:wide ? 56 : 21},() => ({
      angle: Math.random()*tau, size: .8+Math.random()*1.65,
      range: (wide ? Math.min(width,height)*.64 : reach)*(.2+Math.random()*.85),
      color: Math.random()<.25 ? amber : blue
    }));
    waves.push({...point,speed,sparks,birth:elapsed});
    if (waves.length>4) waves.shift();
    wake();
  }
  function leave() {
    drawing=null;
    if (!pointer) return;
    pointer = null;
    wake(2);
  }
  function move(event) {
    if (!active() || event.target.closest(excluded)) return leave();
    pointer = localPoint(event);
    if (drawing) addVertex(pointer);
    wake();
  }
  mast.addEventListener('pointermove',move,{passive:true});
  mast.addEventListener('pointerdown',event => {
    if (!active() || event.button!==0 || event.target.closest(excluded)) return;
    drawing={};
    move(event);
  },{passive:true});
  mast.addEventListener('pointerleave',leave);
  mast.addEventListener('pointercancel',leave);
  mast.addEventListener('pointerup',event => {
    drawing=null;
    if (event.pointerType==='touch') leave();
  });
  mast.addEventListener('click',event => {
    if (active() && !event.target.closest(excluded)) burst(localPoint(event));
  });
  window.addEventListener('scroll',() => { leave(); wake(1.5); },{passive:true});
  window.constellationPulse = () => {
    if (!active()) return;
    burst({x:width*.5,y:height*.62},true);
    meteors=Array.from({length:8},(_,i)=>({
      birth:elapsed+i*.24, color:i%3 ? blue : amber,
      x:width*(.18+Math.random()*.94), y:height*(Math.random()*.22-.03)
    }));
  };
})();
