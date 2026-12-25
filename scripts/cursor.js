(() => {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  const root = document.documentElement;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const make = (cls, tag = 'div') => {
    const el = document.createElement(tag);
    el.className = cls;
    el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);
    return el;
  };

  const trail = make('cur-trail', 'canvas');
  const ctx = trail.getContext('2d');
  const lock = make('cur-lock');
  lock.innerHTML = '<i></i><i></i><i></i><i></i>';
  const arrow = make('cur');
  arrow.innerHTML = '<svg viewBox="0 0 32 32" width="34" height="34"><path class="f1" d="M3 3L29 14L16 17Z"/><path class="f2" d="M3 3L16 17L13 29Z"/><path class="edge" d="M3 3L29 14L16 17L13 29Z"/></svg>';
  const svg = arrow.firstChild;

  const glyphs = ['<', '/', '>', '{', '}', ';', '#', '()'];
  const box = { x: 0, y: 0, w: 40, h: 40 };
  let x = 0, y = 0, px = 0, tilt = 0, angle = 0, frame = 0, on = false, down = false, points = [];

  const size = () => {
    const d = window.devicePixelRatio || 1;
    trail.width = innerWidth * d;
    trail.height = innerHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  };
  size();
  window.addEventListener('resize', size);

  const draw = now => {
    points = points.filter(p => now - p.t < 420);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.lineCap = 'round';
    ctx.shadowColor = '#3b82f6';
    ctx.shadowBlur = 14;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      const life = 1 - (now - b.t) / 420;
      ctx.strokeStyle = `rgba(${60 + 120 * life | 0},${130 + 110 * life | 0},255,${life})`;
      ctx.lineWidth = 9 * life;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  };

  const loop = now => {
    const hit = document.elementFromPoint(x, y);
    const link = hit && hit.closest('a, button');
    root.classList.toggle('cur-link', !!link);

    let goal;
    if (link) {
      const r = link.getBoundingClientRect();
      goal = { x: r.left - 7, y: r.top - 7, w: r.width + 14, h: r.height + 14 };
      angle += (Math.round(angle / 180) * 180 - angle) * .25;
    } else {
      const s = down ? 28 : 46;
      goal = { x: x - s / 2, y: y - s / 2, w: s, h: s };
      if (!calm) angle += 1.4;
    }
    const ease = calm ? 1 : .22;
    for (const k in box) box[k] += (goal[k] - box[k]) * ease;
    lock.style.translate = `${box.x}px ${box.y}px`;
    lock.style.width = `${box.w}px`;
    lock.style.height = `${box.h}px`;
    lock.style.rotate = `${angle}deg`;

    if (!calm) {
      tilt += (Math.max(-28, Math.min(28, (x - px) * 1.6)) - tilt) * .18;
      px = x;
      svg.style.rotate = `${tilt}deg`;
      draw(now);
    }
    frame = on ? requestAnimationFrame(loop) : 0;
  };

  const hide = () => {
    on = down = false;
    points = [];
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    root.classList.remove('cur-on', 'cur-down', 'has-cursor');
  };

  const burst = () => {
    const wave = make('cur-wave');
    wave.style.translate = `${x}px ${y}px`;
    wave.animate(
      [{ opacity: 1, scale: .2 }, { opacity: 0, scale: 1.8 }],
      { duration: 500, easing: 'ease-out' }
    ).onfinish = () => wave.remove();
    glyphs.forEach((g, i) => {
      const el = make('cur-glyph');
      el.textContent = g;
      el.style.translate = `${x}px ${y}px`;
      const a = i / glyphs.length * Math.PI * 2;
      const r = 42 + Math.random() * 26;
      el.animate(
        [
          { opacity: 1, transform: 'translate(-50%, -50%) scale(1.2)' },
          { opacity: 0, transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r}px) rotate(${i % 2 ? 160 : -160}deg) scale(.5)` }
        ],
        { duration: 650, easing: 'cubic-bezier(.2,.8,.4,1)' }
      ).onfinish = () => el.remove();
    });
  };

  document.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX;
    y = e.clientY;
    if (!on) {
      on = true;
      px = x;
      box.x = x - 23;
      box.y = y - 23;
      root.classList.add('has-cursor', 'cur-on');
    }
    arrow.style.translate = `${x}px ${y}px`;
    if (!calm) points.push({ x, y, t: performance.now() });
    if (!frame) frame = requestAnimationFrame(loop);
  });

  document.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') return;
    down = true;
    root.classList.add('cur-down');
    if (!calm) burst();
  });
  document.addEventListener('pointerup', () => {
    down = false;
    root.classList.remove('cur-down');
  });
  root.addEventListener('mouseleave', hide);
  window.addEventListener('blur', hide);
})();
