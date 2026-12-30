// One transparent texture in the plane of the orbits. Projecting the same
// texture on every drag keeps the faintest grains attached to their stars.
function makeStardust(width,night,ringRadius) {
  let seed=8391;
  const random=()=>(seed=seed*16807%2147483647)/2147483647;
  const normal=()=>random()+random()+random()+random()-2;
  const tau=Math.PI*2;
  const map=document.createElement('canvas');
  const side=Math.max(900,Math.min(2048,Math.round(width*2)));
  map.width=map.height=side;
  const c=map.getContext('2d');
  c.scale(side/1600,side/1600);
  c.translate(800,800);
  c.globalCompositeOperation=night?'lighter':'source-over';
  const points=[];
  const colors=night?['#ffb96d','#ffa45a','#ffdebc','#87afff','#7787fa']:
    ['#f7c376','#fff8ca','#fff','#125699','#4479ba'];
  // Painting faint gradients directly stacks their dithering on one pixel
  // grid. Stamp full-opacity gradients at varied scales before projection.
  const mistColors=night?['#3156d4','#5d4dd3','#ae5141']:['#155ca6','#5884db','#fff6ef'];
  const mist=mistColors.map(hue=>{
    const sprite=document.createElement('canvas');
    sprite.width=sprite.height=128;
    const brush=sprite.getContext('2d');
    const gradient=brush.createRadialGradient(64,64,0,64,64,64);
    gradient.addColorStop(0,hue);
    gradient.addColorStop(1,hue+'00');
    brush.fillStyle=gradient;
    brush.fillRect(0,0,128,128);
    return sprite;
  });
  // A closed band rotates without changing its radius. Keep the inner
  // spiral and the diffuse wisps irregular, but centre the core on the orbit.
  function strand(start,arc,radius,drift,grains,closed=false) {
    for (let i=0;i<grains;i++) {
      const t=random(),a=start+t*arc;
      const fade=closed ? .88+.12*Math.cos(3*a) : Math.min(1,t*10,(1-t)*6);
      const spread=i%3===0 ? 87 : closed ? 19 : 24;
      const r=radius+(closed ? 0 : drift*t+9*Math.sin(3*a))+normal()*spread;
      const x=Math.cos(a)*r,y=Math.sin(a)*r;
      if (i%20===0) {
        const radius=24+random()*55;
        c.globalAlpha=.033*fade;
        c.drawImage(mist[i%3],x-radius,y-radius,2*radius,2*radius);
      }
      const sharp=random()**5;
      const size=(.65+sharp*1.86)*(night?1:1.3);
      c.globalAlpha=(.13+random()*.46+sharp*.26)*fade;
      c.fillStyle=colors[Math.floor(random()*colors.length)];
      c.fillRect(x,y,size,size);
      if (i%67===0) points.push({x:x/1600,y:y/1600,phase:random()*tau,fade});
    }
  }
  const orbit=ringRadius*1600;
  strand(0,tau,orbit,0,20800,true);
  strand(2.52,6.65,470,-272,12900);
  strand(.07,3.02,orbit-30,60,4350);

  const sky=Array.from({length:90},()=>({
    x:random(),y:random()*.7,phase:random()*tau
  }));
  const glint=document.createElement('canvas');
  glint.width=glint.height=72;
  const g=glint.getContext('2d');
  const halo=g.createRadialGradient(36,36,0,36,36,36);
  halo.addColorStop(0,'#fff');
  halo.addColorStop(.08,night?'#ffd795':'#fffadd');
  halo.addColorStop(.28,night?'#ff922c70':'#fff9dcaa');
  halo.addColorStop(1,'#ffd39800');
  g.fillStyle=halo;
  g.fillRect(0,0,72,72);
  for (let i=0;i<4;i++) {
    g.translate(36,36);g.rotate(Math.PI/2);g.translate(-36,-36);
    g.beginPath();g.moveTo(34,36);g.lineTo(36,0);g.lineTo(38,36);
    g.fillStyle='#fff7de99';g.fill();
  }

  return (ctx,clock,width,height,cx,cy,u,v)=>{
    ctx.save();
    ctx.fillStyle=night?'#d1e7ff':'#fff';
    for (const p of sky) {
      ctx.globalAlpha=.25+.23*Math.sin(clock+p.phase);
      ctx.fillRect(width*p.x,height*p.y,1.35,1.35);
    }
    ctx.translate(cx,cy);
    const opening=Math.min(1,Math.abs(u[0]*v[1]-u[1]*v[0])/(width*height*.015));
    const rotation=clock*.008,co=Math.cos(rotation),si=Math.sin(rotation);
    ctx.save();
    ctx.transform(u[0],u[1],v[0],v[1],0,0);
    ctx.rotate(rotation);
    ctx.globalAlpha=opening;
    ctx.drawImage(map,-.5,-.5,1,1);
    ctx.restore();
    // Render pinpoints in screen space to keep them round at every tilt.
    for (const [i,p] of points.entries()) {
      const x=p.x*co-p.y*si,y=p.x*si+p.y*co;
      const px=x*u[0]+y*v[0],py=x*u[1]+y*v[1];
      const pulse=.56+.44*Math.sin(clock*1.3+p.phase);
      ctx.globalAlpha=(.42+.58*pulse)*p.fade*(.32+.68*opening);
      if (i%39===0) {
        const r=3.5+pulse*4;
        ctx.drawImage(glint,px-r,py-r,r*2,r*2);
      } else {
        const r=.43+pulse*.85;
        ctx.fillStyle=i%3?'#ffbb79':'#dae3ff';
        ctx.fillRect(px,py,r,r);
      }
    }
    ctx.restore();
  };
}
