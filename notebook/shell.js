// Shared controls for every document, including file:// previews.
(() => {
  document.body.insertAdjacentHTML('afterbegin', `
  <svg xmlns="http://www.w3.org/2000/svg" class="symbols" aria-hidden="true">
    <symbol id="bars" viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></symbol>
    <symbol id="down" viewBox="0 0 24 24"><path d="m5 8 7 7 7-7"/></symbol>
    <symbol id="boat" viewBox="0 0 60 55">
      <g stroke="var(--boat)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
        <path d="m7 34 19-4 18-2 9 2-8 10-29 2z" fill="#fffdf3"/>
        <path d="m11 33 15 5 22-8-4 8-27 3z" fill="#87cbe3" stroke="none"/>
        <path d="M29 26 28 4l13 4-12 4" fill="#f58665"/>
        <path d="M27 11 13 31l15-2Z" fill="#fffef6"/>
        <path d="m32 16 12 10-12 2z" fill="#fffdf6"/>
        <path d="M3 42q6 3 13-1 7 4 13-1 6 3 13-1 8 3 14-1m-41 9q6 3 12-1m5 0q6 2 12-1" stroke="var(--boat)" fill="none"/>
      </g>
    </symbol>
    <symbol id="glass" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="7.6"/><path d="m16.5 16.5 5 5"/></symbol>
    <symbol id="close-icon" viewBox="0 0 24 24"><path d="m5 5 14 14M19 5 5 19"/></symbol>
    <symbol id="arrow" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7"/></symbol>
    <symbol id="code" viewBox="0 0 26 24"><path d="m7.5 6.5-6 5.5 6 5.5m11-11 6 5.5-6 5.5M15.4 3l-4.8 18"/></symbol>
    <symbol id="prompt" viewBox="0 0 24 24"><path d="m3 5 7 7-7 7m9 0h9"/></symbol>
    <symbol id="listen" viewBox="0 0 24 24"><path d="M6 4.9Q6 3 7.7 4L20 11Q21.7 12 20 13L7.7 20Q6 21 6 19Z" fill="currentColor" stroke="none"/></symbol>
    <symbol id="pause" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke-width="4"/></symbol>
    <symbol id="skip" viewBox="0 0 24 24"><path d="m4 5 11 7-11 7Z" fill="currentColor"/><path d="M19 5v14" stroke-width="2.5"/></symbol>
    <symbol id="note" viewBox="0 0 24 24"><path d="M9 17V6l12-3v11M9 10l12-3"/><ellipse cx="5.8" cy="18" rx="3.2" ry="2.8"/><ellipse cx="17.8" cy="15" rx="3.2" ry="2.8"/></symbol>
    <symbol id="tide" viewBox="0 0 24 24"><path d="M2 7q2 2 5 0t5 0 5 0 5 0M2 12q2 2 5 0t5 0 5 0 5 0M2 17q2 2 5 0t5 0 5 0 5 0"/></symbol>
    <symbol id="glitter" viewBox="0 0 24 24"><path d="M10 3c.5 6.3 2.2 8.2 8 9-5.8.9-7.5 2.8-8 9-.9-6.2-2.5-8.1-8-9 5.5-.8 7.1-2.7 8-9ZM19 2v5m-2.5-2.5h5M19 17v4m-2-2h4"/></symbol>
    <symbol id="expand" viewBox="0 0 24 24"><path d="M3 9V4h6m6 0h6v5m0 6v5h-6m-6 0H3v-5"/></symbol>
    <symbol id="locate" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.6"/><path d="M12 1v3M12 20v3M1 12h3m16 0h3"/></symbol>
    <symbol id="message" viewBox="0 0 24 24"><path d="M6 18H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-8l-5 4ZM7 9h10M7 13h6"/></symbol>
    <symbol id="merge" viewBox="0 0 24 24"><circle cx="4" cy="5" r="2"/><circle cx="20" cy="5" r="2"/><circle cx="12" cy="19" r="2"/><path d="M4 7v1q0 4 4 4h8q4 0 4-4V7M12 4v13"/></symbol>
    <symbol id="route-path" viewBox="0 0 24 24"><circle cx="5" cy="5" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M8 5h9.5a3.5 3.5 0 0 1 0 7h-11a3.5 3.5 0 0 0 0 7H16"/></symbol>
    <symbol id="grid-view" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></symbol>
    <symbol id="list-view" viewBox="0 0 24 24"><path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5"/></symbol>
    <symbol id="branch" viewBox="0 0 24 24"><circle cx="6" cy="5" r="2.6"/><circle cx="6" cy="19" r="2.6"/><circle cx="18" cy="6" r="2.6"/><path d="M6 8v8m.5 1c1.8-6.5 11.5-1 11.5-8"/></symbol>
    <symbol id="db" viewBox="0 0 24 24"><ellipse cx="12" cy="5.5" rx="8.2" ry="3.5"/><path d="M3.8 5.5v13c0 4.7 16.4 4.7 16.4 0v-13M3.8 12c0 4.7 16.4 4.7 16.4 0"/></symbol>
    <symbol id="python" viewBox="0 0 24 24"><g stroke="none" fill="currentColor"><path fill-rule="evenodd" d="M7 3q0-2 5-2t5 3v4q0 3-3 3h-4q-4 0-4 4v2H4q-3 0-3-5t3-5h8V6H7ZM9 4a1 1 0 1 0 2 0 1 1 0 1 0-2 0"/><path fill-rule="evenodd" d="M17 21q0 2-5 2t-5-3v-4q0-3 3-3h4q4 0 4-4V7h2q3 0 3 5t-3 5h-8v1h5Zm-2-1a1 1 0 1 0-2 0 1 1 0 1 0 2 0"/></g></symbol>
    <symbol id="play" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="m10 8.5 5.5 3.5-5.5 3.5Z" fill="currentColor" stroke="none"/></symbol>
    <symbol id="enter" viewBox="0 0 24 24"><path d="M21 4v8q0 2-2 2H4m5 5-5-5 5-5"/></symbol>
    <symbol id="moon" viewBox="0 0 24 24"><path d="M21 13.2A9.4 9.4 0 0 1 10.8 3 9.3 9.3 0 1 0 21 13.2Z"/><path d="M18 2v6m-3-3h6"/></symbol>
    <symbol id="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.3 4.3l2 2m11.4 11.4 2 2m0-15.4-2 2M6.3 17.7l-2 2"/></symbol>
    <symbol id="github" viewBox="0 0 24 24">
      <path fill="currentColor" stroke="none" d="M12 .7A11.6 11.6 0 0 0 8.3 23.3c.6.1.8-.2.8-.6v-2.2c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.7.4-1.2.7-1.5-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2 1.9-.5 4-.5 5.8 0 2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.7.8 1.2 1.8 1.2 3.1 0 4.5-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.1c0 .4.2.7.8.6A11.6 11.6 0 0 0 12 .7Z"/>
    </symbol>
    <symbol id="copy" viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 4Q15 2 13 2H5Q3 2 3 4V14Q3 16 5 16"/></symbol>
  </svg>`);
  document.querySelector('.topline').insertAdjacentHTML('beforeend', `
    <div class="actions">
      <button id="find" class="search-here" aria-label="搜索文章与站内命令" aria-haspopup="dialog" title="搜索（Ctrl + K）">
        <svg aria-hidden="true"><use href="#glass"/></svg><span>搜索</span><kbd>Ctrl K</kbd>
      </button>
      <button id="theme" aria-label="切换日景" title="切换日景"><svg aria-hidden="true"><use href="#sun"/></svg></button>
      <a class="open-project" href="https://github.com/freewhiterain" target="_blank" rel="noopener" aria-label="白雨的 GitHub 主页（新标签页）"><svg aria-hidden="true"><use href="#github"/></svg> GitHub</a>
      <button id="menu" aria-label="打开导航" aria-controls="navigation" aria-expanded="false"><svg aria-hidden="true"><use href="#bars"/></svg></button>
    </div>`);
  document.body.insertAdjacentHTML('beforeend', `
  <footer class="wrap">
    <a href="https://github.com/freewhiterain" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#github"/></svg>freewhiterain</a>
    <span>© 2026 白雨 · WhiteRain</span>
    <button id="top">回到顶部<svg aria-hidden="true"><use href="#arrow"/></svg></button>
  </footer>
  <div id="radio" role="group" aria-label="海岸电台">
    <button type="button" id="radio-start" aria-label="播放轻音乐" title="播放轻音乐">
      <svg aria-hidden="true"><use href="#listen"/></svg>
    </button>
    <button type="button" id="radio-open" aria-label="打开海岸电台" aria-controls="radio-panel" aria-expanded="false" title="海岸电台 · 曲目和音量">
      <span class="radio-caption">
        <strong id="radio-name">Moonlit Tide</strong>
        <span id="radio-hint">点击封面播放</span>
      </span>
      <span class="equalizer" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
    </button>
  </div>
  <dialog aria-label="搜索与站内命令">
    <div class="query"><svg aria-hidden="true"><use href="#prompt"/></svg><input type="text" inputmode="search" role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="choices" aria-label="搜索关键词" placeholder="搜索手记、项目或星图，输入 > 查看命令" autocomplete="off"><button aria-label="关闭搜索"><svg><use href="#close-icon"/></svg></button></div>
    <div class="matches" id="choices" role="listbox" aria-label="搜索结果"></div>
    <div class="shortcuts">
      <button id="commands"><kbd>&gt;</kbd> 站内命令</button>
      <span><kbd>↑</kbd><kbd>↓</kbd> 选择</span><span><kbd>↵</kbd> 打开</span><span><kbd>Esc</kbd> 关闭</span>
    </div>
  </dialog>
  <section id="radio-panel" aria-label="海岸电台" hidden>
    <div class="radio-title">
      <h2>海岸电台</h2>
      <button id="radio-close" aria-label="收起电台"><svg><use href="#close-icon"/></svg></button>
    </div>
    <div class="track">
      <span class="record" aria-hidden="true"></span>
      <div aria-live="polite"><h3 id="track-name"></h3><p id="track-info"></p></div>
      <button id="radio-play" aria-label="播放轻音乐"><svg><use href="#listen"/></svg></button>
      <button id="radio-next" aria-label="下一曲" title="下一曲"><svg><use href="#skip"/></svg></button>
    </div>
    <div class="waveform">
      <div class="bars" aria-hidden="true"></div>
      <input type="range" min="0" max="1000" value="0" id="scrub" aria-label="音乐播放进度">
    </div>
    <div class="timing"><span id="elapsed">0:00</span><span id="duration">–:––</span></div>
    <div class="mix">
      <label><svg aria-hidden="true"><use href="#note"/></svg>琴声<input type="range" min="0" max="100" step="1" value="42" id="piano-level" aria-label="琴声音量"><output for="piano-level">42%</output></label>
      <label><svg aria-hidden="true"><use href="#tide"/></svg>海浪<input type="range" min="0" max="100" step="1" value="18" id="sea-level" aria-label="海浪音量"><output for="sea-level">18%</output></label>
    </div>
    <p role="status" id="radio-status"></p>
  </section>`);
})();
