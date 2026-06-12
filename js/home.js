/**
 * Home page dynamic content — with download statistics from Modrinth + manual sources
 */
(async function () {
  'use strict';

  // Wait for app shell to be ready
  await new Promise(resolve => {
    if (document.querySelector('.nav')) return resolve();
    const observer = new MutationObserver(() => {
      if (document.querySelector('.nav')) { observer.disconnect(); resolve(); }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  });

  const { formatDate } = window.BetterBedwars || {};
  const fmt = n => DataLoader.formatNumber(n);

  /**
   * Update the stats section with live download counts
   */
  async function updateStats() {
    const totalDownloads = await DataLoader.getCumulativeDownloads();
    const modrinthDownloads = await DataLoader.getModrinthDownloads();
    const packs = await DataLoader.getPacks();

    const versionsEl = document.getElementById('statVersions');
    if (versionsEl) {
      const allVersions = await DataLoader.getVersions();
      if (allVersions) versionsEl.textContent = allVersions.length;
    }

    // Add cumulative download stat
    const statsGrid = document.querySelector('.hero-overview-stats');
    if (statsGrid) {
      // Check if we already added download stats
      let existingTotal = statsGrid.querySelector('.stat-total-downloads');
      if (!existingTotal) {
        const totalStat = document.createElement('div');
        totalStat.className = 'stat-card stat-total-downloads fade-in fade-in-delay-3';
        totalStat.innerHTML = `
          <div class="stat-number">${fmt(totalDownloads)}+</div>
          <div class="stat-label">Total Downloads</div>
        `;
        statsGrid.appendChild(totalStat);

        const modrinthStat = document.createElement('div');
        modrinthStat.className = 'stat-card fade-in fade-in-delay-4';
        modrinthStat.innerHTML = `
          <div class="stat-number">${fmt(modrinthDownloads)}+</div>
          <div class="stat-label">Modrinth Downloads</div>
        `;
        statsGrid.appendChild(modrinthStat);
      }
    }
  }

  /**
   * Render feature cards from pack data
   */
  async function renderFeatures() {
    const grid = document.getElementById('featuresGrid');
    if (!grid) return;

    const packs = await DataLoader.getPacks();
    const pack = packs.find(p => p.id === 'betterbedwars-standard') || packs[0];
    if (!pack || !pack.features) return;

    const features = [
      { title: 'PVP-Optimised Textures', desc: pack.features[0], icon: 'crosshair' },
      { title: 'Enhanced Block Outlines', desc: pack.features[1], icon: 'box' },
      { title: 'Clearer Inventory GUI', desc: pack.features[2], icon: 'grid' },
      { title: 'Quick Block Identification', desc: pack.features[3], icon: 'layers' },
      { title: 'Numbered Hotbar & Crosshair', desc: pack.features[6], icon: 'eye' },
      { title: 'Lightweight Performance', desc: '16x resolution with minimal FPS impact', icon: 'zap' }
    ];

    grid.innerHTML = features.map((f, i) => `
      <div class="feature-card fade-in fade-in-delay-${Math.min(i + 1, 5)}">
        <div class="feature-icon">
          <svg viewBox="0 0 24 24">${getIconPath(f.icon)}</svg>
        </div>
        <h3>${f.title}</h3>
        <p>${f.desc}</p>
      </div>
    `).join('');
  }

  /**
   * Render featured packs with download counts
   */
  async function renderFeaturedPacks() {
    const container = document.getElementById('featuredPacks');
    if (!container) return;

    const packs = await DataLoader.getPacks();
    if (!packs || packs.length === 0) {
      container.innerHTML = '<div class="empty-state"><p>No packs available yet.</p></div>';
      return;
    }

    container.innerHTML = packs.map((pack, i) => `
      <a href="pages/pack.html?id=${pack.id}" class="pack-card fade-in fade-in-delay-${Math.min(i + 1, 4)}">
        <div class="pack-card-thumb">
          ${pack.modrinthIcon
            ? `<img src="${pack.modrinthIcon}" alt="${pack.name}" style="width:100%;height:100%;object-fit:cover;border-radius:5px;">`
            : `${pack.name}<br>Preview`}
        </div>
        <div class="pack-card-body">
          <h3>${pack.name}</h3>
          <p>${pack.tagline}</p>
          <div class="pack-card-tags">
            <span class="pill pill-info">${pack.category || 'PVP'}</span>
            ${(pack.supportedEditions || []).map(e => `<span class="pill">${e}</span>`).join('')}
            ${pack.totalDownloads ? `<span class="pill pill-success">${fmt(pack.totalDownloads)} downloads</span>` : ''}
          </div>
        </div>
      </a>
    `).join('');
  }

  /**
   * Render announcements
   */
  async function renderAnnouncements() {
    const list = document.getElementById('announcementsList');
    if (!list) return;

    // Auto-generate a release announcement from Modrinth data
    const modrinth = await DataLoader.getModrinthCache();
    let autoAnnouncement = null;
    if (modrinth && modrinth[0] && modrinth[0].versions && modrinth[0].versions[0]) {
      const latest = modrinth[0].versions[0];
      autoAnnouncement = {
        title: `Better Bedwars ${latest.version_number} released!`,
        date: latest.date_published,
        excerpt: latest.changelog ? latest.changelog.split('\n')[0].replace(/^[-\*]\s*/, '') : `Version ${latest.version_number} is now available.`,
        type: 'release'
      };
    }

    const announcements = await DataLoader.getFeaturedAnnouncements();
    let display = autoAnnouncement ? [autoAnnouncement, ...announcements] : announcements;

    if (!display || display.length === 0) {
      list.innerHTML = '<div class="empty-state"><p>No announcements yet. Check back soon!</p></div>';
      return;
    }

    list.innerHTML = display.slice(0, 3).map((a, i) => `
      <article class="announcement-card fade-in fade-in-delay-${Math.min(i + 1, 3)}">
        <span class="announcement-type announcement-type--${a.type || 'release'}">${a.type || 'release'}</span>
        <h3>${a.title}</h3>
        <p>${a.excerpt}</p>
        <span class="announcement-date">${formatDate ? formatDate(a.date) : a.date}</span>
      </article>
    `).join('');
  }

  /**
   * SVG icon paths (shared with home.js)
   */
  function getIconPath(name) {
    const paths = {
      crosshair: '<circle cx="12" cy="12" r="10"/><line x1="22" y1="12" x2="18" y2="12"/><line x1="6" y1="12" x2="2" y2="12"/><line x1="12" y1="6" x2="12" y2="2"/><line x1="12" y1="22" x2="12" y2="18"/>',
      box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>',
      grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
      layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
      eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
      zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>'
    };
    return paths[name] || '<circle cx="12" cy="12" r="10"/>';
  }

  // Run all render functions
  await Promise.all([
    updateStats(),
    renderFeatures(),
    renderFeaturedPacks(),
    renderAnnouncements()
  ]);
})();