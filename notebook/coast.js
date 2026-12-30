// The canvas uses the measured painting, so the moon, hillside and water share
// the same coordinates after a crop, orientation change or panoramic view.
(() => {
  const mast = $('#shore'), canvas = $('#weather'), painting = $('.painting');
  const ctx = canvas.getContext('2d');
  const button = $('#motion'), retreat = $('#retreat');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const rand = (min,max) => min + Math.random()*(max-min);
  const TAU = Math.PI*2;
  let width, height, art, ratio, horizon, sky, glints, seeds, fireflies, stars, textAreas;
  let elapsed=0, last=0, frame=0, visible=false, running, shooting=0;
  let trail=[], ripples=[], pointer=null, scroll=0;

  function sprite(rgb) {
    const image = document.createElement('canvas');
    image.width=image.height=64;
    const brush = image.getContext('2d');
    const glow = brush.createRadialGradient(32,32,0,32,32,32);
    for (const [at,alpha] of [[0,1],[.07,1],[.18,.56],[.42,.2],[1,0]]) {
      glow.addColorStop(at,'rgba('+rgb+','+alpha+')');
    }
    brush.fillStyle=glow;
    brush.fillRect(0,0,64,64);
    return image;
  }
  const frost = sprite('140,229,255'), gold = sprite('255,190,64'), ivory = sprite('255,255,239');
  function glow(x,y,size,opacity,image=frost) {
    ctx.globalAlpha=opacity;
    ctx.drawImage(image,x-size,y-size,2*size,2*size);
  }
  function point(x,y,r,opacity,color='#fff') {
    ctx.globalAlpha=opacity;
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.arc(x,y,r,0,TAU);
    ctx.fill();
  }
  function glimmer(x,y,r,opacity,color='#fff') {
    ctx.fillStyle=color;
    ctx.globalAlpha=opacity;
    ctx.beginPath();
    ctx.moveTo(x,y-r);
    ctx.quadraticCurveTo(x+.5,y-.5,x+r*.77,y);
    ctx.quadraticCurveTo(x+.5,y+.5,x,y+r);
    ctx.quadraticCurveTo(x-.5,y+.5,x-r*.77,y);
    ctx.quadraticCurveTo(x-.5,y-.5,x,y-r);
    ctx.fill();
  }

  // Bake the distant dust once. Only the brighter, nearer stars twinkle.
  function stardust() {
    const layer=document.createElement('canvas');
    layer.width=canvas.width;
    layer.height=canvas.height;
    const pen=layer.getContext('2d');
    pen.scale(ratio,ratio);
    const count=Math.min(4300,width*horizon/400);
    for (let i=0;i<count;i++) {
      const u=rand(0,1), x=width*u;
      const axis=.66 - u*1.14 + Math.sin(u*9)*.056;
      const y=horizon*(i%3===0 ? rand(0,.96) : axis+(.5-Math.random())*(.09+Math.random()*.52));
      const size=rand(.38,1.4);
      pen.globalAlpha=rand(.1,.57);
      pen.fillStyle=i%7?'#c7ecff':'#ffedb9';
      pen.fillRect(x,y,size,size);
      if (i%15===1) {
        pen.globalAlpha=.055;
        pen.drawImage(frost,x-46,y-46,92,92);
      }
    }
    return layer;
  }
  function measure() {
    const bounds=canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    width=bounds.width;
    height=bounds.height;
    ratio=Math.min(2,devicePixelRatio,Math.sqrt(2600000/(width*height)));
    canvas.width=Math.round(width*ratio);
    canvas.height=Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const rect=painting.getBoundingClientRect();
    art={x:rect.left-bounds.left,y:rect.top-bounds.top,w:rect.width,h:rect.height};
    horizon=art.y+.77*art.h;
    sky=null;
    // Leave the lettering and navigation free of bright twinkles.
    textAreas=Array.from(mast.querySelectorAll('.brand,nav,.actions,.title-line,#verse,#find'))
      .filter(el => el.offsetWidth)
      .map(el => {
        const area=el.getBoundingClientRect();
        return {left:area.left-bounds.left-7, right:area.right-bounds.left+7,
          top:area.top-bounds.top-5, bottom:area.bottom-bounds.top+5};
      });
    pointer=null;
    trail=[];
    ripples=[];
    const spread=(n) => Array.from({length:n},() => ({
      x:Math.random(), y:Math.random(), phase:rand(0,TAU), rate:rand(.63,1.9), r:rand(.5,1.7)
    }));
    stars=spread(Math.min(165,20+width*horizon/9400));
    glints=spread(Math.min(85,28+width/30));
    fireflies=spread(Math.min(51,10+width/40));
    seeds=spread(Math.min(30,6+width/95));
    draw(elapsed);
  }
  const behindText=(x,y) => textAreas.some(r => x>r.left && x<r.right && y>r.top && y<r.bottom);
  function nightSky(t) {
    if (!sky) sky=stardust();
    ctx.globalAlpha=1;
    ctx.drawImage(sky,0,0,width,height);
    glow(art.x+art.w*.613,art.y+art.h*.186,art.h*.21,.17,ivory);
    const lamp=art.x+art.w*.844;
    glow(lamp,art.y+art.h*.57,art.h*.16,.28+.08*Math.sin(t*1.63),gold);
    for (const s of stars) {
      const x=s.x*width, y=s.y*horizon*.91;
      const pulse=(1+Math.sin(t*s.rate+s.phase))/2;
      if ((x>width*.7 && y>horizon*.46) || behindText(x,y)) continue;
      glow(x,y,s.r*6,.4*pulse);
      point(x,y,s.r*.72,.23+pulse*.65);
      if (s.r>1.39) glimmer(x,y,s.r*(1.3+2.6*pulse),pulse*.84);
    }
    for (const s of fireflies) {
      const x=art.x+art.w*(.62+s.x*.38)+Math.cos(t*.47*s.rate+s.phase)*15;
      const y=art.y+art.h*(.7+s.y*.25)+Math.sin(t*.63+s.phase)*13;
      const pulse=(.5+Math.sin(t*s.rate+s.phase)*.5)**2;
      glow(x,y,s.r*8,pulse*.96,gold);
      point(x,y,s.r*.9,pulse,'#fffab7');
    }
    // A short streak every so often, repeated on demand by the paper plane.
    if (!running) return;
    const age=t-shooting;
    if (age>1.8) shooting=t+rand(10,19);
    if (age<0 || age>1.8) return;
    const p=age/1.8, fade=Math.sin(p*Math.PI);
    const x=width*.56-Math.min(465,width*.5)*p, y=horizon*(.025+.5*p);
    const dx=Math.min(165,width*.23)*fade,dy=-.19*horizon*fade;
    const tail=ctx.createLinearGradient(x,y,x+dx,y+dy);
    tail.addColorStop(0,'#fffdf7');
    tail.addColorStop(.2,'#a2edffbc');
    tail.addColorStop(1,'#94dfff00');
    const strength=behindText(x,y) ? fade*.24 : fade;
    ctx.globalAlpha=strength;
    ctx.strokeStyle=tail;
    ctx.lineWidth=1.4;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(x+dx,y+dy);
    ctx.stroke();
    glow(x,y,11,strength);
    glimmer(x,y,5,strength);
  }

  // Wind-borne seeds in daylight. Their bristles turn as the stem drifts.
  function daylight(t) {
    for (const s of seeds) {
      const u=(s.x+t*s.rate*.023)%1;
      const x=width+22-u*(width+44);
      const y=horizon*(s.y*.94+.09-u*.25)+Math.sin(t*s.rate+s.phase)*15;
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(Math.sin(t*.76+s.phase)*.53-.7);
      ctx.scale(s.r,s.r);
      ctx.globalAlpha=behindText(x,y) ? .26 : .86;
      ctx.strokeStyle='#977344a6';
      ctx.lineWidth=.7;
      ctx.beginPath();
      ctx.moveTo(0,0);
      ctx.quadraticCurveTo(-1,3,0,7);
      ctx.stroke();
      ctx.strokeStyle='#fff';
      ctx.beginPath();
      for (let i=-5;i<=5;i++) {
        ctx.moveTo(0,0);
        ctx.lineTo(5*Math.sin(i*.25),-4*Math.cos(i*.25));
      }
      ctx.stroke();
      ctx.restore();
    }
    for (const s of stars) {
      const pulse=(Math.cos(s.phase+t*s.rate)+1)*.41;
      const x=(s.x*width-t*9*s.rate%width+width)%width;
      const y=horizon*(s.y+.03)+Math.cos(s.phase+t*.5)*14;
      glow(x,y,s.r*6,pulse*.8,ivory);
      point(x,y,s.r,pulse);
    }
  }

  function water(t,night) {
    for (const s of glints) {
      const x=art.x+art.w*(s.x*(.581-s.y*.106)) + Math.cos(t+s.phase)*5;
      if (x<0 || x>width) continue;
      const y=horizon+s.y*art.h*.184+Math.sin(t*1.26+s.phase)*1.7;
      const strength=Math.pow(.5+.5*Math.cos(s.phase+t*s.rate*1.45),4);
      const length=s.r*(3+s.y*6);
      ctx.globalAlpha=strength*.83;
      ctx.fillStyle=night?'#acefff':'#fff';
      ctx.fillRect(x-length/2,y,length,1);
      if (s.r>1.1) {
        glow(x,y,10,strength*.52,night ? frost : ivory);
        glimmer(x,y,2.75*s.r*strength,strength*.85);
      }
    }
  }

  function scatter(x,y,count) {
    for (let i=0;i<count;i++) {
      const angle=rand(0,TAU), speed=rand(8,count>5?90:29);
      trail.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-14,
        r:rand(1.1,2.8), born:elapsed, life:rand(.42,1.38), warm:i%3===1});
    }
    if (trail.length>95) trail.splice(0,trail.length-95);
  }
  function touches(t,night) {
    trail=trail.filter(s => t-s.born<s.life);
    for (const s of trail) {
      const age=t-s.born, a=1-age/s.life;
      const x=s.x+s.vx*age, y=s.y+s.vy*age+12*age*age;
      const color=s.warm?gold:frost;
      glow(x,y,s.r*4.8,a*.8,color);
      glimmer(x,y,s.r*2.3*a,a,night?'#fffbe4':s.warm?'#fff':'#288bb8');
    }
    ripples=ripples.filter(s => t-s.born<1.62);
    for (const s of ripples) {
      for (const delay of [0,.27,.58]) {
        const p=(t-s.born-delay)/1.04;
        if (p<=0 || p>=1) continue;
        const r=(1-(1-p)**2)*83;
        ctx.globalAlpha=(1-p)*.82;
        ctx.strokeStyle='#f0ffff';
        ctx.lineWidth=1.5-p;
        ctx.beginPath();
        ctx.ellipse(s.x,s.y,r,r*.16,0,0,TAU);
        ctx.stroke();
      }
    }
  }
  function draw(t) {
    const night=isNight();
    ctx.clearRect(0,0,width,height);
    if (night) nightSky(t);
    else daylight(t);
    water(t,night);
    touches(t,night);
  }
  function loop(now) {
    frame=requestAnimationFrame(loop);
    const ms=now-last;
    if (ms<32) return;
    if (last) elapsed+=Math.min(ms,80)/1000;
    last=now;
    draw(elapsed);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last=0;
    if (visible && width && !document.hidden && running && !dialog.open) frame=requestAnimationFrame(loop);
  }
  function animate(on) {
    running=on;
    button.innerHTML=icon(on?'pause':'listen');
    button.title=on?'暂停场景动效':'开启场景动效';
    button.setAttribute('aria-pressed',on);
    root.classList.toggle('still',!on);
    if (!on) { trail=[]; ripples=[]; }
    if (width) draw(elapsed);
    sync();
  }
  function view(expand) {
    document.body.classList.toggle('retreat',expand);
    retreat.innerHTML=expand ? icon('close-icon')+'返回' : icon('expand')+'看海';
    retreat.setAttribute('aria-pressed',expand);
    retreat.title=expand?'退出看海模式（Esc）':'进入看海模式';
    if (expand) window.scrollTo(0,0);
    else window.scrollTo(0,scroll);
    measure();
    if (running && !reduced.matches) {
      $('.intro').animate([{opacity:0,translate:'0 7px'},{opacity:1,translate:'none'}],{duration:680,easing:'ease-out'});
    }
  }
  const panoramic=() => document.body.classList.contains('retreat');
  retreat.onclick=() => {
    if (panoramic()) {
      if (history.state?.fromCoast) history.back();
      else location.replace('#home');
    } else {
      scroll=window.scrollY;
      history.pushState({fromCoast:true},'', '#sea');
      document.title='看海 · 白雨';
      view(true);
    }
  };
  document.addEventListener('keydown',event => {
    if (event.key==='Escape' && !event.defaultPrevented && panoramic()) {
      retreat.click();
      retreat.focus({preventScroll:true});
    }
  });
  function sceneRoute() {
    const expand=location.hash==='#sea' || location.hash==='#shore';
    if (panoramic()!==expand) view(expand);
  }
  window.addEventListener('hashchange',sceneRoute);
  button.onclick=() => {
    animate(!running);
    try { localStorage.setItem('sea-motion',String(running)); } catch {}
  };
  reduced.addEventListener('change',() => animate(!reduced.matches));
  $('#theme').addEventListener('click',() => {
    shooting=elapsed+.45;
    if (width) draw(elapsed);
  });
  $('#send').addEventListener('click',() => {
    if (!running) return;
    const plane=$('.plane g').getBoundingClientRect();
    const bounds=canvas.getBoundingClientRect();
    scatter(plane.x+plane.width*.5-bounds.x,plane.y+plane.height*.5-bounds.y,34);
    shooting=elapsed+.16;
  });
  mast.addEventListener('pointermove',event => {
    if (!running || !visible || event.pointerType==='touch' || event.target.closest('.topline,.scene-tools')) return;
    const bounds=canvas.getBoundingClientRect();
    const x=event.clientX-bounds.left, y=event.clientY-bounds.top;
    if (pointer && Math.hypot(x-pointer.x,y-pointer.y)<10) return;
    pointer={x,y};
    scatter(x,y,2);
  },{passive:true});
  mast.addEventListener('click',event => {
    if (!running || !visible || !art || event.target.closest('a,button,.topline,.scene-tools')) return;
    const bounds=canvas.getBoundingClientRect();
    const x=event.clientX-bounds.left, y=event.clientY-bounds.top;
    const waterTap=y>horizon && x<art.x+.585*art.w;
    scatter(x,y,waterTap?10:24);
    if (waterTap) {
      ripples.push({x,y,born:elapsed});
      if (ripples.length>4) ripples.shift();
    }
  });
  let still=false;
  try { still=localStorage.getItem('sea-motion')==='false'; } catch {}
  animate(!still && !reduced.matches);
  sceneRoute();
  new ResizeObserver(measure).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible=entry.isIntersecting;
    if (visible && !width) measure();
    sync();
  }).observe(canvas);
  document.addEventListener('visibilitychange',sync);
  new MutationObserver(sync).observe(dialog,{attributes:true,attributeFilter:['open']});
})();
