(() => {
  const ru = document.documentElement.lang === 'ru';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  for (const a of document.querySelectorAll('.languages a, .lang-switch a')) {
    a.addEventListener('click', () => {
      try { localStorage.setItem('moreman-language', a.lang || a.textContent.trim().toLowerCase()); } catch {}
    });
  }
  const mascot = document.querySelector('.mascot');
  if (mascot) {
    let count = 0, reset;
    mascot.onclick = () => {
      clearTimeout(reset);
      if (!motion.matches) mascot.querySelector('.eyes').animate([
        {opacity:0}, {opacity:1,offset:.4}, {opacity:1,offset:.65}, {opacity:0}
      ], 280);
      if (++count === 3) {
        count = 0;
        mascot.classList.add('tracks');
      }
      reset = setTimeout(() => { count = 0; mascot.classList.remove('tracks'); }, 2200);
    };
  }
  const video = document.querySelector('.scene');
  if (video) {
    const button = document.querySelector('.movie-toggle');
    const hero = video.parentElement;
    const label = () => {
      const playing = !video.paused;
      button.textContent = playing ? (ru ? 'Ⅱ  Пауза' : 'Ⅱ  Pause') : (ru ? '▶︎  Геймплей' : '▶︎  Gameplay');
      hero.classList.toggle('show-film',playing);
    };
    let manual = false, inView = false, timer;
    function start() {
      if (!video.src) video.src = video.dataset.src;
      video.play().catch(label);
    }
    video.onplaying = video.onpause = label;
    video.onerror = () => { hero.classList.remove('show-film'); button.hidden = true; };
    if (video.canPlayType('video/webm; codecs="vp9"')) button.hidden = false;
    button.onclick = () => {
      manual = true;
      video.paused ? start() : video.pause();
    };
    const stop = () => { clearTimeout(timer); video.pause(); };
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
    motion.addEventListener('change',stop);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        if (!inView) stop();
      }).observe(hero);
      if (!button.hidden && !motion.matches && innerWidth >= 1024 && !navigator.connection?.saveData &&
        !/2g|3g/.test(navigator.connection?.effectiveType || '')) {
        timer = setTimeout(() => { if (!manual && !document.hidden && inView) start(); },3500);
      }
    }
  }
  if ('IntersectionObserver' in window && !motion.matches) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('enter');
        reveal.unobserve(entry.target);
      }
    });
    document.querySelectorAll('.card,.journal article,.studio,.media-row,.faq').forEach(el => reveal.observe(el));
  }
  document.addEventListener('click', e => {
    const link = e.target.closest('a[data-store]');
    if (!link) return;
    const detail = {event:'store_click',store:link.dataset.store,product:link.dataset.product,
      placement:link.dataset.placement,language:document.documentElement.lang};
    (window.dataLayer ||= []).push(detail);
    window.dispatchEvent(new CustomEvent('moreman:store',{detail}));
  },true);
})();
