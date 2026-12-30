// A local speaking exercise. Only the elapsed time is measured.
(() => {
  const section = $('#minute');
  const toggle = $('#minute-toggle'), reset = $('#minute-reset');
  const clock = $('#minute-readout'), cue = $('#minute-cue');
  const plane = $('#minute-plane'), arc = $('#minute-progress');
  const destination = $('.minute-destination');
  const sample = $('#minute-example'), face = $('#minute-face');
  const idleCue = cue.textContent;
  const duration = 60000;
  const prompts = [
    [0, '先说名字、应聘岗位和你最擅长的事。'],
    [10000, '讲一个项目。你解决了什么问题？结果怎样？'],
    [45000, '最后，说说这段经历为什么适合这个岗位。'],
    [duration, '时间到。刚才哪一句最能体现你的能力？']
  ];
  // The dial is a half-circle with one tick per second. All geometry uses
  // the same SVG coordinates, independently of the viewport and zoom.
  function point(seconds, radius) {
    const angle = seconds * Math.PI / 60;
    return [350 - radius * Math.cos(angle), 332 - radius * Math.sin(angle)]
      .map(n => n.toFixed(2)).join(' ');
  }
  let marks = '', ticks = '';
  for (let i=0; i<=60; i++) {
    const line = 'M'+point(i,273)+'L'+point(i,i%5===0 ? 256 : 265);
    if (i%5===0) marks += line;
    else ticks += line;
  }
  $('#minute-marks').setAttribute('d',marks);
  $('#minute-ticks').setAttribute('d',ticks);

  let state = 'ready', elapsed = 0, started = 0, timer;
  const still = () => motion()==='auto' || $('#studio').classList.contains('paused');
  function render() {
    const seconds = Math.ceil((duration-elapsed)/1000);
    const text = seconds===60 ? '01:00' : '00:'+String(seconds).padStart(2,'0');
    if (clock.textContent!==text) clock.textContent = text;
    const hint = state==='ready' ? idleCue :
      prompts.findLast(([at]) => elapsed>=at)[1];
    if (cue.textContent!==hint) cue.textContent = hint;
    const progress = still() ? 60-seconds : elapsed/1000;
    arc.setAttribute('stroke-dashoffset', String(60-progress));
    destination.setAttribute('opacity',Math.max(0,Math.min(1,57-progress)));
    plane.setAttribute('transform','translate('+point(progress,298)+') rotate('+(-32+progress*1.85)+')');
  }

  function setState(next) {
    state = next;
    const labels = {ready:'开始计时', running:'暂停', paused:'继续', done:'再练一次'};
    toggle.querySelector('span').textContent = labels[next];
    toggle.querySelector('use').setAttribute('href',next==='running' ? '#pause' : '#listen');
    reset.hidden = next==='ready' || next==='done';
    render();
  }
  function update() {
    // Compute from the start time, so a delayed paint cannot stretch the minute.
    elapsed = Math.min(duration,performance.now()-started);
    if (elapsed>=duration) {
      setState('done');
      return;
    }
    render();
    timer = setTimeout(update, still() ? 1000-elapsed%1000 : 80);
  }
  function pause() {
    if (state!=='running') return;
    clearTimeout(timer);
    elapsed = Math.min(duration,performance.now()-started);
    setState(elapsed>=duration ? 'done' : 'paused');
  }
  toggle.onclick = () => {
    if (state==='running') return pause();
    if (state==='done') elapsed = 0;
    started = performance.now()-elapsed;
    setState('running');
    update();
  };
  reset.onclick = () => {
    clearTimeout(timer);
    elapsed = 0;
    setState('ready');
    toggle.focus({preventScroll:true});
  };
  function showSample(open) {
    pause();
    face.hidden = open;
    sample.hidden = !open;
    const target = open ? $('#minute-example-title') : toggle;
    target.focus({preventScroll:true});
    section.scrollIntoView({behavior:'instant',block:'start'});
  }
  $('#minute-show').onclick = () => showSample(true);
  $('#minute-back').onclick = () => showSample(false);
  section.addEventListener('keydown',event => {
    if (event.key!=='Escape' || dialog.open || !$('#radio-panel').hidden) return;
    if (!sample.hidden) showSample(false);
    else pause();
  });
  document.addEventListener('visibilitychange',() => { if (document.hidden) pause(); });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) pause();
  }).observe(section);
})();
