(() => {
  const tips = [
    ['Hi, I’m Adel, your assistant! I can show you around this site.', 'Merhaba, ben asistan Adel! Size siteyi tanıtabilirim.'],
    ['Open Features to see what I can build for you.', 'Neler yapabildiğimi görmek için özellikler bölümüne bakın.'],
    ['Open Setup to see how a project goes in three steps.', 'Bir projenin üç adımda nasıl ilerlediğini kurulum bölümünde görün.'],
    ['You can switch the language between EN and TR at the top.', 'Üstten dili EN veya TR olarak değiştirebilirsiniz.'],
    ['Use the theme button to switch between dark and light.', 'Tema düğmesiyle koyu ve açık görünüm arasında geçiş yapın.'],
    ['Try the ghost button at the top and watch it fly around.', 'Üstteki hayalet düğmesini deneyin ve uçuşunu izleyin.'],
    ['Have an idea? Press Contact Me and write on Discord.', 'Bir fikriniz mi var? İletişim düğmesine basıp Discord’dan yazın.']
  ];

  const box = document.createElement('div');
  box.className = 'helper';
  box.innerHTML = '<div class="helper-bubble" aria-live="polite"></div><button type="button" class="helper-ghost" aria-label="Assistant"><svg viewBox="0 0 120 150"><defs><linearGradient id="helpFill" x1="0" y1="0" x2="0" y2="150" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#bfdbfe"/><stop offset=".45" stop-color="#3b82f6" stop-opacity=".8"/><stop offset="1" stop-color="#1d4ed8" stop-opacity="0"/></linearGradient></defs><path fill="url(#helpFill)" d="M60 8C85 8 97 28 97 52C97 62 101 69 111 74C117 78 112 87 104 85C101 84 98 83 96 81C95 100 93 116 104 138C88 140 82 130 76 122C72 132 68 142 56 146C58 136 54 128 48 121C43 130 34 136 22 134C30 120 25 102 24 81C22 83 19 84 16 85C8 87 3 78 9 74C19 69 23 62 23 52C23 28 35 8 60 8Z"/><g class="g-eyes" fill="#0b1b45"><ellipse cx="47" cy="47" rx="5.5" ry="8.5"/><ellipse cx="73" cy="47" rx="5.5" ry="8.5"/></g><g class="g-happy"><path d="M41 49Q47 40 53 49"/><path d="M67 49Q73 40 79 49"/></g><ellipse class="g-o" cx="60" cy="67" rx="5" ry="6.5"/><path class="g-smile" d="M50 63Q60 78 70 63Z"/></svg></button>';
  document.body.appendChild(box);

  const bubble = box.querySelector('.helper-bubble');
  let i = 0, timer = 0, hider = 0;

  let merged = false, first = true;

  const show = () => {
    if (merged) return;
    bubble.textContent = tips[i][first || LANG === 'tr' ? 1 : 0];
    box.classList.add('talk');
    clearTimeout(hider);
    hider = setTimeout(() => box.classList.remove('talk'), 8000);
  };

  const next = () => {
    first = false;
    i = (i + 1) % tips.length;
    show();
  };

  const run = () => {
    clearInterval(timer);
    timer = setInterval(next, 15000);
  };

  box.querySelector('.helper-ghost').addEventListener('click', () => {
    next();
    run();
  });

  document.querySelectorAll('.lang-option').forEach(o => o.addEventListener('click', () => setTimeout(() => { first = false; show(); }, 0)));

  document.addEventListener('ghost', e => {
    if (e.detail === 'merge') {
      merged = true;
      clearInterval(timer);
      clearTimeout(hider);
      box.classList.remove('talk');
    } else if (e.detail === 'split' && merged) {
      merged = false;
      show();
      run();
    }
  });

  const ghost = box.querySelector('.helper-ghost');
  ghost.classList.add('enter', 'bye');
  setTimeout(() => ghost.classList.remove('enter', 'bye'), 2200);
  setTimeout(() => {
    show();
    run();
  }, 1200);
})();
