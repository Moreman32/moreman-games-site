const gallery = document.querySelector('.gallery');
const shots = [...gallery.querySelectorAll('a')];
const viewer = document.querySelector('#viewer');
const photo = viewer.querySelector('img');
const position = viewer.querySelector('output');
let current = 0;

function showShot(index) {
  current = (index + shots.length) % shots.length;
  const shot = shots[current];
  photo.alt = shot.querySelector('img').alt;
  photo.src = shot.href;
  position.textContent = (current + 1) + ' / ' + shots.length;
}

function preview(shot, index) {
  if (!viewer?.showModal) return;
  shot.setAttribute('aria-haspopup', 'dialog');
  shot.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    showShot(index);
    viewer.showModal();
  });
}

shots.forEach(preview);
const shortcut = document.querySelector('.shots-link');
if (shortcut && shots.length) preview(shortcut, 0);

viewer.querySelector('.previous').onclick = () => showShot(current - 1);
viewer.querySelector('.next').onclick = () => showShot(current + 1);
viewer.querySelector('.close').onclick = () => viewer.close();
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showShot(current - 1);
  if (event.key === 'ArrowRight') showShot(current + 1);
});

let start;
photo.addEventListener('touchstart', event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
});
photo.addEventListener('touchend', event => {
  if (!start) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - start.clientX;
  const dy = end.clientY - start.clientY;
  if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) {
    showShot(current + (dx < 0 ? 1 : -1));
  }
  start = null;
});
