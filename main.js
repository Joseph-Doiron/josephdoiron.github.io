(() => {
  const root = document.documentElement;
  const STORAGE_KEY = 'theme';

  function systemPrefersDark() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function applyTheme(theme) {
    if (theme === 'light') root.setAttribute('data-theme', 'light');
    else if (theme === 'dark') root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
  }

  function getInitialTheme() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
    return systemPrefersDark() ? 'dark' : 'light';
  }

  function toggleTheme() {
    const current = root.getAttribute('data-theme') || getInitialTheme();
    const next = current === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem(STORAGE_KEY, next);
  }

  // Apply theme on load
  applyTheme(getInitialTheme());

  // Theme toggle
  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

  // Mobile nav
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.getElementById('nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
  }

  // Active link highlighting
  const path = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const page = path === '' ? 'index.html' : path;

  const map = {
    'index.html': 'home',
    '': 'home',
    'work.html': 'work',
    'projects.html': 'projects',
    'contact.html': 'contact'
  };

  // Project demo pages live under /projects/<name>/, so highlight Projects for them
  const inProjectsFolder = /\/projects\//i.test(window.location.pathname);
  const currentKey = inProjectsFolder ? 'projects' : (map[page] || 'home');
  document.querySelectorAll('[data-nav]').forEach(a => {
    if (a.getAttribute('data-nav') === currentKey) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  // Year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
