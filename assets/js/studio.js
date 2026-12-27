(() => {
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
  // Previous links to the two posts embedded in news.html remain valid.
  if (document.querySelector('.archive')) {
    function followStory() {
      const row = document.getElementById(location.hash.slice(1));
      if (row?.matches('.feed a.entry')) location.replace(row.pathname + location.search);
    }
    followStory();
    window.addEventListener('hashchange', followStory);
  }

  const showroom = document.querySelector('.showroom');
  if (showroom) {
    const filters = showroom.querySelector('.filters');
    const cards = showroom.querySelectorAll('.card');
    const buttons = filters.querySelectorAll('button');
    const languages = document.querySelectorAll('.languages a');
    function display(filter, animate) {
      // #mobile and #pc are also entry points from the original homepage.
      if (filter === 'projects' || !filter) filter = 'all';
      if (!['all', 'pc', 'mobile', 'android', 'ios'].includes(filter)) return;
      if (filter === showroom.dataset.filter) return;
      showroom.dataset.filter = filter;
      for (const button of buttons) {
        const key = button.dataset.filter;
        const selected = filter === 'mobile' ? key === 'ios' || key === 'android' : key === filter;
        button.setAttribute('aria-pressed', String(selected));
      }
      let delay = 0;
      for (const card of cards) {
        const mobile = card.dataset.os !== 'pc';
        const match = filter === 'mobile' ? mobile : card.dataset.os.split(' ').includes(filter);
        card.hidden = filter !== 'all' && !match;
        if (!card.hidden && animate && !motion.matches) {
          card.animate([{opacity:.5, transform:'translateY(5px)'}, {opacity:1, transform:'none'}],
            {duration:260, delay, easing:'cubic-bezier(.22,.7,.25,1)', fill:'backwards'});
          delay += 35;
        }
      }
      const hash = filter === 'all' ? 'projects' : filter;
      for (const a of languages) a.hash = filter === 'all' ? '' : hash;
      for (const a of showroom.querySelectorAll('.project')) {
        const url = new URL(a.href);
        if (filter === 'all') url.searchParams.delete('from');
        else url.searchParams.set('from', filter);
        a.href = url;
      }
    }
    for (const button of buttons) {
      button.addEventListener('click', () => {
        const key = button.dataset.filter;
        display(key, true);
        history.replaceState(history.state, '', '#' + (key === 'all' ? 'projects' : key));
      });
    }
    display(location.hash.slice(1), false);
    filters.hidden = false;
    window.addEventListener('hashchange', () => display(location.hash.slice(1), true));
  }

  const returnLink = document.querySelector('.game-layout .back, .product .back');
  if (returnLink) {
    const platform = new URLSearchParams(location.search).get('from');
    if (['pc','android','ios','mobile'].includes(platform)) {
      returnLink.hash = platform;
      for (const a of document.querySelectorAll('.languages a')) a.search = '?from=' + platform;
    }
  }

  const movie = document.querySelector('#movie');
  if (movie?.showModal) {
    const button = document.querySelector('.watch');
    const video = movie.querySelector('video');
    if (video.canPlayType('video/webm; codecs="vp9"')) {
      button.setAttribute('aria-haspopup','dialog');
      button.addEventListener('click', event => {
        if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        movie.showModal();
        if (!video.src) video.src = button.href;
        video.play().catch(() => { /* Keep the native play control available. */ });
      });
      movie.querySelector('.close').addEventListener('click', () => movie.close());
      movie.addEventListener('click', event => { if (event.target === movie) movie.close(); });
      movie.addEventListener('close', () => { video.pause(); video.currentTime = 0; });
      document.addEventListener('visibilitychange', () => { if (document.hidden) video.pause(); });
    } else {
      button.href = button.closest('.card') ? 'kark.html#trailer' : '#trailer';
    }
  }

  if ('IntersectionObserver' in window && !motion.matches) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('enter');
        reveal.unobserve(entry.target);
      }
    });
    for (const el of document.querySelectorAll('.entry, .studio, .media-row, .faq')) {
      if (el.getBoundingClientRect().top >= innerHeight) reveal.observe(el);
    }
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
