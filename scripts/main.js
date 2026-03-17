/**
 * scripts/main.js
 * ════════════════════════════════════════════════════════════
 * Global JavaScript — WS2025 Learning Platform
 *
 * RESPONSIBILITIES:
 * ─────────────────
 * 1. injectNav()       — Fetch & inject components/nav.html into every page
 * 2. setActiveLink()   — Highlight the current page's nav link
 * 3. initMobileNav()   — Hamburger menu open/close
 * 4. initTheme()       — Dark/light mode toggle with localStorage persistence
 * 5. initReveal()      — Scroll-based fade-in animations (IntersectionObserver)
 * 6. smoothAnchor()    — Smooth scroll for in-page anchor links
 *
 * DARK MODE SYSTEM:
 * ─────────────────
 * Theme is stored in localStorage('ws2025-theme') as "light" or "dark".
 * On every page load, applyTheme() runs BEFORE the nav is injected so there
 * is no flash of wrong theme. It sets data-theme="dark" on <html>.
 * The toggle button (#theme-toggle) in nav.html calls toggleTheme().
 * OS preference (prefers-color-scheme: dark) is respected on first visit.
 * ════════════════════════════════════════════════════════════
 */

'use strict';

/* ──────────────────────────────────────────────────────────────
   UTILITY: resolve the path prefix for component files.
   ────────────────────────────────────────────────────────────── */
function getPrefix() {
  return './';
}


/* ──────────────────────────────────────────────────────────────
   4. THEME SYSTEM
   ────────────────────────────────────────────────────────────── */
const STORAGE_KEY = 'ws2025-theme';

/**
 * Read the saved theme.
 * Falls back to OS preference on first visit.
 */
function getSavedTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Apply a theme to <html> and update the toggle button icon.
 * Called on page load AND after every toggle.
 */
function applyTheme(theme) {
  const html = document.documentElement;

  if (theme === 'dark') {
    html.setAttribute('data-theme', 'dark');
  } else {
    html.removeAttribute('data-theme');
  }

  // Update button icon if it exists (nav may not be injected yet on first call)
  const icon = document.getElementById('theme-icon');
  if (icon) {
    icon.textContent   = theme === 'dark' ? '🌙' : '☀️';
  }

  const btn = document.getElementById('theme-toggle');
  if (btn) {
    btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    btn.setAttribute('title',      theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }
}

/**
 * Toggle between light and dark, persist, and apply.
 */
function toggleTheme() {
  const current = getSavedTheme();
  const next    = current === 'dark' ? 'light' : 'dark';
  localStorage.setItem(STORAGE_KEY, next);
  applyTheme(next);
}

/**
 * Wire up the #theme-toggle button (called after nav injection).
 */
function initThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;

  // Re-apply to sync the icon now that the button exists
  applyTheme(getSavedTheme());

  btn.addEventListener('click', toggleTheme);

  // Also support keyboard (Enter / Space already fire click on buttons)
  // Support OS theme change at runtime
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
    // Only follow OS change if the user hasn't explicitly overridden
    if (!localStorage.getItem(STORAGE_KEY)) {
      applyTheme(e.matches ? 'dark' : 'light');
    }
  });
}


/* ──────────────────────────────────────────────────────────────
   1. INJECT NAV
   Fetch components/nav.html → insert into #nav-root
   ────────────────────────────────────────────────────────────── */
async function injectNav() {
  const root = document.getElementById('nav-root');
  if (!root) return;

  try {
    const res  = await fetch(`${getPrefix()}components/nav.html`);
    const html = await res.text();
    root.innerHTML = html;

    // Run dependents after nav is in the DOM
    setActiveLink();
    initMobileNav();
    initThemeToggle();  // Wire theme button now that it exists in DOM

  } catch (err) {
    console.warn('[WS2025] Nav component could not be loaded.', err.message);
    root.innerHTML = `
      <nav class="nav" role="navigation">
        <div class="nav-inner">
          <a href="index.html" class="nav-brand">
            <div class="brand-mark">🖥</div>
            <span>WS<span class="brand-dot">.</span>2025</span>
          </a>
          <div class="nav-actions">
            <button class="theme-toggle" id="theme-toggle" aria-label="Toggle dark mode">
              <span class="theme-toggle-icon" id="theme-icon" aria-hidden="true">☀️</span>
            </button>
          </div>
        </div>
      </nav>`;
    initThemeToggle();
  }
}


/* ──────────────────────────────────────────────────────────────
   2. SET ACTIVE NAV LINK
   ────────────────────────────────────────────────────────────── */
function setActiveLink() {
  const path     = window.location.pathname;
  const filename = path.split('/').pop() || 'index.html';
  const page     = filename.replace('.html', '') || 'index';

  document.querySelectorAll('.nav-link[data-page]').forEach(link => {
    if (link.dataset.page === page) {
      link.classList.add('is-active');
      link.setAttribute('aria-current', 'page');
    }
  });
}


/* ──────────────────────────────────────────────────────────────
   3. MOBILE NAV TOGGLE
   ────────────────────────────────────────────────────────────── */
function initMobileNav() {
  const toggle = document.getElementById('nav-toggle');
  const menu   = document.getElementById('nav-menu');
  const icon   = document.getElementById('toggle-icon');
  if (!toggle || !menu) return;

  function open() {
    menu.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    if (icon) icon.textContent = '✕';
  }

  function close() {
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    if (icon) icon.textContent = '☰';
  }

  toggle.addEventListener('click', () => {
    menu.classList.contains('is-open') ? close() : open();
  });

  menu.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', close);
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') close();
  });

  document.addEventListener('click', e => {
    if (!e.target.closest('.nav')) close();
  });
}


/* ──────────────────────────────────────────────────────────────
   5. SCROLL REVEAL ANIMATIONS
   ────────────────────────────────────────────────────────────── */
function initReveal() {
  const targets = document.querySelectorAll('.js-reveal');
  if (!targets.length || !('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: '0px 0px -32px 0px'
  });

  targets.forEach(el => obs.observe(el));
}


/* ──────────────────────────────────────────────────────────────
   6. SMOOTH ANCHOR SCROLL
   ────────────────────────────────────────────────────────────── */
function smoothAnchor() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();

      const navH   = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 62;
      const top    = target.getBoundingClientRect().top + window.scrollY - navH - 16;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}


/* ──────────────────────────────────────────────────────────────
   INIT — Apply theme IMMEDIATELY (before nav load) to avoid flash.
   Then run everything else on DOMContentLoaded.
   ────────────────────────────────────────────────────────────── */

// ⚡ Run synchronously before any rendering — prevents FOUT (flash of wrong theme)
applyTheme(getSavedTheme());

document.addEventListener('DOMContentLoaded', async () => {
  await injectNav();  // Nav first (async) — active link + theme toggle wired inside
  initReveal();       // Scroll animations
  smoothAnchor();     // Anchor scroll
});

