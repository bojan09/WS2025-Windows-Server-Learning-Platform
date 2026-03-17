/**
 * scripts/main.js
 * ═══════════════════════════════════════════════════════
 * GLOBAL JAVASCRIPT — Windows Server 2025 Learning Platform
 *
 * RESPONSIBILITIES:
 * 1. Load nav.html into every page dynamically
 * 2. Set the active nav link based on current page
 * 3. Handle mobile menu toggle
 * 4. Animate elements on scroll
 *
 * HOW NAV INJECTION WORKS:
 * Every page has: <div id="nav-placeholder"></div>
 * This script fetches components/nav.html and inserts
 * the HTML into that div on page load.
 *
 * HOW TO USE ON A NEW PAGE:
 * 1. Add <div id="nav-placeholder"></div> at the top of <body>
 * 2. Include this script: <script src="scripts/main.js"></script>
 * 3. Set data-page="your-page-name" in your <body> tag
 * ═══════════════════════════════════════════════════════
 */


/* ─────────────────────────────────────────────
   UTILITY: Resolve relative path to components
   Handles pages in root OR subdirectories
   ───────────────────────────────────────────── */
function getBasePath() {
  // All pages are in root, so components path is always ./
  return './';
}


/* ─────────────────────────────────────────────
   1. LOAD NAV COMPONENT
   Fetches components/nav.html and injects into
   #nav-placeholder on every page
   ───────────────────────────────────────────── */
async function loadNav() {
  const placeholder = document.getElementById('nav-placeholder');
  if (!placeholder) return;

  try {
    const basePath = getBasePath();
    const response = await fetch(`${basePath}components/nav.html`);
    const html = await response.text();
    placeholder.innerHTML = html;

    // After nav loads, set active state and init mobile toggle
    setActiveNavLink();
    initMobileNav();

  } catch (err) {
    // Fallback: nav fails gracefully if fetch blocked
    console.warn('Nav component could not be loaded:', err.message);
    placeholder.innerHTML = `
      <nav class="nav">
        <div class="container flex-between">
          <a href="index.html" class="nav-logo">
            <div class="logo-icon">🖥️</div>
            <span>WS<span class="logo-dot">.</span>2025</span>
          </a>
        </div>
      </nav>`;
  }
}


/* ─────────────────────────────────────────────
   2. SET ACTIVE NAV LINK
   Reads the current filename and adds .active
   to the matching nav-link element
   ───────────────────────────────────────────── */
function setActiveNavLink() {
  // Get current page filename (e.g. "networking.html")
  const path = window.location.pathname;
  const filename = path.split('/').pop() || 'index.html';
  // Strip extension to get page name (e.g. "networking")
  const pageName = filename.replace('.html', '') || 'index';

  // Find and activate matching link
  const navLinks = document.querySelectorAll('.nav-link[data-page]');
  navLinks.forEach(link => {
    if (link.getAttribute('data-page') === pageName) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });
}


/* ─────────────────────────────────────────────
   3. MOBILE NAV TOGGLE
   Handles the hamburger menu on small screens
   ───────────────────────────────────────────── */
function initMobileNav() {
  const toggle = document.getElementById('nav-toggle');
  const links  = document.getElementById('nav-links');
  if (!toggle || !links) return;

  toggle.addEventListener('click', () => {
    const isOpen = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.textContent = isOpen ? '✕' : '☰';
  });

  // Close mobile nav when a link is clicked
  links.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.textContent = '☰';
    });
  });
}


/* ─────────────────────────────────────────────
   4. SCROLL ANIMATIONS
   Adds .visible class to .animate-up elements
   when they enter the viewport
   ───────────────────────────────────────────── */
function initScrollAnimations() {
  const targets = document.querySelectorAll('.animate-up');
  if (!targets.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  targets.forEach((el, i) => {
    // Set initial hidden state
    el.style.opacity = '0';
    el.style.transform = 'translateY(18px)';
    el.style.transition = `opacity 0.5s ease ${i * 0.08}s, transform 0.5s ease ${i * 0.08}s`;
    observer.observe(el);
  });
}


/* ─────────────────────────────────────────────
   5. SMOOTH ANCHOR SCROLL
   Handles in-page anchor links smoothly
   ───────────────────────────────────────────── */
function initAnchorScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = 80; // nav height + buffer
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}


/* ─────────────────────────────────────────────
   INIT — Run everything on DOM ready
   ───────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', async () => {
  await loadNav();           // Load nav first (async)
  initScrollAnimations();    // Then set up animations
  initAnchorScroll();        // Smooth scroll
});
