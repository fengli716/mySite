(() => {
  if (location.protocol !== 'http:' && location.protocol !== 'https:') return;

  const visitCount = document.getElementById('busuanzi_value_site_pv');
  const visitFallback = document.querySelector('.visit-fallback');

  if (visitCount && visitFallback) {
    const observer = new MutationObserver(() => {
      if (!/^\d+$/.test(visitCount.textContent.trim())) return;
      visitFallback.hidden = true;
      observer.disconnect();
    });

    observer.observe(visitCount, { childList: true, characterData: true, subtree: true });

    window.addEventListener('load', () => {
      const script = document.createElement('script');
      script.src = 'https://busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js';
      script.addEventListener('error', () => observer.disconnect(), { once: true });
      document.head.append(script);
    }, { once: true });
  }

  const comments = document.querySelector('[data-giscus]');
  if (!comments) return;

  function loadComments() {
    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.crossOrigin = 'anonymous';
    Object.assign(script.dataset, JSON.parse(comments.dataset.giscus));
    comments.append(script);
  }

  if (!('IntersectionObserver' in window)) {
    loadComments();
    return;
  }

  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    loadComments();
  }, { rootMargin: '240px' });

  observer.observe(comments);
})();
