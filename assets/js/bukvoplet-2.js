(() => {
  const rail = document.querySelector('.gallery');
  const controls = document.querySelector('.rail-controls');
  const [prev,next] = controls.querySelectorAll('button');
  function update() {
    prev.disabled = rail.scrollLeft <= 1;
    next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1;
  }
  function move(direction) {
    const step = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
    const count = Math.max(1, Math.floor((rail.clientWidth + 14) / step));
    rail.scrollBy({left: direction * count * step,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }
  prev.onclick = () => move(-1);
  next.onclick = () => move(1);
  rail.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  controls.hidden = false;
  update();
})();
