// The lit surface is cached separately, so only the flight moves between gestures.
(() => {
  const host = document.getElementById('voyage');
  const canvas = host.querySelector('canvas');
  const raster = canvas.getContext('2d');
  const airway = document.getElementById('airway');
  const ctx = airway.getContext('2d');
  const slider = document.getElementById('flight-position');
  const timeline = slider.parentElement;
  const readout = document.getElementById('flight-tip');
  const toggle = document.getElementById('pause-flight');
  const routeToggle = document.getElementById('route-toggle');
  const search = document.querySelector('dialog');
  const expanded = () => document.body.classList.contains('flight');
  const page = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => reduced.matches || page.classList.contains('still');

  const mark = document.querySelector('#waypoint-heading .wp-wordmark');
  function flyButterfly() {
    if (!still() && !expanded()) mark.classList.add('flying');
  }
  function finishFlight(event) {
    if (event.animationName === 'butterfly-loop') mark.classList.remove('flying');
  }
  mark.addEventListener('animationend', finishFlight);
  mark.addEventListener('animationcancel', finishFlight);
  mark.addEventListener('pointerenter', flyButterfly);
  mark.addEventListener('click', flyButterfly);
  flyButterfly();

  const night = () => page.classList.contains('night');
  const pi = Math.PI, rad = pi / 180, tau = 2 * pi;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const smooth = t => t * t * (3 - 2 * t);
  const wrap = a => a - tau * Math.floor((a + pi) / tau);
  const yieldToPage = () => window.scheduler?.yield?.() ?? new Promise(resolve => setTimeout(resolve,0));
  const toPoint = (name, english, timeZone, lon, lat) => {
    const u = lon * rad, v = lat * rad;
    return { name, english, timeZone, x:Math.cos(v) * Math.sin(u), y:Math.sin(v), z:Math.cos(v) * Math.cos(u) };
  };
  // The camera looks slightly to one side of the great circle to reveal the arc.
  const routes = [
    [toPoint('上海','Shanghai','Asia/Shanghai',121.47,31.23), toPoint('悉尼','Sydney','Australia/Sydney',151.21,-33.87), 117, 9],
    [toPoint('东京','Tokyo','Asia/Tokyo',139.69,35.68), toPoint('新加坡','Singapore','Asia/Singapore',103.85,1.29), 130, 2],
    [toPoint('开罗','Cairo','Africa/Cairo',31.24,30.04), toPoint('开普敦','Cape Town','Africa/Johannesburg',18.42,-33.92), 5, 6],
    [toPoint('巴黎','Paris','Europe/Paris',2.35,48.86), toPoint('纽约','New York','America/New_York',-74.01,40.71), -32, 25],
    [toPoint('旧金山','San Francisco','America/Los_Angeles',-122.42,37.77), toPoint('东京','Tokyo','Asia/Tokyo',139.69,35.68), -171, 18]
  ].map(([from,to,x,y]) => {
    const angle = Math.acos(from.x*to.x + from.y*to.y + from.z*to.z);
    return {from, to, angle, km:Math.round(6371*angle), lon:x*rad, lat:y*rad};
  });
  let chosen = 0, route = routes[0], lon = route.lon, lat = route.lat;
  let width = 0, radius = 0, frame = 0, lastTick = 0, phase = .41;
  let texture, mapWidth, mapHeight, visible = false, dirty = true;
  let drag, turn, velocity = 0, resizing = false, settleTimer, revision = 0;

  let playback = null, scrub = false, clockTimer, lastReadout = '';
  const flying = () => playback ?? !still();
  const duration = .94;
  const progress = () => Math.min(phase/duration,1);

  function syncFlight() {
    clearTimeout(clockTimer);
    if (document.hidden || document.getElementById('landing').hidden) return;
    const now = new Date();
    function showTime(selector,city,compactId) {
      const group = document.querySelector('.city-time'+selector);
      const zone = {timeZone:city.timeZone};
      const local = now.toLocaleTimeString('zh-CN',{...zone,hourCycle:'h23',hour:'2-digit',minute:'2-digit'});
      const date = now.toLocaleDateString('zh-CN',{...zone,month:'long',day:'numeric',weekday:'short'});
      const compact = document.getElementById(compactId);
      compact.dateTime = now.toISOString();
      compact.textContent = local;
      compact.title = city.name+'当地时间 '+date+' '+local;
      if (!expanded()) return;
      group.querySelector('strong').textContent = city.name;
      group.querySelector('span').textContent = city.english;
      const time = group.querySelector('time');
      time.dateTime = now.toISOString();
      time.textContent = local;
      group.querySelector('small').textContent = date;
    }
    showTime('.origin',route.from,'departure-time');
    showTime('.destination',route.to,'arrival-time');
    const recenter = document.getElementById('recenter');
    if (expanded()) recenter.removeAttribute('aria-description');
    else recenter.setAttribute('aria-description',document.getElementById('departure-time').title+'，'+document.getElementById('arrival-time').title);
    clockTimer = setTimeout(syncFlight,60030-now.getTime()%60000);
  }
  function syncPlayback() {
    const playing = flying();
    const label = playing?'暂停飞行':'继续飞行';
    for (const button of [toggle,routeToggle]) {
      button.querySelector('use').setAttribute('href',playing?'#pause':'#listen');
      button.title = label;
      button.setAttribute('aria-label',label);
    }
    toggle.querySelector('span').textContent = label;
    requestDraw();
  }
  function syncProgress() {
    const value = Math.round(progress()*1000);
    if (Number(slider.value)!==value) slider.value = value;
    timeline.style.setProperty('--distance-flown',value/10+'%');
    const percent = Math.round(value/10)+'%';
    if (scrub || document.activeElement===slider) {
      const done = Math.round(route.km*value/1000);
      const text = '已飞 '+done.toLocaleString('en-US')+' km · '+percent;
      if (readout.textContent!==text) readout.textContent = text;
    }
    if (lastReadout!==percent) {
      slider.setAttribute('aria-valuetext',percent);
      lastReadout = percent;
    }
  }
  function addStars() {
    const sky = document.createElement('canvas');
    sky.width = 1800;
    sky.height = 1350;
    const g = sky.getContext('2d');
    let seed = 1713;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 1450; i++) {
      const s = rand() ** 6;
      g.globalAlpha = (.15 + rand() * .65) * (.42 + .58*s);
      g.fillStyle = i % 5 ? '#d9eaff' : '#ffdfbe';
      g.beginPath();
      g.arc(rand()*sky.width,rand()*sky.height,.44 + s*1.1,0,tau);
      g.fill();
    }
    sky.toBlob(blob => {
      if (blob) host.closest('.exhibit').style.setProperty('--stars','url(' + URL.createObjectURL(blob) + ')');
    });
  }

  // Load only near the exhibit. Embedded maps keep local file previews origin-clean.
  async function getMaps() {
    const script = document.createElement('script');
    script.src = 'notebook/earth-data.js';
    await new Promise((resolve, reject) => {
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
    script.remove();
    const maps = window.voyageMaps;
    delete window.voyageMaps;
    const scratch = document.createElement('canvas');
    const g = scratch.getContext('2d',{willReadFrequently:true});
    async function readMap(src) {
      const img = new Image();
      img.src = src;
      await img.decode();
      if (!mapWidth) {
        mapWidth = scratch.width = img.naturalWidth;
        mapHeight = scratch.height = img.naturalHeight;
      }
      g.drawImage(img,0,0,mapWidth,mapHeight);
      return g.getImageData(0,0,mapWidth,mapHeight).data;
    }
    // Pack terrain, cloud cover and artificial light into one set of samples.
    const pixels = await readMap(maps.day);
    const clouds = await readMap(maps.clouds);
    const lights = await readMap(maps.lights);
    for (let i = 0; i < pixels.length; i += 4) {
      const c = clamp((clouds[i] - 7) / 235);
      const red = pixels[i], green = pixels[i+1], blue = pixels[i+2];
      const water = clamp((blue - red) / 25);
      const land = red*.43 + green*.48 + blue*.09;
      pixels[i] = (land*.96 + 9 - water*10) * (1-c) + 248*c;
      pixels[i+1] = (land*.94 + 19 + water*11) * (1-c) + 251*c;
      pixels[i+2] = (land*.86 + 27 + water*50) * (1-c) + 254*c;
      pixels[i+3] = Math.max(0,lights[i]-46) * 1.25 * (1-.35*c);
      if ((i+4) % (mapWidth*320) === 0) await yieldToPage();
    }
    scratch.width = 0;
    texture = pixels;
  }

  // Inverse orthographic projection. Use a small interactive buffer during turns
  // and supersample the resting view, including both sides of the date line.
  async function drawEarth(size,refine,id) {
    const image = raster.createImageData(size,size);
    const out = image.data, half = size/2, inv = 1/half;
    const sin = Math.sin(lat), cos = Math.cos(lat), center = .5 + lon/tau;
    const pixels = texture, w = mapWidth, h = mapHeight;
    const daylight = !night();
    // Screen coordinates have +Y up. Keep the light fixed as the globe turns.
    const lightX = daylight ? .7071 : -.7071;
    // More side light in daytime reveals the shadow on the lower-left hemisphere.
    const side = daylight ? .93 : .89;
    const tilt = daylight ? .37 : -.46;
    for (let row = 0; row < size; row++) {
      const y = (half - row - .5)*inv, yy = 1-y*y;
      const offset = Math.max(0, Math.floor(half - half*Math.sqrt(yy)));
      for (let col = offset; col < size-offset; col++) {
        const x = (col+.5-half)*inv, zz = yy - x*x;
        if (zz <= 0) continue;
        const z = Math.sqrt(zz);
        const u = center + Math.atan2(x,z*cos-y*sin)/tau;
        const v = .5 - Math.asin(clamp(y*cos+z*sin,-1,1))/pi;
        const fx = (u - Math.floor(u))*w, fy = Math.min(h-1.001,v*h);
        const ix = fx|0, iy = fy|0;
        const a = (iy*w+ix)*4, b = ix===w-1 ? a-(w-1)*4 : a+4;
        const c = a+4*w, d = b+4*w;
        const dx = fx-ix, dy = fy-iy;
        const ka = (1-dx)*(1-dy), kb = dx*(1-dy), kc = (1-dx)*dy, kd = dx*dy;
        const r = pixels[a]*ka+pixels[b]*kb+pixels[c]*kc+pixels[d]*kd;
        const g = pixels[a+1]*ka+pixels[b+1]*kb+pixels[c+1]*kc+pixels[d+1]*kd;
        const bl = pixels[a+2]*ka+pixels[b+2]*kb+pixels[c+2]*kc+pixels[d+2]*kd;
        const city = pixels[a+3]*ka+pixels[b+3]*kb+pixels[c+3]*kc+pixels[d+3]*kd;

        // Soft twilight, amber city emission and forward scattering at the sunlit rim.
        const facing = .7071*y + lightX*x;
        const sun = facing*side + tilt*z;
        const day = daylight ? smooth(clamp((sun+.32)/.68)) : smooth(clamp((sun+.21)*2.35));
        const exposure = day*(.32 + .74*Math.sqrt(Math.max(0,sun)));
        const twilight = day*(1-day)*4;
        const shadow = clamp(1+sun*1.1);
        // Lift faint lights more than the bright city centers to preserve their amber tones.
        const lit = city*(1-day)*(2.55-.002*city)*(.5+.5*z);
        const edge = 1-z, air = edge*edge*edge;
        const haze = (daylight ? .55 : 1)*air*clamp(.32+facing*.9,.055);
        const rim = (daylight ? .32 : 1)*air*air*clamp(.47+facing*1.4);
        const facing4 = facing > 0 ? facing*facing*facing*facing : 0;
        const warm = daylight ? 0 : facing4*facing4 * air;
        const j = (row*size+col)*4;
        const moonlight = .073*r*(1-day)*z;
        out[j] = 2 + r*(.034+.061*shadow + exposure) + twilight*11 + moonlight*.86 + lit*1.22 + haze*29 + rim*156 + warm*112;
        out[j+1] = 5 + g*(.058+.083*shadow + exposure) + twilight*13 + moonlight + lit*.77 + haze*92 + rim*145 + warm*35;
        out[j+2] = 12 + bl*(.109+.115*shadow + exposure) + twilight*24 + moonlight*1.4 + lit*.35 + haze*170 + rim*105;
        if (daylight) {
          // Keep a little sky reflection in the shade without washing out the terminator.
          const sky = .26 + .12*(1-day);
          out[j] += sky*13;
          out[j+1] += sky*34 + day*13;
          out[j+2] += sky*56 + day*15;
          // Lift sunlit colors, tapering off toward white to preserve cloud detail.
          if (sun > 0) {
            const gain = .32*smooth(sun)/255;
            for (let k = j; k < j+3; k++) {
              out[k] += gain*out[k]*(255-out[k]);
            }
          }
        }
        out[j+3] = 255*clamp(zz*size*.36);
      }
      // A gesture can interrupt the high-resolution pass without waiting for all the rows.
      if (refine && row%48===0) {
        await yieldToPage();
        if (revision!==id || dirty) return;
      }
    }
    if (canvas.width !== size || canvas.height !== size) canvas.width = canvas.height = size;
    raster.putImageData(image,0,0);
  }

  function drawFlight({from,to,angle},position,fade) {
    if (fade<=0) return;
    const daylight = !night();
    const sinLon = Math.sin(lon), cosLon = Math.cos(lon);
    const sinLat = Math.sin(lat), cosLat = Math.cos(lat);
    const mid = width/2;
    const scale = clamp(radius/235,.78,1.25);
    function project(t) {
      const height = 1 + .27 * Math.sin(pi*t);
      const k = height/Math.sin(angle);
      const a = Math.sin((1-t)*angle)*k, b = Math.sin(t*angle)*k;
      const u = from.x*a + to.x*b, v = from.y*a + to.y*b, w = from.z*a + to.z*b;
      const meridian = u*sinLon + w*cosLon;
      const x = u*cosLon - w*sinLon;
      const y = v*cosLat - meridian*sinLat;
      const z = v*sinLat + meridian*cosLat;
      return { x:mid+radius*x, y:mid-radius*y, visible:z>0 || x*x+y*y>1 };
    }
    function line(start,end) {
      let visible = false;
      ctx.beginPath();
      for (let i=0; i<=90; i++) {
        const p = project(start+(end-start)*i/90);
        if (p.visible) {
          if (visible) ctx.lineTo(p.x,p.y);
          else ctx.moveTo(p.x,p.y);
        }
        visible = p.visible;
      }
      if (daylight) {
        // Keep the fine flight path legible over white clouds and ice.
        ctx.save();
        ctx.strokeStyle = '#042652a8';
        ctx.lineWidth += 1.7*scale;
        ctx.shadowBlur = 0;
        ctx.stroke();
        ctx.restore();
      }
      ctx.stroke();
    }
    function beacon(p) {
      if (!p.visible) return;
      ctx.save();
      ctx.translate(p.x,p.y);
      ctx.scale(scale,scale);
      if (daylight) {
        ctx.beginPath();
        ctx.arc(0,0,4.5,0,tau);
        ctx.fillStyle = '#f8b656';
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.8;
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        return;
      }
      const halo = ctx.createRadialGradient(0,0,0,0,0,18);
      halo.addColorStop(0,'#fff7dbe0');
      halo.addColorStop(.35,'#ffb46462');
      halo.addColorStop(1,'#ff974400');
      ctx.fillStyle = halo;
      ctx.fillRect(-18,-18,36,36);
      ctx.beginPath();
      ctx.arc(0,0,7.1,0,tau);
      ctx.strokeStyle = '#ffe5bcb3';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0,0,3.3,0,tau);
      ctx.fillStyle = '#fff9e6';
      ctx.fill();
      ctx.restore();
    }
    // The trail is tied to flight progress, including manual scrubbing and pause.
    function trail(t) {
      const glow = smooth(clamp((1-t)*10));
      for (let i=0;i<19;i++) {
        const age = (t*8+i/19)%1;
        const back = t-.022-age*.16;
        if (back<=0) continue;
        const p = project(back);
        if (!p.visible) continue;
        const spread = (2+age*6)*scale;
        ctx.globalAlpha = fade*glow*(1-age)*.9;
        ctx.fillStyle = i%3?'#ffdc93':'#eefaff';
        ctx.beginPath();
        ctx.arc(p.x+spread*Math.cos(i*11),p.y+spread*Math.sin(i*7),scale*(1.35-age*.85),0,tau);
        ctx.fill();
      }
    }
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.3*scale;
    ctx.strokeStyle = daylight ? '#fff' : '#fff6e3c7';
    ctx.shadowColor = '#091121d9';
    ctx.shadowBlur = 4;
    ctx.setLineDash([1.6*scale,5*scale]);
    ctx.globalAlpha = fade;
    const progress = Math.min(position/duration,1);
    const opacity = smooth(clamp((1-position)/(1-duration)));
    line(progress*opacity,1);
    ctx.setLineDash([]);
    ctx.strokeStyle = daylight ? '#ffda84' : '#ffe2ac';
    ctx.lineWidth = 1.4*scale;
    ctx.globalAlpha = opacity*fade;
    line(0,progress);
    ctx.globalAlpha = fade;
    ctx.shadowBlur = 0;
    beacon(project(0));
    beacon(project(1));
    if (expanded()) trail(progress);
    const p = project(progress), next = project(progress+.001);
    if (p.visible) {
      ctx.globalAlpha = fade*smooth(clamp(Math.min(progress,1-progress)*14));
      ctx.translate(p.x,p.y);
      ctx.rotate(Math.atan2(next.y-p.y,next.x-p.x));
      ctx.scale(scale,scale);
      ctx.beginPath();
      ctx.moveTo(13,0);
      ctx.quadraticCurveTo(12,-2,8,-2);
      for (const [x,y] of [[3,-2],[-3,-11],[-5,-11],[-2,-2],[-9,-1.4],[-11,-4.5],[-12.5,-4.5],[-12,0],[-12.5,4.5],[-11,4.5],[-9,1.4],[-2,2],[-5,11],[-3,11],[3,2],[8,2]]) ctx.lineTo(x,y);
      ctx.quadraticCurveTo(12,2,13,0);
      ctx.fillStyle = '#fffdf5';
      ctx.shadowColor = '#001330';
      ctx.shadowBlur = 6;
      if (daylight) {
        ctx.strokeStyle = '#113762bf';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
      ctx.fill();
    }
    ctx.restore();
  }

  function requestDraw() {
    if (!frame && visible && texture && width && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function tick(now) {
    frame = 0;
    if (!visible || document.hidden || !width) return;
    const paused = !flying() || search.open || scrub;
    const elapsed = clamp(now-lastTick,0,60);
    if (!dirty && !paused && elapsed<30 && !turn && !velocity) {
      requestDraw();
      return;
    }
    lastTick = now;
    let fade = 1;
    if (turn) {
      const t = still() ? 1 : clamp((now-turn.start)/turn.duration);
      if (turn.previous) {
        fade = t<.23 ? 1-smooth(t/.23) : smooth(clamp((t-.57)/.43));
        turn.leaving = t<.23;
      }
      lon = wrap(turn.lon + turn.dx*smooth(t));
      lat = turn.lat + turn.dy*smooth(t);
      if (t===1) turn = null;
      dirty = true;
    }
    if (velocity) {
      lon = wrap(lon + velocity*elapsed);
      velocity *= Math.exp(-elapsed/160);
      if (still() || Math.abs(velocity)<.00009) velocity = 0;
      dirty = true;
    }
    if (dirty) {
      dirty = false;
      const preview = Math.min(410,Math.ceil(radius*2));
      drawEarth(preview,false,++revision);
      if (!turn && !velocity && !drag?.moved && !resizing) {
        drawEarth(Math.min(1440,Math.round(width*clamp(devicePixelRatio*1.12,1.68,2.2))),true,revision);
      }
    }
    if (!paused && !turn && !drag?.moved) phase = (phase + elapsed/14500) % 1;
    // Flight arcs rise above the earth. The overscan prevents cuts at the limb.
    ctx.clearRect(-width*.17,-width*.17,width*1.34,width*1.34);
    if (turn?.leaving) drawFlight(turn.previous,turn.position,fade);
    else drawFlight(route,phase,fade);
    if (expanded()) syncProgress();
    if ((!paused && !drag?.moved) || turn || velocity) requestDraw();
  }
  function invalidate() {
    dirty = true;
    requestDraw();
  }
  function resize() {
    width = host.clientWidth;
    if (!width) return;
    radius = width*.45;
    const size = Math.round(width*1.32*clamp(devicePixelRatio,1.5,2));
    airway.width = airway.height = size;
    ctx.setTransform(size/(width*1.32),0,0,size/(width*1.32),0,0);
    ctx.translate(width*.16,width*.16);
    resizing = true;
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => { resizing = false; invalidate(); },140);
    invalidate();
  }

  function showRoute(step=0) {
    const previous = step ? route : null, position = phase;
    chosen = (chosen+step+routes.length)%routes.length;
    route = routes[chosen];
    const km = route.km.toLocaleString('en-US');
    document.getElementById('departure').textContent = route.from.name;
    document.getElementById('arrival').textContent = route.to.name;
    document.getElementById('distance').textContent = km+' km';
    document.getElementById('recenter').setAttribute('aria-label',
      '回到'+route.from.name+'至'+route.to.name+'的航线，球面距离约'+km+'公里');
    velocity = 0;
    const dx = wrap(route.lon-lon), dy = route.lat-lat;
    const alreadyHere = Math.abs(dx)+Math.abs(dy)<.001;
    if (!step && alreadyHere && texture) return;
    turn = alreadyHere ? null :
      {lon,lat,dx,dy,start:performance.now(),previous,position,duration:560+220*Math.abs(dx)};
    if (step) phase = flying() && !still() ? .09 : .41;
    syncFlight();
    invalidate();
  }
  for (const button of document.querySelectorAll('.itinerary [data-step]')) {
    button.onclick = () => showRoute(Number(button.dataset.step));
  }
  document.getElementById('recenter').onclick = () => showRoute();
  canvas.ondblclick = () => showRoute();
  document.getElementById('locate-flight').onclick = () => showRoute();
  toggle.onclick = routeToggle.onclick = () => {
    playback = !flying();
    if (playback && phase>=duration) phase = 0;
    syncPlayback();
  };
  slider.onfocus = syncProgress;
  slider.oninput = () => {
    phase = Number(slider.value)/1000*duration;
    if (!scrub) playback = false;
    syncProgress();
    if (scrub) requestDraw();
    else syncPlayback();
  };
  slider.onpointerdown = e => {
    if (!e.isPrimary || e.button!==0) return;
    scrub = true;
    timeline.classList.add('scrubbing');
    syncProgress();
    slider.setPointerCapture(e.pointerId);
  };
  slider.onlostpointercapture = () => {
    scrub = false;
    timeline.classList.remove('scrubbing');
    requestDraw();
  };
  const leave = document.getElementById('leave-flight');
  leave.onclick = e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    location.replace('#waypoint');
  };
  document.addEventListener('keydown',e => {
    if (!expanded() || e.defaultPrevented || search.open) return;
    if (e.key==='Escape') leave.click();
  });
  let starsReady = false;
  function syncMode() {
    if (expanded() && !starsReady) {
      addStars();
      starsReady = true;
    }
    syncFlight();
    syncPlayback();
  }
  window.addEventListener('hashchange',syncMode);
  canvas.addEventListener('pointerdown',e => {
    if (!e.isPrimary || e.button!==0) return;
    canvas.setPointerCapture(e.pointerId);
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,v:0,moved:false};
  });
  canvas.addEventListener('pointermove',e => {
    if (!drag || drag.id!==e.pointerId) return;
    const x = drag.x-e.clientX, y = e.clientY-drag.y;
    if (!drag.moved) {
      if (Math.hypot(x,y)<5) return;
      if (!expanded() && e.pointerType==='touch' && Math.abs(y)>Math.abs(x)) return;
      drag.moved = true;
      turn = null;
      velocity = 0;
    }
    const dx = x*1.16/radius;
    lon = wrap(lon + dx);
    lat = clamp(lat + y/radius,-1.39,1.39);
    drag.v = .5*drag.v + .5*dx/Math.max(10,e.timeStamp-drag.time);
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.time = e.timeStamp;
    invalidate();
  });
  function release(e) {
    if (!drag || drag.id!==e.pointerId) return;
    const moved = drag.moved;
    if (moved && e.type==='pointerup' && !still() && e.timeStamp-drag.time<80) {
      velocity = clamp(drag.v,-.0038,.0038);
    }
    drag = null;
    if (moved) invalidate();
    else requestDraw();
  }
  canvas.addEventListener('pointerup',release);
  canvas.addEventListener('pointercancel',release);
  canvas.addEventListener('lostpointercapture',release);
  canvas.onkeydown = e => {
    if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    const direction = {ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
    if (e.key==='Home') showRoute();
    else if (direction) {
      turn = null;
      velocity = 0;
      lon = wrap(lon+direction[0]*.18);
      lat = clamp(lat+direction[1]*.18,-1.39,1.39);
      invalidate();
    } else return;
    e.preventDefault();
  };
  showRoute();
  syncMode();
  new ResizeObserver(resize).observe(host);
  let motionWasOff = still();
  new MutationObserver(() => {
    if (motionWasOff!==still()) playback = null;
    motionWasOff = still();
    if (motionWasOff) mark.classList.remove('flying');
    syncPlayback();
    invalidate();
  }).observe(page,{attributes:true,attributeFilter:['class']});
  new MutationObserver(requestDraw).observe(search,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',syncMode);
  reduced.addEventListener('change',() => {
    if (still()) mark.classList.remove('flying');
    playback = null;
    syncPlayback();
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    requestDraw();
  }).observe(host);
  const loader = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    loader.disconnect();
    getMaps().then(() => {
      host.classList.add('ready');
      invalidate();
    }).catch(() => {
      const message = document.createElement('p');
      message.setAttribute('role','status');
      message.textContent = '地球贴图加载失败，请刷新页面重试。';
      host.closest('.globe').hidden = true;
      host.closest('.spread').append(message);
      document.querySelectorAll('.flight-tools button').forEach(button => { button.hidden=true; });
    });
  },{rootMargin:'175px 0px'});
  loader.observe(host);
})();
