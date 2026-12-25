const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  });
}, { threshold: .12 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

const languageNodes = [];
const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT, {
  acceptNode: n => {
    const pn = n.parentNode.nodeName;
    if (pn === 'SCRIPT' || pn === 'STYLE') return NodeFilter.FILTER_REJECT;
    return T[n.nodeValue.trim()] ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
  }
});
let wn;
while ((wn = walker.nextNode())) {
  const m = wn.nodeValue.match(/^(\s*)([\s\S]*?)(\s*)$/);
  languageNodes.push({ n: wn, pre: m[1], k: m[2], post: m[3] });
}

function applyLang(l) {
  LANG = l;
  document.documentElement.lang = l;
  languageNodes.forEach(o => { o.n.nodeValue = o.pre + t(o.k) + o.post; });
  document.getElementById('currentLang').textContent = l === 'tr' ? 'TR' : 'EN';
  
  document.querySelectorAll('.lang-option').forEach(opt => {
    opt.classList.toggle('active', opt.dataset.lang === l);
  });
  
  try { localStorage.setItem('plython-lang', l); } catch (e) { }
}

const langDropdown = document.getElementById('langDropdown');
const langBtn = document.getElementById('langBtn');
const langMenu = document.getElementById('langMenu');

langBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  langDropdown.classList.toggle('open');
});

document.querySelectorAll('.lang-option').forEach(opt => {
  opt.addEventListener('click', (e) => {
    e.stopPropagation();
    applyLang(opt.dataset.lang);
    langDropdown.classList.remove('open');
  });
});

document.addEventListener('click', () => {
  langDropdown.classList.remove('open');
});

applyLang(LANG);


document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', function (e) {
    e.preventDefault();
    const targetId = this.getAttribute('href').substring(1);
    if (!targetId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const targetSection = document.getElementById(targetId);
    if (targetSection) {
      const headerOffset = 24;
      const offsetPosition = targetSection.getBoundingClientRect().top + window.pageYOffset - headerOffset;
      window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    }
  });
});

if (window.location.hash) {
  history.replaceState(null, '', window.location.pathname + window.location.search);
}

window.addEventListener('beforeunload', function() {
  window.scrollTo(0, 0);
});

if (history.scrollRestoration) {
  history.scrollRestoration = 'manual';
}
window.addEventListener('load', function () {
  window.scrollTo(0, 0);
});

const toTopBtn = document.getElementById('toTop');
if (toTopBtn) {
  const toggleToTop = () => toTopBtn.classList.toggle('show', window.scrollY > 500);
  window.addEventListener('scroll', toggleToTop, { passive: true });
  toggleToTop();
  toTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

document.getElementById('themeBtn').addEventListener('click', () => {
  const root = document.documentElement;
  const light = root.dataset.theme !== 'light';
  const swap = () => {
    if (light) root.dataset.theme = 'light';
    else delete root.dataset.theme;
    root.offsetHeight;
  };
  const done = () => root.classList.remove('theme-switch');
  root.classList.add('theme-switch');
  if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.startViewTransition(swap).finished.finally(done);
  } else {
    swap();
    requestAnimationFrame(() => requestAnimationFrame(done));
  }
  try { localStorage.setItem('plython-theme', light ? 'light' : 'dark'); } catch (e) { }
});
