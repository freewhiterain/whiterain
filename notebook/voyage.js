(() => {
  const host = document.getElementById('voyage');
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

  const rad = Math.PI / 180;
  const toPoint = (name, english, timeZone, lon, lat) => {
    const u = lon * rad, v = lat * rad;
    return { name, english, timeZone, x:Math.cos(v) * Math.sin(u), y:Math.sin(v), z:Math.cos(v) * Math.cos(u) };
  };
  const routes = [
    [toPoint('上海','Shanghai','Asia/Shanghai',121.47,31.23), toPoint('悉尼','Sydney','Australia/Sydney',151.21,-33.87)],
    [toPoint('东京','Tokyo','Asia/Tokyo',139.69,35.68), toPoint('新加坡','Singapore','Asia/Singapore',103.85,1.29)],
    [toPoint('开罗','Cairo','Africa/Cairo',31.24,30.04), toPoint('开普敦','Cape Town','Africa/Johannesburg',18.42,-33.92)],
    [toPoint('巴黎','Paris','Europe/Paris',2.35,48.86), toPoint('纽约','New York','America/New_York',-74.01,40.71)],
    [toPoint('旧金山','San Francisco','America/Los_Angeles',-122.42,37.77), toPoint('东京','Tokyo','Asia/Tokyo',139.69,35.68)]
  ].map(([from,to]) => {
    const angle = Math.acos(from.x*to.x + from.y*to.y + from.z*to.z);
    return {from, to, km:Math.round(6371*angle)};
  });
  let chosen = 0, route = routes[0], phase = .44;
  let frame = 0, lastTick = 0, visible = false;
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
  // The jet and both vapour trails share one coordinate system, including while scrubbing.
  function requestDraw() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function tick(now) {
    frame = 0;
    const moving = visible && flying() && !search.open && !scrub && !document.hidden;
    if (moving) phase = (phase + Math.min(60, now-lastTick)/30000) % 1;
    lastTick = now;
    const t = progress();
    const wave = Math.sin(phase * Math.PI * 4);
    const x = expanded() ? (t-.5)*15 : -5*Math.cos(phase*Math.PI*2);
    host.style.transform = 'translate(' + x + '%, ' + (wave*2.1-x*.68) + '%) rotate(' + (wave*1.4-3) + 'deg)';
    host.style.opacity = expanded() && moving ? Math.min(1, .25 + t*18, (1-phase)/(1-duration)) : 1;
    if (expanded()) syncProgress();
    if (moving) requestDraw();
  }

  function showRoute(step=0) {
    chosen = (chosen+step+routes.length)%routes.length;
    route = routes[chosen];
    const km = route.km.toLocaleString('en-US');
    document.getElementById('departure').textContent = route.from.name;
    document.getElementById('arrival').textContent = route.to.name;
    document.getElementById('distance').textContent = km+' km';
    document.getElementById('recenter').setAttribute('aria-label',
      '重新飞行，从'+route.from.name+'至'+route.to.name+'，距离约'+km+'公里');
    phase = step && flying() ? .035 : .41;
    if (step && !still()) host.animate([
      {translate:"-5% 5%", opacity:.3}, {translate:"0 0", opacity:1}
    ], {duration:850, easing:"ease-out"});
    syncFlight();
    requestDraw();
  }
  for (const button of document.querySelectorAll('.itinerary [data-step]')) {
    button.onclick = () => showRoute(Number(button.dataset.step));
  }
  document.getElementById('recenter').onclick = () => showRoute();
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
  function syncMode() {
    syncFlight();
    syncPlayback();
  }
  window.addEventListener('hashchange',syncMode);
  let motionWasOff = still();
  new MutationObserver(() => {
    if (motionWasOff!==still()) playback = null;
    motionWasOff = still();
    if (motionWasOff) mark.classList.remove('flying');
    syncPlayback();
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
  showRoute();
  syncPlayback();
})();
