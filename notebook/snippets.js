(() => {
  const languages = new Map([
    ['Python', { file: 'example.py', glyph: 'M9 5 2 12l7 7m6-14 7 7-7 7M14 3l-4 18',
      keywords: /^(?:and|as|async|await|break|class|continue|def|else|elif|except|finally|for|from|if|import|in|is|lambda|not|or|pass|raise|return|try|while|with|yield)$/ }],
    ['SQL', { file: 'query.sql', glyph: 'M3 6c0-5 18-5 18 0S3 11 3 6v12c0 5 18 5 18 0V6M3 12c0 5 18 5 18 0',
      keywords: /^(?:CREATE|TABLE|INDEX|PRIMARY|KEY|ENGINE|NULL|NOT|EXPLAIN|SELECT|FROM|WHERE|JOIN|ON|GROUP|ORDER|BY|DESC|ASC|LIMIT|OFFSET|INSERT|INTO|VALUES|AND|OR|AS)$/i }],
    ['Redis', { file: 'commands.redis', glyph: 'M2 7 12 2l10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
      keywords: /^(?:GET|SET|EX|PX|NX|XX|TTL|EXPIRE|PTTL|INFO|PERSIST)$/i }]
  ]);
  const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const draw = path => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
  const copyIcon = '<svg aria-hidden="true"><use href="#copy"/></svg>';
  const wrapIcon = draw('M3 5h18M3 11h14a4 4 0 0 1 0 8h-5m3-3-3 3 3 3M3 17h4');

  function highlight(line, language) {
    const tokens = /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#.*|--.*|\b\d+(?:\.\d+)?\b|[A-Za-z_]\w*|./gu;
    return (line.match(tokens) || []).map((part, i, parts) => {
      let color;
      if (/^(?:#|--)/.test(part)) color = 'comment';
      else if (/^['"]/.test(part)) color = 'string';
      else if (/^\d|^(?:None|True|False)$/.test(part)) color = 'value';
      else if (language.keywords.test(part)) color = 'keyword';
      else if (/^(?:BIGINT|DATETIME|VARCHAR|TEXT|INT|InnoDB)$/i.test(part)
          || (/^\w/.test(part) && parts[i+1] === '(')) color = 'call';
      return color ? `<span class="tok-${color}">${escape(part)}</span>` : escape(part);
    }).join('');
  }

  window.renderSnippet = ({ lang, code, filename }) => {
    const language = languages.get(lang);
    const title = language ? filename || language.file : lang;
    // Keep literal newlines, and draw line numbers with CSS outside the copyable source.
    const content = language ? code.split('\n').map((line, i) =>
      `<span class="source-line" data-line="${i+1}">${line ? highlight(line, language) : '<br>'}</span>`
    ).join('\n') : escape(code);
    const mark = draw(language?.glyph || 'M3 6h7v5H3ZM14 14h7v5h-7ZM10 8h7v6');
    return `<figure class="snippet ${language ? 'numbered' : 'diagram'}">
      <figcaption>
        <span class="source-label">${mark}<span>${escape(title)}</span></span>
        <button type="button" class="wrap-code" aria-label="自动换行" aria-pressed="${!!language}" title="自动换行">${wrapIcon}<span>换行</span></button>
        <button type="button" class="copy" aria-live="polite">${copyIcon}复制</button>
      </figcaption>
      <pre tabindex="0" aria-label="${escape(lang).replaceAll('"','&quot;')}"><code>${content}</code></pre>
    </figure>`;
  };

  window.bindSnippets = page => {
    for (const figure of page.querySelectorAll('.snippet')) {
      const wrap = figure.querySelector('.wrap-code');
      const copy = figure.querySelector('.copy');
      const code = figure.querySelector('code');
      let reset;
      wrap.onclick = () => {
        wrap.setAttribute('aria-pressed', wrap.getAttribute('aria-pressed') !== 'true');
      };
      copy.onclick = async () => {
        try {
          await navigator.clipboard.writeText(code.textContent);
          copy.innerHTML = draw('M4 12l5 5L20 6') + '已复制';
        } catch {
          const selection = window.getSelection();
          selection.selectAllChildren(code);
          copy.textContent = '已选中，请手动复制';
        }
        clearTimeout(reset);
        reset = setTimeout(() => { copy.innerHTML = copyIcon + '复制'; }, 2300);
      };
    }
  };
})();
