(() => {
  const btn = document.getElementById('petBtn');
  if (!btn) return;

  const pet = document.createElement('div');
  pet.className = 'pet';
  pet.setAttribute('aria-hidden', 'true');
  pet.innerHTML = '<svg viewBox="0 0 120 150" width="100%" height="100%"><defs><linearGradient id="petFill" x1="0" y1="0" x2="0" y2="150" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#bfdbfe" stop-opacity=".95"/><stop offset=".45" stop-color="#3b82f6" stop-opacity=".75"/><stop offset="1" stop-color="#1d4ed8" stop-opacity="0"/></linearGradient></defs><g class="pet-bell"><path class="pet-body" fill="url(#petFill)"/><g class="pet-eyes g-eyes"><ellipse cx="47" cy="47" rx="5.5" ry="8.5" transform="rotate(-8 47 47)"/><ellipse cx="73" cy="47" rx="5.5" ry="8.5" transform="rotate(8 73 47)"/></g><g class="g-happy"><path d="M41 49Q47 40 53 49"/><path d="M67 49Q73 40 79 49"/></g><ellipse class="g-o" cx="60" cy="67" rx="5" ry="6.5"/><path class="g-smile" d="M50 63Q60 78 70 63Z"/></g></svg>';
  document.body.appendChild(pet);

  const body = pet.querySelector('.pet-body');
  const bell = pet.querySelector('.pet-bell');

  let x = innerWidth * .75, y = innerHeight * .6;
  let vx = 0, vy = 0, tx = x, ty = y, mx = -999, my = -999, lean = 0, frame = 0;

  let phase = 'free', since = 0, cool = 0, ox = 0, oy = 0, drag = false, fx = null, spawn = 0, big = 1;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const colors = ['#bfdbfe', '#60a5fa', '#3b82f6'];

  const emit = name => document.dispatchEvent(new CustomEvent('ghost', { detail: name }));

  const mood = (buddy, name) => {
    [pet, buddy].forEach(el => {
      el.classList.toggle('curious', name === 'pull');
      el.classList.toggle('merged', name === 'merge');
      el.classList.remove('bye');
    });
  };

  const add = (parent, cls) => {
    const el = document.createElement('i');
    el.className = cls;
    parent.appendChild(el);
    return el;
  };

  const spark = (px, py, far) => {
    const el = add(document.body, Math.random() < .3 ? 'fx-spark fx-ghost' : 'fx-spark');
    const a = Math.random() * Math.PI * 2;
    const d = far * (.5 + Math.random() * .7);
    el.style.left = `${px}px`;
    el.style.top = `${py}px`;
    el.style.color = colors[Math.floor(Math.random() * colors.length)];
    el.animate([
      { transform: 'translate(-50%, -50%) scale(.3)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d - 25}px)) scale(1)`, opacity: 0 }
    ], { duration: 700 + Math.random() * 600, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => el.remove();
  };

  const burst = (px, py, count) => {
    if (still.matches) return;
    for (let i = 0; i < count; i++) spark(px, py, 110);
    const ring = add(document.body, 'fx-ring');
    ring.style.left = `${px}px`;
    ring.style.top = `${py}px`;
    ring.animate([
      { transform: 'translate(-50%, -50%) scale(.2)', opacity: 1 },
      { transform: 'translate(-50%, -50%) scale(2.4)', opacity: 0 }
    ], { duration: 800, easing: 'ease-out' }).onfinish = () => ring.remove();
  };

  const glow = on => {
    if (fx) fx.remove();
    fx = on ? add(document.body, 'fx-glow') : null;
  };

  const meet = now => {
    const buddy = document.querySelector('.helper-ghost');
    if (!buddy) return 1;
    const r = buddy.getBoundingClientRect();
    const hx = r.left + r.width / 2 - ox, hy = r.top + r.height / 2 - oy;
    const gap = Math.hypot(x - hx - ox, y - hy - oy);
    let gx = 0, gy = 0, size = 1;

    if (phase === 'pull' && drag && gap > 220) {
      phase = 'free';
      mood(buddy, phase);
      emit('split');
    }
    if (phase === 'free' && now > cool && gap < 180) {
      phase = 'pull';
      mood(buddy, phase);
      emit(phase);
    }
    if (phase === 'pull') {
      const cx = drag ? x : (x + hx + ox) / 2, cy = drag ? y : (y + hy + oy) / 2;
      x += (cx - x) * .05;
      y += (cy - y) * .05;
      gx = cx - hx;
      gy = cy - hy;
      vx = vy = 0;
      if (gap < 12) {
        phase = 'merge';
        since = now;
        mood(buddy, phase);
        emit(phase);
        glow(true);
        burst(x, y, 28);
      }
    } else if (phase === 'merge') {
      gx = x - hx;
      gy = y - hy;
      vx = vy = 0;
      size = 1.9 + Math.sin((now - since) / 90) * .06;
      x += (Math.max(100, Math.min(innerWidth - 100, x)) - x) * .15;
      y += (Math.max(120, Math.min(innerHeight - 120, y)) - y) * .15;
      fx.style.translate = `${x}px ${y}px`;
      if (now - spawn > 90 && !still.matches) {
        spawn = now;
        spark(x, y, 90);
      }
      if (now - since > 2400) {
        glow(false);
        burst(x, y, 18);
        drag = false;
        phase = 'free';
        cool = now + 8000;
        vx = 6;
        vy = -5;
        aim();
        mood(buddy, phase);
        [pet, buddy].forEach(el => el.classList.add('bye'));
        setTimeout(() => [pet, buddy].forEach(el => el.classList.remove('bye')), 900);
        emit('split');
      }
    }

    ox += (gx - ox) * (phase === 'free' ? .06 : .12);
    oy += (gy - oy) * (phase === 'free' ? .06 : .12);
    buddy.style.translate = `${ox}px ${oy}px`;
    buddy.style.scale = size;
    return size;
  };

  const release = () => {
    big = 1;
    const buddy = document.querySelector('.helper-ghost');
    if (phase !== 'free') emit('split');
    phase = 'free';
    drag = false;
    glow(false);
    ox = oy = 0;
    if (!buddy) return;
    mood(buddy, phase);
    buddy.style.translate = buddy.style.scale = '';
  };

  const aim = () => {
    tx = 60 + Math.random() * Math.max(1, innerWidth - 120);
    ty = 100 + Math.random() * Math.max(1, innerHeight - 200);
  };

  const loop = now => {
    const t = now / 1000;
    const pulse = Math.sin(t * 2.4);
    const dx = tx - x, dy = ty - y, dist = Math.hypot(dx, dy) || 1;
    if (dist < 50) aim();
    const push = .04;
    vx += dx / dist * push;
    vy += dy / dist * push;

    const ex = x - mx, ey = y - my, near = Math.hypot(ex, ey) || 1;
    if (near < 140 && phase === 'free') {
      vx += ex / near * .35;
      vy += ey / near * .35;
    }

    vx *= .96;
    vy *= .96;
    x = Math.max(45, Math.min(innerWidth - 45, x + vx));
    y = Math.max(65, Math.min(innerHeight - 65, y + vy));

    if (drag) {
      x = mx;
      y = my;
      vx = vy = 0;
    }

    const size = meet(now);

    lean += (Math.max(-30, Math.min(30, vx * 18)) - lean) * .05;
    pet.style.translate = `${x}px ${y + pulse * 6}px`;
    pet.style.rotate = `${lean}deg`;
    big += (size - big) * .12;
    bell.style.transform = `scale(${big * (1 - pulse * .025)}, ${big * (1 + pulse * .03)})`;

    const a = Math.sin(t * 4) * 5;
    const b = Math.sin(t * 4 - 1.4) * 9;
    const c = Math.sin(t * 2.6) * 4;
    body.setAttribute('d', `M60 8C85 8 97 28 97 52C97 62 101 69 ${111 + c} ${74 - c}C${117 + c} ${78 - c} ${112 + c} ${87 - c} 104 85C101 84 98 83 96 81C95 100 ${93 + a} 116 ${104 + b} ${138 - a}C${88 + b} 140 ${82 + a} 130 ${76 + a} 122C${72 + a} 132 ${68 + b} 142 ${56 + b} ${146 + a}C${58 + a} 136 ${54 + a} 128 ${48 + a} 121C${43 + a} 130 ${34 + b} 136 ${22 + b} ${134 + a}C${30 + a} 120 25 102 24 81C22 83 19 84 16 85C${8 - c} ${87 - c} ${3 - c} ${78 - c} ${9 - c} ${74 - c}C19 69 23 62 23 52C23 28 35 8 60 8Z`);

    frame = requestAnimationFrame(loop);
  };

  const set = active => {
    pet.classList.toggle('on', active);
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active);
    cancelAnimationFrame(frame);
    release();
    if (active) {
      aim();
      frame = requestAnimationFrame(loop);
    }
    try { localStorage.setItem('plython-pet', active ? 'on' : 'off'); } catch (e) { }
  };

  body.addEventListener('pointerdown', e => {
    e.preventDefault();
    drag = true;
    cool = 0;
    mx = e.clientX;
    my = e.clientY;
  });
  const drop = () => { drag = false; };
  document.addEventListener('pointerup', drop);
  document.addEventListener('pointercancel', drop);

  btn.addEventListener('click', () => set(!pet.classList.contains('on')));
  document.addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => { mx = my = -999; });

  let saved = false;
  try { saved = localStorage.getItem('plython-pet') === 'on'; } catch (e) { }
  set(saved);
})();
