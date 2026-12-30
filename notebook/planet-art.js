// Paint each texture once, then keep the transparent bitmap independent
// of any live canvas context as the graph is rebuilt or a tab is restored.
const {planetArt,eclipseArt} = (() => {
  const palettes = [
    ['031847','0d3174','2a63ae','83b6eb','fff7ed'],
    ['8c4731','d58b50','efb577','ffdb9e','fff1c6'],
    ['042942','075060','20888b','8dcbc2','ffefd4'],
    ['271663','6643b9','a073e6','dca7e9','fff0ff'],
    ['832e3a','bf4c3c','ed7954','ffb876','fff1db'],
    ['102e61','346cad','76c0ef','c0deff','ffffff'],
    ['402742','82486d','d9799c','ffc0c1','ffebe1'],
    ['234246','418d81','87b990','cce2a6','feffd9']
  ].map(ramp=>ramp.map(hex=>hex.match(/../g).map(s=>parseInt(s,16))));
  const cache=new Map();
  function texture(canvas,className) {
    const image=new Image(canvas.width,canvas.height);
    image.alt='';
    image.draggable=false;
    image.className=className;
    image.src=canvas.toDataURL();
    return image;
  }
  const table=new Float32Array(65536);
  let seed=7343;
  for (let i=0;i<table.length;i++) table[i]=(seed=seed*16807%2147483647)/2147483647;
  const mix=(a,b,t)=>a+(b-a)*t;
  const smooth=t=>t*t*(3-2*t);
  const sat=x=>Math.min(1,Math.max(x,0));
  function noise(x,y) {
    const u=Math.floor(x),v=Math.floor(y),i=u+v*256;
    const a=smooth(x-u),b=smooth(y-v);
    return mix(mix(table[i&65535],table[(i+1)&65535],a),
               mix(table[(i+256)&65535],table[(i+257)&65535],a),b);
  }
  function clouds(x,y) {
    let total=0,weight=.515;
    for (let i=0;i<5;i++) {
      total+=weight*noise(x,y);
      [x,y]=[1.8*x-y,x+1.8*y];
      weight*=.5;
    }
    return total;
  }
  function sphere(id,colors) {
    const r=104, side=2*r;
    const disk=document.createElement('canvas');
    disk.width=disk.height=side;
    const ctx=disk.getContext('2d',{willReadFrequently:true}),img=ctx.createImageData(side,side);
    const tilt=[.32,-.32,-.47,.16,.6,-.22,.31,-.58][id];
    const ambient=[3,19,38];
    const ca=Math.cos(tilt),sa=Math.sin(tilt);
    for (let i=0;i<side*side;i++) {
      const x=(i%side+.5)/r-1,y=(Math.floor(i/side)+.5)/r-1;
      const dz=1-x*x-y*y;
      if (dz<=0) continue;
      const z=Math.sqrt(dz);
      const u=x*ca+y*sa,v=-x*sa+y*ca;
      const lat=v-.21*z,lon=Math.atan2(u,z);
      const curl=clouds(lon*2+id*31,lat*4+id*17)-.48;
      const band=lat+curl*(id===1 ? .075 : .29);
      const cloud=clouds(lon*3+id*13,band*11);
      let level;
      if (id===1 || id===3 || id===5) {
        level=.32*noise(id,band*64)+.55*noise(id,band*16)+.2*cloud;
      } else {
        level=.23+curl*.69+cloud*.52;
        level+=.5*smooth(sat((cloud-.55)*5));
      }
      const p=sat((level-.5)*1.23+.5)*3.999;
      const lo=colors[Math.floor(p)],hi=colors[Math.floor(p)+1];
      const light=-.69*x-.57*y+.43*z;
      // Soft sky fill reveals the cloud bands without flattening the limb.
      const fill=.16+.065*z;
      const shade=mix(fill,1,Math.pow(sat(light+.075),.79));
      const rim=Math.pow(1-z,3)*(.34+.62*sat(light));
      const shine=Math.pow(sat(light),13)*.13;
      for (let k=0;k<3;k++) {
        const albedo=mix(lo[k],hi[k],p%1);
        img.data[4*i+k]=mix(ambient[k],albedo,shade)+colors[4][k]*(rim+shine);
      }
      img.data[4*i+3]=255*sat(dz*r*.5);
    }
    ctx.putImageData(img,0,0);
    if (id!==1 && id!==6) return disk;
    const art=document.createElement('canvas'),c=art.getContext('2d',{willReadFrequently:true});
    art.width=4*r; art.height=2.5*r;
    c.translate(2*r,1.25*r);
    function rings(start) {
      c.save();c.rotate(tilt);
      for (let i=0;i<72;i++) {
        if (i>=48 && i<53) continue;
        const radius=r*(1.2+i/100);
        c.strokeStyle='rgb('+colors[i%5===0?1:3].join(',')+')';
        c.globalAlpha=(i<12 ? .2 : i<47 ? .74 : .51)*(.57+.43*table[i]);
        c.lineWidth=1.05;
        c.beginPath();c.ellipse(0,0,radius,radius*.25,0,start,start+Math.PI);c.stroke();
      }
      c.restore();
    }
    rings(Math.PI); c.drawImage(disk,-r,-r); rings(0);
    return art;
  }
  function planetArt(index) {
    const id=index%palettes.length;
    if (!cache.has(id)) {
      const canvas=sphere(id,palettes[id]);
      cache.set(id,texture(canvas,canvas.width===canvas.height?'planet':'planet ringed'));
    }
    return cache.get(id);
  }

  // Dawn reflects the sky and the warm horizon in two layers of clouds.
  const dawn={
    shade:[33,56,111], sky:[86,160,225], sunrise:[247,182,122],
    shadowCloud:[114,133,194], ice:[201,233,255], pearl:[255,249,232]
  };
  function paintDawn(pixels,i,x,y,r,sun,disk) {
    const halo=(.12+.62*sun**3)*Math.exp(-7*Math.max(0,r-1))*smooth(sat((1.5-r)*5));
    const alpha=disk+(1-disk)*halo;
    const z=Math.sqrt(sat(1-r*r));
    let veil=0,lit=0,warm=0,rim=0;
    if (disk) {
      // Wrap the streaks around a tilted sphere. A slower current breaks up
      // the fine bands into broad whorls, visible even in the small banner.
      const lon=Math.atan2(.92*x-.39*y,z),lat=.39*x+.92*y-.27*z;
      const drift=clouds(1.65*lon+8,lat*3.5)-.5;
      const flow=lat+.48*drift+.045*Math.sin(4*lon+6*lat);
      const billows=clouds(lon*2.2,flow*8);
      const streaks=noise(lon*2+15,flow*29);
      veil=smooth(sat((.66*billows+.2*streaks+.14*noise(3,flow*10)-.32)*2.8));
      const incidence=-.59*x-.61*y+.53*z+.08*drift;
      lit=smooth(sat((incidence+.68)/1.68));
      warm=smooth(sat((incidence-.28)/.72));
      rim=(1-z)**2.4*(.54+.46*sun);
    }
    for (let k=0;k<3;k++) {
      const clear=mix(mix(dawn.shade[k],dawn.sky[k],lit),dawn.sunrise[k],warm);
      const clouds=mix(mix(dawn.shadowCloud[k],dawn.ice[k],lit),dawn.pearl[k],warm);
      const air=mix(dawn.ice[k],dawn.pearl[k],sun);
      const face=mix(clear,clouds,veil*(.52+.48*lit));
      pixels[i+k]=mix(air,mix(face,air,rim),disk/alpha);
    }
    pixels[i+3]=255*alpha;
  }

  // Leave half a radius of transparent space for the sun grazing the limb.
  function eclipseArt(night) {
    const key=night?'eclipse-night':'eclipse-day';
    if (cache.has(key)) return cache.get(key);
    const radius=128, side=radius*3;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=side;
    const ctx=canvas.getContext('2d',{willReadFrequently:true}),img=ctx.createImageData(side,side);
    for (let i=0;i<side*side;i++) {
      const x=(i%side+.5)/radius-1.5,y=(Math.floor(i/side)+.5)/radius-1.5;
      const r=Math.sqrt(x*x+y*y);
      if (r>=1.5) continue;
      const sun=sat(-.7071*(x+y)/r);
      const disk=sat((1-r)*radius+.5);
      if (!night) {
        paintDawn(img.data,i*4,x,y,r,sun,disk);
        continue;
      }
      const d=Math.abs(1-r);
      const sky=sat((.42*x+.907*y)/r);
      let wisps=0,light=0,litClouds=0,twilight=0;
      if (disk>0) {
        const z=Math.sqrt(sat(1-r*r));
        const u=Math.atan2(x-.28*y,z),v=y+.28*x-.12*z;
        const curl=clouds(u*2.4+8,v*4.6)-.5;
        const band=v+.42*curl;
        const cloud=clouds(u*3,band*17);
        wisps=smooth(sat((cloud-.33)*2))*Math.exp(-10*band*band)*sat(z*2);
        // Let the sunset fade across the cloud deck into cool reflected light.
        const incidence=-.7071*(x+y)-.10*z+.10*curl;
        const diffuse=smooth(sat((incidence+.66)/1.66));
        light=diffuse*(.66+.34*diffuse);
        twilight=4*light*(1-light);
        const ridges=.78*cloud+.22*noise(u*2+15,band*41);
        litClouds=light*smooth(sat((ridges-.27)*2.2));
      }
      // A soft amber corona and a much narrower core, both falling away
      // around the edge. The far side picks up cool light from the lake.
      const haze=Math.exp(-10*d)*sun**4.4+.18*Math.exp(-6*d)*sun*sun;
      const edge=(r-.995)/(.006+.016*sun*sun);
      const core=Math.exp(-edge*edge)*smooth(sat((sun-.08)*1.25));
      const gold=sat(haze+core)*smooth(sat((1.5-r)*6));
      const blue=sky**4*Math.exp(-11*d)*(r<1 ? 1 : .35);
      const alpha=Math.max(disk,gold,blue);
      if (!alpha) continue;
      const face=disk*(1-gold);
      img.data[i*4]=((3+42*wisps+141*light+111*litClouds)*face+255*gold+32*blue)/alpha;
      img.data[i*4+1]=((17+5*y+37*wisps+72*light+126*litClouds+5*twilight)*face+gold*(132+122*core)+58*blue)/alpha;
      img.data[i*4+2]=((39+8*y+34*wisps+21*light+102*litClouds+23*twilight)*face+gold*(57+186*core)+91*blue)/alpha;
      img.data[i*4+3]=255*alpha;
    }
    ctx.putImageData(img,0,0);
    cache.set(key,texture(canvas,'eclipse'));
    return cache.get(key);
  }
  return {planetArt,eclipseArt};
})();
