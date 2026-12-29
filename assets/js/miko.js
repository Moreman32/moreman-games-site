(() => {
  const section = document.getElementById('first-words');
  const buttons = [...section.querySelectorAll('[data-course]')];
  const decks = [...section.querySelectorAll('.mk-deck')];
  const note = document.querySelector('.mk-feedback');
  const retry = section.querySelector('.mk-retry');
  let player;
  function conceal(card) {
    const field = card.querySelector('.mk-answer');
    field.textContent = section.dataset.prompt;
    field.lang = document.documentElement.lang;
    card.removeAttribute('aria-label');
    card.setAttribute('aria-expanded', 'false');
  }
  function updateRetry() {
    retry.hidden = !!section.querySelector('.mk-deck:not([hidden]) [aria-expanded="false"]');
  }
  function stop() {
    if (player) player.pause();
    player = null;
    section.querySelector('.is-playing')?.classList.remove('is-playing');
  }
  function select(index) {
    stop();
    note.hidden = true;
    decks.forEach((deck, i) => {
      deck.hidden = i !== index;
      buttons[i].setAttribute('aria-pressed', String(i === index));
    });
    updateRetry();
  }
  buttons.forEach((btn, i) => btn.addEventListener('click', () => select(i)));
  retry.addEventListener('click', () => {
    stop();
    note.hidden = true;
    const deck = decks.find(deck => !deck.hidden);
    deck.querySelectorAll('.mk-flash').forEach(conceal);
    // Rotate three cards so every prompt moves to a different position.
    deck.append(deck.firstElementChild);
    updateRetry();
    deck.firstElementChild.focus();
  });
  for (const card of section.querySelectorAll('.mk-flash')) {
    const field = card.querySelector('.mk-answer');
    const word = field.textContent;
    const lang = field.lang;
    const example = card.querySelector('.mk-example');
    conceal(card);
    card.addEventListener('click', () => {
      stop();
      note.hidden = true;
      field.lang = lang;
      field.textContent = word;
      card.setAttribute('aria-expanded', 'true');
      card.setAttribute('aria-label', [card.querySelector('.mk-prompt').textContent, word,
        example.textContent, section.dataset.replay].join('. '));
      updateRetry();
      const sound = player = new Audio(card.dataset.audio);
      card.classList.add('is-playing');
      sound.onended = () => { if (player === sound) stop(); };
      sound.play().catch(() => {
        if (player !== sound) return;
        stop();
        note.hidden = false;
      });
    });
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  select(0);
  section.querySelector('.mk-controls').hidden = false;
  section.querySelector('.mk-instruction').hidden = false;
})();
