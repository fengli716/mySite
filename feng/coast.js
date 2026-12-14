(() => {
  const root = new URL('.', document.currentScript.src);
  const get = sel => document.querySelector(sel);
  const html = document.documentElement;
  const mode = get('#mode');
  const night = () => html.dataset.mode === 'night';
  const updateMode = () => {
    mode.title = night() ? '切换日间模式' : '切换夜间模式';
    mode.setAttribute('aria-label', mode.title);
    const theme = night() ? 'dark' : 'light';
    const comments = get('[data-giscus]');
    if (comments) {
      const options = JSON.parse(comments.dataset.giscus);
      comments.dataset.giscus = JSON.stringify({ ...options, theme });
      get('.giscus-frame')?.contentWindow?.postMessage({ giscus: { setConfig: { theme } } }, 'https://giscus.app');
    }
  };
  mode.onclick = () => {
    html.dataset.mode = night() ? 'day' : 'night';
    try { localStorage.setItem('feng-coast',html.dataset.mode); } catch {}
    updateMode();
  };
  updateMode();

  const dialog = get('dialog');
  const input = get('dialog input');
  const results = get('.results');
  let pending = false;
  function message(text) {
    const p = document.createElement('p');
    p.textContent = text;
    results.replaceChildren(p);
  }
  function highlight(el, text, term) {
    const i = text.toLowerCase().indexOf(term);
    if (i < 0 || !term) { el.textContent = text; return; }
    const mark = document.createElement('mark');
    mark.textContent = text.slice(i,i+term.length);
    el.append(text.slice(0,i),mark,text.slice(i+term.length));
  }
  function search() {
    const term = input.value.trim().toLowerCase();
    results.replaceChildren();
    if(!window.fengPosts) return message('正在读取文章…');
    for (const post of window.fengPosts) {
      const match = post.body.toLowerCase().indexOf(term);
      if (match < 0 && !post.title.toLowerCase().includes(term)) continue;
      const link = document.createElement('a');
      link.href = new URL(post.url, root);
      highlight(link, post.title, term);
      const intro = document.createElement('small');
      const excerpt = term && match !== -1
        ? (match>10?'…':'') + post.body.slice(Math.max(0,match-10),match+term.length+48)
        : post.date.replaceAll('-','.');
      highlight(intro, excerpt, term);
      link.append(intro);
      results.append(link);
    }
    if (!results.children.length) message('没有找到相关文章，换个词试试。');
  }
  function openSearch() {
    dialog.showModal();
    input.focus();
    input.select();
    search();
    if (window.fengPosts || pending) return;
    const script = document.createElement('script');
    script.src = new URL('search-index.js',root);
    pending = true;
    script.onload = () => { pending = false; search(); };
    script.onerror = () => { pending = false; message('文章索引读取失败，请关闭后重试。'); };
    document.head.append(script);
  }
  get('#find').onclick = openSearch;
  input.oninput = search;
  get('dialog button').onclick = () => dialog.close();
  dialog.onclick = e => { if(e.target === dialog) dialog.close(); };
  document.addEventListener('keydown', e => {
    if (e.isComposing || e.ctrlKey || e.altKey || e.metaKey || document.body.classList.contains('lg-on')) return;
    if (e.key === '/' && !dialog.open && !e.target.matches('input,textarea,[contenteditable]')) {
      e.preventDefault();
      openSearch();
    }
    if (dialog.open && e.target === input) {
      if (e.key === 'Enter') get('.results a')?.click();
      if (e.key === 'ArrowDown') get('.results a')?.focus();
    }
  });

  const toc = get('.toc');
  if (toc) {
    if (matchMedia('(max-width: 800px)').matches) toc.open = false;
    const items = [...toc.querySelectorAll('a')].map(a => [a, document.getElementById(decodeURIComponent(a.hash.slice(1)))]);
    let current = null;
    function highlightHeading() {
      const visible = items.filter(([,h]) => h && h.getBoundingClientRect().top <= innerHeight * .3);
      const next = (visible.at(-1) || items[0])?.[0];
      if (current === next) return;
      current?.removeAttribute('aria-current');
      next?.setAttribute('aria-current','location');
      current = next;
    }
    addEventListener('scroll',highlightHeading,{passive:true});
    addEventListener('load',highlightHeading);
    highlightHeading();
  }
})();
