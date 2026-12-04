(() => {
  const player = document.getElementById('scene-player');
  const picker = document.getElementById('scene-picker');
  const repeat = document.getElementById('repeat-scene');
  const expressions = document.getElementById('scene-expression');
  const legends = expressions.querySelectorAll('[data-scene]');
  const counter = document.getElementById('scene-count');
  const status = document.getElementById('scene-status');
  const count = picker.options.length;
  let resumeInView = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = false;

  function play() {
    player.play().catch(() => {
      // The native play button remains available if the browser blocks autoplay.
    });
  }
  function select(index, start) {
    picker.selectedIndex = (index + count) % count;
    const option = picker.selectedOptions[0];
    const file = 'media/scenes/' + option.value;
    for (const legend of legends) {
      legend.hidden = legend.dataset.scene !== option.value;
    }
    expressions.scrollTop = 0;
    counter.textContent = (picker.selectedIndex + 1) + ' / ' + count;
    player.poster = file + '.jpg';
    player.src = file + '.mp4';
    player.setAttribute('aria-label', option.text + ' — annotated video');
    player.load();
    status.textContent = '';
    if (start) play();
  }
  function next(offset, start) {
    select(picker.selectedIndex + offset, start);
  }

  document.getElementById('prev-scene').addEventListener('click', () => next(-1, true));
  document.getElementById('next-scene').addEventListener('click', () => next(1, true));
  picker.addEventListener('change', () => select(picker.selectedIndex, true));
  repeat.addEventListener('change', () => { player.loop = repeat.checked; });
  player.addEventListener('ended', () => { if (!repeat.checked) next(1, true); });
  player.addEventListener('error', () => { status.textContent = 'This video could not be loaded. Choose another scene or reload the page.'; });
  function updatePlayback() {
    if (visible && !document.hidden) {
      if (resumeInView) {
        resumeInView = false;
        play();
      }
    } else if (!player.paused) {
      resumeInView = true;
      player.pause();
    }
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updatePlayback();
  }, { threshold: 0 }).observe(player);
  document.addEventListener('visibilitychange', updatePlayback);
})();
