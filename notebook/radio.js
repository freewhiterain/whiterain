// Two independent tracks. Same-document navigation leaves the audio elements intact.
(() => {
  const box = $('#radio'), panel = $('#radio-panel'), opener = $('#radio-open');
  const play = $('#radio-play'), quick = $('#radio-start'), seek = $('#scrub');
  const message = $('#radio-status');
  const piano = new Audio(), sea = new Audio();
  const tracks = {
    moon: ['月落潮汐','夜曲 · 轻钢琴','Moonlit Tide'],
    sun: ['晴窗来信','晨曲 · 轻钢琴','Morning Letter']
  };
  const preferred = () => isNight() ? 'moon' : 'sun';
  let track = preferred(), chosen = false;
  let playing = false, revision = 0;
  let resumeAt = null;
  for (const audio of [piano,sea]) {
    audio.loop = true;
    audio.preload = 'none';
  }

  function caption() {
    box.dataset.track = track;
    $('#radio-name').textContent = tracks[track][2];
    $('#radio-hint').textContent = !playing ? '点击封面播放'
      : piano.muted ? (sea.muted ? '已静音' : '正在听海')
      : '播放中 · '+tracks[track][0];
  }
  function level(audio, slider) {
    const key = 'coast-'+slider.id;
    try {
      const saved = localStorage.getItem(key);
      if (saved!==null) slider.value = saved;
    } catch {}
    function apply() {
      audio.volume = slider.valueAsNumber/100;
      audio.muted = slider.valueAsNumber===0;
      slider.nextElementSibling.value = slider.value+'%';
      slider.style.setProperty('--level',slider.value+'%');
      slider.setAttribute('aria-valuetext',slider.value+'%');
      if (playing) message.textContent = sea.muted && piano.muted ? '琴声和海浪都已静音。' : '';
      caption();
    }
    slider.oninput = apply;
    slider.onchange = () => { try { localStorage.setItem(key,slider.value); } catch {} };
    apply();
  }
  level(piano,$('#piano-level'));
  level(sea,$('#sea-level'));

  const clock = n => Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
  function time() {
    const ready = Number.isFinite(piano.duration) && piano.duration>0;
    seek.disabled = !ready;
    seek.value = ready ? piano.currentTime/piano.duration*1000 : 0;
    seek.setAttribute('aria-valuetext',clock(piano.currentTime));
    $('.waveform').style.setProperty('--position',seek.value/10+'%');
    $('#elapsed').textContent = clock(piano.currentTime);
    $('#duration').textContent = ready ? clock(piano.duration) : '–:––';
  }
  piano.ontimeupdate = piano.ondurationchange = piano.onloadedmetadata = time;
  seek.oninput = () => { piano.currentTime = seek.value*piano.duration/1000; time(); };
  // Static servers without HTTP Range support report zero seekable seconds.
  // Keep at most two small, seekable music blobs for the lifetime of this page.
  const sources = new Map();
  function source(name) {
    const path = 'notebook/audio/'+name+'.mp3';
    if (location.protocol==='file:') return path;
    if (!sources.has(name)) {
      const download = fetch(path).then(response => {
        if (!response.ok) throw new Error(response.status);
        return response.blob();
      }).then(blob => URL.createObjectURL(blob)).catch(() => {
        sources.delete(name);
        return path;
      });
      sources.set(name,download);
    }
    return sources.get(name);
  }
  async function loadTrack() {
    const selected = track;
    caption();
    panel.dataset.track = track;
    $('#track-name').textContent = tracks[track][0];
    $('#track-info').textContent = tracks[track][1];
    $('.bars').innerHTML = window.coastPeaks[track].map(n => '<i style="height:'+n+'%"></i>').join('');
    const src = await source(selected);
    if (track!==selected) return;
    if (piano.src!==new URL(src,document.baseURI).href) piano.src = src;
    if (resumeAt!==null) {
      piano.currentTime = resumeAt;
      resumeAt = null;
    }
    time();
  }
  function setPanel(open, focus=false) {
    panel.hidden = !open;
    opener.setAttribute('aria-expanded',open);
    opener.setAttribute('aria-label',open?'收起海岸电台':'打开海岸电台');
    if (open) {
      loadTrack();
      piano.preload = 'metadata';
      time();
    }
    if (focus) (open ? play : opener).focus({preventScroll:true});
  }
  function transport(active) {
    playing = active;
    panel.classList.toggle('playing',active);
    box.classList.toggle('playing',active);
    for (const btn of [quick,play]) {
      btn.title = active ? '暂停轻音乐' : '播放轻音乐';
      btn.setAttribute('aria-label',btn.title);
      btn.innerHTML = icon(active?'pause':'listen');
    }
    caption();
  }
  function stop() {
    revision++;
    transport(false);
    piano.pause();
    sea.pause();
  }
  async function start(resuming=false) {
    chosen = true;
    const token = ++revision;
    if (!sea.src) sea.src = 'notebook/audio/sea.mp3';
    message.textContent = sea.muted && piano.muted ? '琴声和海浪都已静音。' : '';
    transport(true);
    await loadTrack();
    if (token!==revision) return;
    Promise.all([piano.play(),sea.play()]).catch(() => {
      if (token!==revision) return;
      stop();
      if (resuming) {
        $('#radio-hint').textContent = '点击封面继续播放';
        return;
      }
      message.textContent = '声音加载失败，请再点一次播放。';
      setPanel(true);
    });
  }
  // Also stop the ocean when paused by a headset or the operating system.
  piano.onpause = () => { if (playing && piano.paused) stop(); };
  play.onclick = quick.onclick = () => playing ? stop() : start();
  $('#radio-next').onclick = () => {
    chosen = true;
    resumeAt = null;
    track = track==='sun'?'moon':'sun';
    if (playing) start();
    else loadTrack();
  };
  $('#theme').addEventListener('click',() => {
    if (chosen) return;
    track = preferred();
    caption();
    if (!panel.hidden) loadTrack();
  });
  opener.onclick = event => setPanel(panel.hidden,event.detail===0);
  $('#radio-close').onclick = () => setPanel(false,true);
  document.addEventListener('pointerdown',event => {
    if (!panel.hidden && !panel.contains(event.target) && !box.contains(event.target)) setPanel(false);
  });
  document.addEventListener('keydown',event => {
    if (event.key==='Escape' && !panel.hidden) {
      event.preventDefault();
      setPanel(false,true);
    }
  });
  document.addEventListener('focusin',event => {
    if (!panel.hidden && !panel.contains(event.target) && !box.contains(event.target)) setPanel(false);
  });
  window.addEventListener('hashchange',() => setPanel(false));

  // A one-use handoff for this tab, written only as the old document leaves.
  // A new tab or a direct visit should never inherit permission to play.
  const handoff = 'coast-radio-handoff';
  const pages = new Set(['.','index.html','projects.html','waypoint.html','lockoffer.html','space.html','notes.html']
    .map(name => new URL(name,location.href).href));
  const path = url => url.split(/[?#]/,1)[0];
  let destination = '';
  window.navigation?.addEventListener('navigate',event => {
    destination = event.navigationType==='reload' || event.destination.sameDocument
      ? '' : path(event.destination.url);
  });
  // Opaque file origins and older browsers may only provide the anchor click.
  document.addEventListener('click',event => {
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey || (link.target && link.target!=='_self') || link.download) return;
    destination = path(link.href);
  });
  window.addEventListener('pagehide',() => {
    if (chosen && pages.has(destination) && destination!==path(location.href)) {
      try {
        sessionStorage.setItem(handoff,JSON.stringify({
          destination, stamp:Date.now(), track, playing, position:resumeAt ?? piano.currentTime,
          piano:$('#piano-level').value, sea:$('#sea-level').value
        }));
      } catch {}
    }
    destination = '';
    if (playing) stop();
    setPanel(false);
  });
  window.addEventListener('pageshow',event => {
    let state;
    try {
      state = JSON.parse(sessionStorage.getItem(handoff));
      sessionStorage.removeItem(handoff);
    } catch { return; }
    if (!state || state.destination!==path(location.href) || Date.now()-state.stamp>15000 ||
        !Object.hasOwn(tracks,state.track) || !Number.isFinite(state.position)) return;
    if (!event.persisted && performance.getEntriesByType('navigation')[0]?.type==='reload') return;
    chosen = true;
    track = state.track;
    resumeAt = state.position;
    for (const name of ['piano','sea']) {
      const slider = $('#'+name+'-level');
      slider.value = state[name];
      slider.oninput();
    }
    if (state.playing) start(true);
  });
})();
