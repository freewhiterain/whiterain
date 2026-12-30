(() => {
  const sky=document.querySelector('.margin-sky');
  const layer=document.querySelector('.sky-flight');
  const atlas=document.querySelector('.notes-mast');
  const ctx=sky.getContext('2d');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const tau=2*Math.PI;
  const clamp=t=>Math.max(0,Math.min(1,t));
  let width=0,height=0,night,points=[],zones=[],pointer=null;
  let frame=0,last=0,time=0,active=false;

  // Cache the star field separately from the handful of moving sprites.
  function populate() {
    let seed=1832;
    const random=()=>(seed=seed*16807%2147483647)/2147483647;
    const area=width*height;
    const ratio=Math.min(2,devicePixelRatio,Math.sqrt(3200000/area));
    sky.width=Math.ceil(width*ratio);
    sky.height=Math.ceil(height*ratio);
    if (night && ctx) {
      ctx.scale(ratio,ratio);
      const count=Math.min(2800,area/890);
      for (let i=0;i<count;i++) {
        const x=random()*width,y=random()*height;
        const edge=Math.abs(x/width-.5)*2;
        ctx.globalAlpha=(.18+.65*edge**3)*(.35+random()*.65);
        ctx.fillStyle=i%4 ? '#86b8ff' : '#d1f4ff';
        ctx.beginPath();
        ctx.arc(x,y,.38+random()**3*.9,0,tau);
        ctx.fill();
      }
    }
    layer.replaceChildren();
    points=[];
    const count=Math.round(Math.min(night?92:44,area/(night?24500:48000)+(night?14:8)));
    const scale=Math.min(1,Math.max(.7,width/1000));
    const cols=Math.ceil(Math.sqrt(count*width/height));
    const rows=Math.ceil(count/cols);
    for (let i=0;i<count;i++) {
      const star=night && i%4===3;
      const size=scale*(night ? 1.8+random()*(star?1.5:2.8) : 15+random()**1.35*46);
      const type=star ? 'glint' : i%3 ? 'firefly' : 'firefly mint';
      const x=(i%cols+.1+random()*.8)/cols*width;
      const y=(Math.floor(i/cols)+random())/rows*height;
      addPoint(night?type:'bubble',size,x,y,random()*tau,.6+random()*.7);
    }
    // A few lights drift through the open strip below the waterline.
    const bar=page.querySelector('.section-bar')?.getBoundingClientRect();
    if (bar && bar.top>0 && bar.bottom<height && width>620) {
      for (const [position,size] of [[.33,39],[.42,20],[.53,27]]) {
        const point=addPoint(night?'firefly':'bubble',scale*(night?3.4:size),
          width*position,bar.top+bar.height/2,random()*tau,.5+random()*.45);
        point.breeze=true;
      }
    }
  }
  function addPoint(type,size,x,y,phase,speed) {
    const point={el:sprite(type,size),star:type==='glint',x,y,size,home:x,base:y,
      phase,speed,dx:0,dy:0,vx:0,vy:0,alpha:0};
    points.push(point);
    return point;
  }
  function sprite(type,size) {
    const el=document.createElement('i');
    el.className=type;
    el.style.setProperty('--size',size+'px');
    layer.append(el);
    return el;
  }

  // Fade into the gaps between cards. Cache document coordinates for scrolling.
  function measure() {
    zones=[];
    document.querySelectorAll('.notes-mast,#notes-heading,.topics,#layout,.archive-link,footer,#grid > *').forEach(el=>{
      const r=el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      zones.push({left:r.left,right:r.right,top:r.top+scrollY,bottom:r.bottom+scrollY});
    });
  }
  function clearance(x,y,r) {
    let fade=1;
    for (const z of zones) {
      const d=Math.max(z.left-x,x-z.right,z.top-y,y-z.bottom);
      if (d<=0) return 0;
      fade=Math.min(fade,d/(r+8));
    }
    return fade;
  }
  function render(dt) {
    const scroll=scrollY;
    const ease=1-Math.exp(-dt*(night?3.6:6));
    const brake=Math.exp(-dt*4);
    for (let i=points.length-1;i>=0;i--) {
      const p=points[i];
      const phase=time*p.speed+p.phase;
      const r=p.size/2;
      let x=p.home,y=p.base,light=.6+.36*Math.sin(phase*1.6);
      if (p.born!==undefined) {
        const age=time-p.born;
        if (age>5) {
          p.el.remove();
          points.splice(i,1);
          continue;
        }
        const spread=1-Math.exp(-2.7*age);
        x+=p.speed*49*spread+10*Math.sin(age*2);
        y-=age*17+spread*(p.speed?11:43);
        light=clamp(age*7)*clamp(5-age);
      } else if (p.breeze) {
        x+=Math.min(68,width*.052)*Math.sin(phase*.65);
        y+=14*Math.cos(phase*1.15);
        if (!night) light=.88;
      } else if (night && !p.star) {
        x+=32*Math.sin(phase*.52)+12*Math.cos(phase*1.3);
        y+=24*Math.cos(phase*.68)+11*Math.sin(phase*1.1);
      } else if (!night) {
        p.base-=dt*(10+12*p.speed);
        if (p.base < -r-8) {
          p.base=height+r+8;
          p.home=(p.home+width*.38)%width;
        }
        x+=21*Math.sin(phase*.72)+7*Math.cos(phase*1.4);
        y=p.base;
        light=.9;
      }
      // Nearby fireflies gather loosely. Bubbles yield just enough to stay tappable.
      let tx=0,ty=0;
      if (pointer && !p.star) {
        const dx=pointer.x-x,dy=pointer.y-y;
        const d=Math.hypot(dx,dy);
        const near=clamp(1-d/(night?295:125));
        if (night) {
          const pull=1-(1-near)**3;
          tx=(dx+Math.cos(phase)*28)*pull;
          ty=(dy+Math.sin(phase)*24)*pull;
          light=Math.min(1,light+near*.6);
        } else {
          const repel=-(r*.4+4)*near**2/Math.max(1,d);
          tx=dx*repel; ty=dy*repel;
          light=Math.min(1,light+near*.12);
        }
      }
      p.dx+=(tx-p.dx)*ease+p.vx*dt;
      p.dy+=(ty-p.dy)*ease+p.vy*dt;
      p.vx*=brake;p.vy*=brake;
      p.x=x+p.dx;p.y=y+p.dy;
      p.alpha=light*clearance(p.x,p.y+scroll,r);
      p.el.style.opacity=p.alpha.toFixed(3);
      p.el.style.transform='translate3d('+(p.x-r)+'px,'+(p.y-r)+'px,0)';
    }
  }
  function tick(now) {
    if (!last || now-last>=1000/32) {
      const dt=last?Math.min(.07,(now-last)/1000):0;
      last=now;
      time+=dt;
      render(dt);
    }
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last=0;
    pointer=null;
    active=false;
    if (document.hidden || atlas.hidden || atlas.classList.contains('chart-open')) return;
    const w=layer.clientWidth,h=layer.clientHeight;
    if (!w || !h) return;
    if (night!==isNight() || width!==w || height!==h) {
      night=isNight(); width=w; height=h;
      populate();
    }
    measure();
    render(0);
    active=!dialog.open && motion()!=='auto';
    if (active) frame=requestAnimationFrame(tick);
  }

  // Short-lived effects live on the same non-interactive layer as the particles.
  function flash(type,size,x,y,dx,dy,duration,color) {
    const el=sprite(type,size);
    el.style.left=x-size/2+'px';
    el.style.top=y-size/2+'px';
    if (color) el.style.setProperty('--tint',color);
    const ripple=type==='ripple';
    const animation=el.animate([
      {opacity:1,transform:ripple?'scale(.15)':'scale(1)'},
      {opacity:.85,offset:.2},
      {opacity:0,transform:'translate('+dx+'px,'+dy+'px) scale('+(ripple?1:.15)+')'}
    ],{duration,easing:'ease-out'});
    animation.onfinish=()=>el.remove();
  }
  function burst(x,y,radius) {
    const colors=night?['#fff9bb','#ffc75c','#83ffda']:['#6ecbf8','#e8b5f4','#67dace','#ffa997'];
    flash('ripple',radius*2,x,y,0,0,night?770:430);
    for (let j=0;j<12;j++) {
      const angle=(j+Math.random()*.65)*tau/12;
      const distance=radius*(.6+Math.random()*.58);
      flash('droplet',1.8+Math.random()*3,x,y,Math.cos(angle)*distance,
        Math.sin(angle)*distance-(night?12:0),500+Math.random()*400,colors[j%colors.length]);
    }
  }
  const blocked='a,button,input,textarea,select,dialog,.topline,.notes-mast,#radio,#radio-panel';
  document.addEventListener('pointermove',e=>{
    if (!active) return;
    pointer=e.pointerType==='touch'||e.buttons||e.target.closest(blocked) ? null : {x:e.clientX,y:e.clientY};
  },{passive:true});
  document.addEventListener('pointerleave',()=>{ pointer=null; });
  document.addEventListener('click',e=>{
    // Theme and layout buttons can replace their own SVG during the click.
    if (!active || !e.detail || e.defaultPrevented || e.composedPath().some(el=>el.matches?.(blocked)) ||
        e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !window.getSelection().isCollapsed) return;
    const x=e.clientX,y=e.clientY;
    pointer=null;
    if (night) {
      for (const p of points) {
        if (p.star) continue;
        const dx=p.x-x,dy=p.y-y;
        const d=Math.hypot(dx,dy);
        const impulse=820*clamp(1-d/230)/Math.max(1,d);
        p.vx=dx*impulse; p.vy=dy*impulse;
      }
      burst(x,y,84);
    } else {
      const hit=points.findLast(p=>p.alpha>.2 && Math.hypot(x-p.x,y-p.y)<p.size/2+9);
      if (hit) {
        burst(hit.x,hit.y,hit.size*.8+12);
        if (hit.born!==undefined) hit.born=time-6;
        else {
          hit.breeze=false;
          hit.base=height+hit.size;
        }
        hit.alpha=0;
        hit.el.style.opacity=0;
      } else if (points.length<72) {
        for (let i=-1;i<=1;i++) {
          const p=addPoint('bubble',i?24:39,x,y,0,i);
          p.born=time;
          p.el.style.opacity=0;
        }
      }
    }
  });
  const layout=new ResizeObserver(sync);
  [layer,atlas,page].forEach(el=>layout.observe(el));
  const state=new MutationObserver(sync);
  state.observe(root,{attributes:true,attributeFilter:['class']});
  state.observe(atlas,{attributes:true,attributeFilter:['hidden','class']});
  state.observe(dialog,{attributes:true,attributeFilter:['open']});
  state.observe(page,{childList:true});
  addEventListener('topicchange',sync);
  addEventListener('scroll',()=>{pointer=null;if (!active && !atlas.hidden) render(0);},{passive:true});
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  sync();
})();
