/**
 * Main Application Script for Better Bedwars
 * Handles navigation, footer, and shared UI components.
 */

(function () {
  'use strict';

  const SITE_NAME = 'Better Bedwars';
  const isInSubDir = window.location.pathname.includes('/pages/');
  const PREFIX = isInSubDir ? '../' : '';

  const NAV_ITEMS = [
    { label: 'Home', href: PREFIX + 'index.html' },
    { label: 'Downloads', href: PREFIX + 'pages/downloads.html' },
    { label: 'Packs', href: PREFIX + 'pages/packs.html' },
    { label: 'Changelog', href: PREFIX + 'pages/changelog.html' },
    { label: 'FAQ', href: PREFIX + 'pages/faq.html' },
    { label: 'Server', href: PREFIX + 'pages/server.html' },
    { label: 'About', href: PREFIX + 'pages/about.html' },
    { label: 'Contact', href: PREFIX + 'pages/contact.html' }
  ];

  /**
   * Get the current page path for active link highlighting
   */
  function getCurrentPage() {
    const path = window.location.pathname;
    const filename = path.substring(path.lastIndexOf('/') + 1) || 'index.html';
    return filename;
  }

  /**
   * Build the navigation bar HTML
   */
  function buildNav() {
    const currentPage = getCurrentPage();
    const isActive = (href) => {
      const linkFile = href.substring(href.lastIndexOf('/') + 1);
      return linkFile === currentPage ? 'active' : '';
    };

    return `
      <nav class="nav">
        <div class="nav-inner">
          <a href="${PREFIX}index.html" class="nav-brand">
            ${SITE_NAME}<span>.</span>
          </a>
          <button class="nav-toggle" id="navToggle" aria-label="Toggle navigation menu">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="3" y1="6" x2="21" y2="6"/>
              <line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
          <ul class="nav-links" id="navLinks">
            ${NAV_ITEMS.map(item => `
              <li><a href="${item.href}" class="${isActive(item.href)}">${item.label}</a></li>
            `).join('')}
          </ul>
        </div>
      </nav>
    `;
  }

  /**
   * Build the footer HTML (preserving original design)
   */
  function buildFooter() {
    return `
      <footer>
        <div class="footer-inner">
          <div class="footer-top">
            <div>
              <div class="brand-wordmark">${SITE_NAME}<span>.</span></div>
              <p class="brand-tagline">A 1.8.9 PVP Texture Pack! We make Bedwars, better.</p>
              <div class="social-badges">
                <a class="badge" href="https://youtube.com/@betterbedwars" target="_blank" rel="noopener">YouTube</a>
                <a class="badge" href="https://instagram.com/betterbedwars" target="_blank" rel="noopener">Instagram</a>
                <a class="badge" href="https://tiktok.com/@betterbedwars" target="_blank" rel="noopener">TikTok</a>
                <a class="badge" href="https://twitter.com/betterbedwars" target="_blank" rel="noopener">Twitter</a>
                <a class="badge" href="https://bsky.app/profile/betterbedwars.com" target="_blank" rel="noopener">Bluesky</a>
                <a class="badge" href="https://discord.gg/jADnherbZS" target="_blank" rel="noopener">Discord</a>
              </div>
              <p class="brand-since">Est. 2021</p>
            </div>
            <div>
              <p class="footer-col-title">Downloads</p>
              <div class="downloads-grid">
                <div class="edition-section">
                  <h4>Java Edition</h4>
                  <ul class="footer-links">
                    <li><a href="https://www.curseforge.com/minecraft/texture-packs/betterbedwars" target="_blank" rel="noopener">CurseForge <span class="pill">Java</span></a></li>
                    <li><a href="https://modrinth.com/resourcepack/betterbedwars" target="_blank" rel="noopener">Modrinth <span class="pill">Java</span></a></li>
                    <li><a href="https://www.planetminecraft.com/texture-pack/betterbedwars/" target="_blank" rel="noopener">PlanetMinecraft <span class="pill">Java</span></a></li>
                  </ul>
                </div>
                <div class="edition-section">
                  <h4>Bedrock Edition</h4>
                  <ul class="footer-links">
                    <li><a href="https://www.curseforge.com/minecraft-bedrock/texture-packs/betterbedwars" target="_blank" rel="noopener">CurseForge <span class="pill">Bedrock</span></a></li>
                    <li><a href="https://mcpedl.com/betterbedwars/" target="_blank" rel="noopener">MCPEDL <span class="pill">Bedrock</span></a></li>
                  </ul>
                </div>
              </div>
            </div>
            <div>
              <p class="footer-col-title">Contact</p>
              <div class="contact-item">
                <div class="contact-icon">
                  <svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 7 10-7"/></svg>
                </div>
                <div>
                  <p class="contact-label">Email</p>
                  <p class="contact-value"><a href="mailto:support@betterbedwars.com">support@betterbedwars.com</a></p>
                </div>
              </div>
              <div class="contact-item">
                <div class="contact-icon">
                  <svg viewBox="0 0 24 24"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057.1 18.08.11 18.1.132 18.115a19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/></svg>
                </div>
                <div>
                  <p class="contact-label">Discord</p>
                  <p class="contact-value"><a href="https://discord.gg/jADnherbZS" target="_blank" rel="noopener">Join the server</a></p>
                </div>
              </div>
              <div class="contact-item">
                <div class="contact-icon">
                  <svg viewBox="0 0 24 24"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/></svg>
                </div>
                <div>
                  <p class="contact-label">GitHub</p>
                  <p class="contact-value"><a href="https://github.com/betterbedwars" target="_blank" rel="noopener">betterbedwars</a></p>
                </div>
              </div>
            </div>
          </div>
          <div class="footer-bottom">
            <p class="footer-copy">© 2021–2026 ${SITE_NAME}<span>.</span> All rights reserved.</p>
            <div class="footer-legal"></div>
          </div>
        </div>
      </footer>
    `;
  }

  /**
   * Initialize the page shell (nav + footer)
   */
  function initShell() {
    // Insert nav at the top of body
    const navHTML = buildNav();
    const body = document.body;
    body.insertAdjacentHTML('afterbegin', navHTML);

    // Insert footer at the bottom of body
    const footerHTML = buildFooter();
    body.insertAdjacentHTML('beforeend', footerHTML);

    // Mobile nav toggle
    const toggleBtn = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');

    if (toggleBtn && navLinks) {
      toggleBtn.addEventListener('click', function () {
        navLinks.classList.toggle('open');
      });

      // Close nav on link click (mobile)
      navLinks.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          navLinks.classList.remove('open');
        });
      });

      // Close nav on outside click
      document.addEventListener('click', function (e) {
        if (!e.target.closest('.nav')) {
          navLinks.classList.remove('open');
        }
      });
    }
  }

  /**
   * Format a date string for display
   * @param {string} dateStr - ISO date string
   * @returns {string}
   */
  function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-GB', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  /**
   * Debounce a function call
   * @param {Function} fn
   * @param {number} delay - ms
   * @returns {Function}
   */
  function debounce(fn, delay) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  /**
   * Toggle FAQ article open/closed
   * @param {HTMLElement} articleEl
   */
  function toggleFAQ(articleEl) {
    const wasOpen = articleEl.classList.contains('open');
    // Close all other open articles first
    document.querySelectorAll('.faq-article.open').forEach(function (el) {
      el.classList.remove('open');
    });
    if (!wasOpen) {
      articleEl.classList.add('open');
    }
  }

  // Expose utility functions globally
  window.BetterBedwars = {
    formatDate,
    debounce,
    toggleFAQ,
    getCurrentPage
  };

  // Initialize shell when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initShell);
  } else {
    initShell();
  }
})();