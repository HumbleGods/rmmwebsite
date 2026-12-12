/* Builds a 3D slider from the .project-card items already in #projects.
   To add a project, just add another card in index.html. */
(function () {
  const section = document.getElementById('projects');
  if (!section) return;
  const cards = [...section.querySelectorAll('.project-card')];
  if (!cards.length) return;
  const grid = cards[0].closest('.row');

  const el = (tag, cls) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    return node;
  };

  const root = el('div', 'pg');
  root.tabIndex = 0;
  root.setAttribute('role', 'region');
  root.setAttribute('aria-roledescription', 'carousel');
  root.setAttribute('aria-label', 'Our projects');
  const stage = el('div', 'pg-stage');
  const dotsWrap = el('div', 'pg-dots');

  const slides = cards.map((card, i) => {
    const slide = el('article', 'pg-card');
    const img = card.querySelector('img').cloneNode();
    img.draggable = false;
    const info = el('div', 'pg-info');
    ['.project-market', '.project-name', '.project-loc'].forEach(sel => {
      const part = card.querySelector(sel);
      if (part) info.appendChild(part.cloneNode(true));
    });
    const link = el('a', 'pg-btn');
    link.href = '#contact';
    link.textContent = 'Inquire';
    info.appendChild(link);
    slide.append(img, info);
    slide.addEventListener('click', () => { if (!moved && i !== current) go(i); });
    stage.appendChild(slide);
    return slide;
  });

  const dots = cards.map((card, i) => {
    const dot = el('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', 'Show ' + card.querySelector('.project-name').textContent);
    dot.addEventListener('click', () => go(i));
    dotsWrap.appendChild(dot);
    return dot;
  });

  const total = slides.length;
  let current = 0, timer = null, startX = null, moved = false;
  const playing = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let hovering = false, visible = false;

  function render() {
    const width = slides[0].offsetWidth;
    const small = window.innerWidth < 576;
    const reach = small ? 1 : window.innerWidth < 1200 ? 2 : 3;
    slides.forEach((slide, i) => {
      let d = (i - current + total) % total;
      if (d > total / 2) d -= total;
      const a = Math.abs(d), side = Math.sign(d);
      const x = side * (a ? width * (small ? .72 : .86) + (a - 1) * width * .62 : 0);
      slide.style.transform =
        'translateX(' + x + 'px) translateZ(' + (-a * 130) + 'px) rotateY(' + (-side * Math.min(a * 24, 52)) + 'deg)';
      slide.style.zIndex = 10 - a;
      slide.style.opacity = a > reach ? 0 : 1;
      slide.style.visibility = a > reach ? 'hidden' : 'visible';
      slide.style.filter = 'brightness(' + Math.max(1 - a * .2, .4) + ')';
      slide.classList.toggle('is-active', a === 0);
      slide.setAttribute('aria-hidden', a !== 0);
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
      dot.setAttribute('aria-current', i === current);
    });
  }

  function schedule() {
    clearInterval(timer);
    if (playing && visible && !hovering) timer = setInterval(() => go(current + 1), 4000);
  }

  function go(i) {
    current = (i + total) % total;
    render();
    schedule();
  }

  root.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
  });

  /* swipe / drag */
  stage.addEventListener('pointerdown', e => { startX = e.clientX; moved = false; });
  window.addEventListener('pointerup', e => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) { moved = true; go(current + (dx < 0 ? 1 : -1)); }
  });
  window.addEventListener('pointercancel', () => { startX = null; });

  stage.addEventListener('mouseenter', () => { hovering = true; schedule(); });
  stage.addEventListener('mouseleave', () => { hovering = false; schedule(); });

  root.append(stage, dotsWrap);
  grid.parentNode.insertBefore(root, grid);
  grid.style.display = 'none';
  section.classList.add('pg-on');

  window.addEventListener('resize', render);
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    schedule();
  }, { threshold: .3 }).observe(stage);

  render();
})();