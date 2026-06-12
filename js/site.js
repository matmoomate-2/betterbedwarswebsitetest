/**
 * Better Bedwars — Unified Site Script
 * 
 * Fetches ALL data from a single API endpoint (/api/data)
 * served by the Node.js server. No local JSON file fetches.
 * 
 * Everything is rendered from the server-provided data store.
 */

(async function () {
  'use strict';

  // ─── Wait for nav shell ────────────────────────────────
  await new Promise(resolve => {
    if (document.querySelector('.nav')) return resolve();
    const observer = new MutationObserver(() => {
      if (document.querySelector('.nav')) { observer.disconnect(); resolve(); }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  });

  // ─── Fetch ALL data from server ────────────────────────
  let STORE = null;
  try {
    const baseUrl = window.location.origin;
    const res = await fetch(`${baseUrl}/api/data`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    STORE = await res.json();
  } catch (err) {
    console.error('Failed to load data:', err);
    document.body.innerHTML = `<div style="padding:40px;text-align:center;font-family:monospace;">
      <h2>Could not connect to server</h2>
      <p>Make sure the Node.js server is running:<br>
      <code style="background:#1a1a1a;padding:4px 12px;border-radius:4px;">node server/server.js</code></p>
      <p style="color:#666;font-size:13px;margin-top:20px;">Then open <strong>http://localhost:3000</strong></p>
    </div>`;
    return;
  }

  const { formatDate } = window.BetterBedwars || {};
  const fmt = n => {
    if (n === 0 || n === null || n === undefined) return '0';
    return n.toLocaleString('en-US');
  };
  const D = STORE;
  const packs = D.packs || [];
  const versions = D.versions || [];
  const changelog = D.changelog || [];

  // ─── Helper: getIconPath ──────────────────────────────
  function getIconPath(name) {
    const paths = {
      crosshair: '<circle cx="12" cy="12" r="10"/><line x1="22" y1="12" x2="18" y2="12"/><line x1="6" y1="12" x2="2" y2="12"/><line x1="12" y1="6" x2="12" y2="2"/><line x1="12" y1="22" x2="12" y2="18"/>',
      box: '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>',
      grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
      layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
      eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
      zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
      download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>'
    };
    return paths[name] || '<circle cx="12" cy="12" r="10"/>';
  }

  // ─── Determine current page ──────────────────────────
  function isPage(name) {
    return window.location.pathname.includes(name);
  }

  // ══════════════════════════════════════════════════════
  // HOME PAGE
  // ══════════════════════════════════════════════════════
  if (isPage('index.html') || window.location.pathname === '/' || window.location.pathname === '') {
    
    // Stats grid
    const statsGrid = document.getElementById('statsGrid');
    if (statsGrid) {
      const statEntries = [
        { num: versions.length, label: 'Versions Released' },
        { num: packs.length, label: 'Available Packs' },
        { num: fmt(D.cumulativeDownloads) + '+', label: 'Total Downloads' },
        { num: fmt(D.totalModrinthDownloads) + '+', label: 'Modrinth Downloads' }
      ];
      statsGrid.innerHTML = statEntries.map(s => `
        <div class="stat-card fade-in fade-in-delay-1">
          <div class="stat-number">${s.num}</div>
          <div class="stat-label">${s.label}</div>
        </div>
      `).join('');
    }

    // Hero title & description
    const primaryPack = packs[0];
    const heroTitle = document.getElementById('heroTitle');
    const heroDesc = document.getElementById('heroDescription');
    if (heroTitle) heroTitle.textContent = primaryPack ? primaryPack.name : 'Better Bedwars';
    if (heroDesc) heroDesc.textContent = primaryPack
      ? primaryPack.description.substring(0, 200) + '...'
      : 'A PVP-optimised texture pack for Minecraft.';

    // Features grid
    const featuresGrid = document.getElementById('featuresGrid');
    if (featuresGrid && primaryPack && primaryPack.features && primaryPack.features.length > 0) {
      const feats = [
        { title: 'PVP-Optimised', desc: primaryPack.features[0], icon: 'crosshair' },
        { title: 'Block Outlines', desc: 'Enhanced outlines for speed bridging', icon: 'box' },
        { title: 'Clearer GUI', desc: 'Simple, clean inventory design', icon: 'grid' },
        { title: 'Hotbar & Crosshair', desc: 'Numbered hotbar + custom crosshair', icon: 'eye' },
        { title: 'Bow Animation', desc: 'Power indicator (Green→Yellow→Red)', icon: 'layers' },
        { title: 'Lightweight', desc: '16x, minimal FPS impact', icon: 'zap' }
      ];
      featuresGrid.innerHTML = feats.map((f, i) => `
        <div class="feature-card fade-in fade-in-delay-${Math.min(i + 1, 4)}">
          <div class="feature-icon"><svg viewBox="0 0 24 24">${getIconPath(f.icon)}</svg></div>
          <h3>${f.title}</h3>
          <p>${f.desc}</p>
        </div>
      `).join('');
    } else if (featuresGrid) {
      featuresGrid.innerHTML = '<div class="empty-state"><p>Feature details available in Manage Packs.</p></div>';
    }

    // Packs list
    const packsList = document.getElementById('packsList');
    if (packsList) {
      if (packs.length === 0) {
        packsList.innerHTML = '<div class="empty-state"><p>No packs available.</p></div>';
      } else {
        packsList.innerHTML = packs.slice(0, 4).map((p, i) => `
          <a href="/pages/pack.html?id=${p.id}" class="pack-card fade-in fade-in-delay-${Math.min(i + 1, 3)}" style="margin-bottom:12px;">
            <div class="pack-card-thumb">
              ${p.modrinthIcon
                ? `<img src="${p.modrinthIcon}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;border-radius:5px;">`
                : `${p.name}<br>Preview`}
            </div>
            <div class="pack-card-body">
              <h3>${p.name}</h3>
              <p>${p.tagline || p.description?.substring(0, 120) || ''}</p>
              <div class="pack-card-tags">
                <span class="pill pill-info">${p.category || 'Pack'}</span>
                ${p.totalDownloads ? `<span class="pill pill-success">${fmt(p.totalDownloads)} downloads</span>` : ''}
              </div>
            </div>
          </a>
        `).join('');
      }
    }

    // Gallery
    const galleryGrid = document.getElementById('galleryGrid');
    if (galleryGrid) {
      const allGallery = [];
      for (const p of packs) {
        if (p.modrinthGallery) {
          for (const img of p.modrinthGallery.slice(0, 4)) {
            allGallery.push({ url: img.raw_url || img.url, title: img.title || p.name });
          }
        }
      }
      if (allGallery.length > 0) {
        galleryGrid.innerHTML = allGallery.slice(0, 5).map((g, i) =>
          i === 0
            ? `<div class="gallery-item large"><img src="${g.url}" alt="${g.title}" style="width:100%;height:100%;object-fit:cover;"></div>`
            : `<div class="gallery-item"><img src="${g.url}" alt="${g.title}" style="width:100%;height:100%;object-fit:cover;"></div>`
        ).join('');
      } else {
        galleryGrid.innerHTML = Array(5).fill(0).map(() => '<div class="gallery-item">Screenshot coming soon</div>').join('');
      }
    }

    // Announcements
    const announcementsList = document.getElementById('announcementsList');
    if (announcementsList) {
      const anns = D.announcements || [];
      if (anns.length > 0) {
        announcementsList.innerHTML = anns.slice(0, 3).map((a, i) => `
          <article class="announcement-card fade-in fade-in-delay-${Math.min(i + 1, 3)}">
            <span class="announcement-type announcement-type--${a.type || 'release'}">${a.type || 'release'}</span>
            <h3>${a.title}</h3>
            <p>${a.excerpt}</p>
            <span class="announcement-date">${formatDate ? formatDate(a.date) : a.date}</span>
          </article>
        `).join('');
      } else {
        announcementsList.innerHTML = '<div class="empty-state"><p>No announcements yet.</p></div>';
      }
    }

    // Quick download buttons
    const quickBtns = document.getElementById('quickDownloadButtons');
    if (quickBtns && packs.length > 0) {
      const p = packs[0];
      const links = p.downloadUrls ? Object.entries(p.downloadUrls).slice(0, 4).map(([k, url]) =>
        `<a href="${url}" target="_blank" rel="noopener" class="btn btn-lg">${k.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}</a>`
      ).join(' ') : '';
      quickBtns.innerHTML = links || '<a href="/pages/downloads.html" class="btn btn-primary btn-lg">View Downloads</a>';
    }
  }

  // ══════════════════════════════════════════════════════
  // PACKS LISTING PAGE
  // ══════════════════════════════════════════════════════
  const packsContainer = document.getElementById('packsContainer');
  if (packsContainer) {
    if (packs.length === 0) {
      packsContainer.innerHTML = '<div class="empty-state"><p>No packs available yet.</p></div>';
    } else {
      packsContainer.innerHTML = packs.map((p, i) => `
        <a href="/pages/pack.html?id=${p.id}" class="pack-card fade-in fade-in-delay-${Math.min(i + 1, 4)}" style="margin-bottom:16px;">
          <div class="pack-card-thumb">
            ${p.modrinthIcon
              ? `<img src="${p.modrinthIcon}" alt="${p.name}" style="width:100%;height:100%;object-fit:cover;border-radius:5px;">`
              : `${p.name}<br>Preview`}
          </div>
          <div class="pack-card-body">
            <h3>${p.name}</h3>
            <p>${(p.description || '').substring(0, 200)}${p.description?.length > 200 ? '...' : ''}</p>
            <div class="pack-card-tags">
              <span class="pill pill-info">${p.category || 'Resource Pack'}</span>
              ${p.latestVersion ? `<span class="pill">v${p.latestVersion}</span>` : ''}
              ${p.totalDownloads ? `<span class="pill pill-success">${fmt(p.totalDownloads)} downloads</span>` : ''}
            </div>
          </div>
        </a>
      `).join('');
    }
  }

  // ══════════════════════════════════════════════════════
  // INDIVIDUAL PACK PAGE
  // ══════════════════════════════════════════════════════
  const packContainer = document.getElementById('packContainer');
  if (packContainer) {
    const params = new URLSearchParams(window.location.search);
    const packId = params.get('id');
    const pack = packs.find(p => p.id === packId);

    if (!pack) {
      packContainer.innerHTML = '<div class="empty-state"><p>Pack not found.</p></div>';
    } else {
      document.title = `${pack.name} — Better Bedwars`;
      
      let html = `
        <div class="page-header">
          <div class="container">
            <h1>${pack.name}</h1>
            <p>${pack.tagline || ''}</p>
          </div>
        </div>

        <section class="section">
          <div class="container">
            <div class="grid-2">
              <div>
                <p class="section-label">About</p>
                <h2>Description</h2>
                <div class="rich-content"><p>${pack.description || 'No description available.'}</p></div>
              </div>
              <div>
                <p class="section-label">Details</p>
                <h2>At a Glance</h2>
      `;

      // Details cards
      html += `<div class="card"><div class="card-title">Category</div><div class="card-text">${pack.category || 'Resource Pack'}</div></div>`;
      html += `<div class="card mt-16"><div class="card-title">Latest Version</div><div class="card-text">${pack.latestVersion || 'N/A'}</div></div>`;
      if (pack.totalDownloads) {
        html += `<div class="card mt-16"><div class="card-title">Total Downloads</div><div class="card-text" style="font-size:18px;font-family:var(--font-display);color:var(--accent);">${fmt(pack.totalDownloads)}+</div></div>`;
      }
      if (pack.downloadCounts) {
        const breakdown = Object.entries(pack.downloadCounts)
          .filter(([, v]) => v > 0)
          .map(([k, v]) => `<div style="display:flex;justify-content:space-between;padding:4px 0;font-size:12px;border-bottom:1px solid var(--border-color);"><span style="color:var(--text-muted);text-transform:capitalize;">${k.replace(/([A-Z])/g, ' $1')}</span><span style="color:var(--text-primary);font-family:var(--font-display);">${fmt(v)}</span></div>`)
          .join('');
        if (breakdown) {
          html += `<div class="card mt-16"><div class="card-title">Downloads by Platform</div><div class="card-text">${breakdown}</div></div>`;
        }
      }
      html += `</div></div></div></section>`;

      // Features
      if (pack.features && pack.features.length > 0) {
        html += `<section class="section" style="background:var(--bg-secondary);"><div class="container"><p class="section-label">Features</p><h2>What's Included</h2><div class="rich-content mt-24"><ul>${pack.features.map(f => `<li>${f}</li>`).join('')}</ul></div></div></section>`;
      }

      // Gallery
      const gallery = pack.modrinthGallery || [];
      if (gallery.length > 0) {
        html += `<section class="section"><div class="container"><p class="section-label">Gallery</p><h2>Screenshots</h2><div class="gallery-grid mt-24">`;
        gallery.slice(0, 5).forEach((g, i) => {
          const url = g.raw_url || g.url;
          const title = g.title || 'Screenshot';
          html += i === 0
            ? `<div class="gallery-item large"><img src="${url}" alt="${title}" style="width:100%;height:100%;object-fit:cover;"></div>`
            : `<div class="gallery-item"><img src="${url}" alt="${title}" style="width:100%;height:100%;object-fit:cover;"></div>`;
        });
        html += `</div></div></section>`;
      }

      // Download links
      if (pack.downloadUrls) {
        const links = Object.entries(pack.downloadUrls).map(([k, url]) => {
          const label = k.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase());
          const count = pack.downloadCounts?.[k] ? ` <span style="font-size:10px;opacity:0.6">(${fmt(pack.downloadCounts[k])})</span>` : '';
          return `<a href="${url}" target="_blank" rel="noopener" class="btn btn-primary">${label}${count}</a>`;
        }).join(' ');
        html += `<section class="section" style="background:var(--bg-secondary);"><div class="container"><p class="section-label">Download</p><h2>Get the Pack</h2><div class="mt-24" style="display:flex;gap:8px;flex-wrap:wrap;">${links}</div></div></section>`;
      }

      // Version history
      const packVersions = versions.filter(v => v.packId === (pack.modrinthSlug || pack.id));
      if (packVersions.length > 0) {
        html += `<section class="section"><div class="container"><p class="section-label">Versions</p><h2>Version History</h2><div class="version-timeline mt-24">`;
        packVersions.forEach(v => {
          const vlinks = Object.entries(v.downloadLinks || {}).map(([p, url]) =>
            `<a href="${url}" target="_blank" rel="noopener" class="btn btn-sm">${p.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}</a>`
          ).join('');
          const highlights = (v.highlights || []).map(h => `<li>${h}</li>`).join('');
          const dlBadge = v.modrinthDownloads ? `<span class="pill pill-success">${fmt(v.modrinthDownloads)} dl</span>` : '';
          html += `
            <div class="version-entry">
              <div class="version-meta">
                <div class="version-number">${v.version}</div>
                <div class="version-date">${formatDate ? formatDate(v.releaseDate) : v.releaseDate}</div>
                <div class="version-size">${v.fileSize}</div>
              </div>
              <div class="version-body">
                <div class="version-edition">
                  ${v.versionType ? `<span class="pill pill-info">${v.versionType}</span>` : ''}
                  ${v.supportedMinecraftVersions?.length ? `<span class="pill">${v.supportedMinecraftVersions.join(', ')}</span>` : ''}
                  ${dlBadge}
                </div>
                ${highlights ? `<ul class="version-highlights">${highlights}</ul>` : ''}
                <div class="version-actions">${vlinks}</div>
              </div>
            </div>`;
        });
        html += `</div></div></section>`;
      }

      // Changelog
      const packChangelog = changelog.filter(e => e.packId === (pack.modrinthSlug || pack.id));
      if (packChangelog.length > 0) {
        html += `<section class="section" style="background:var(--bg-secondary);"><div class="container"><p class="section-label">Changelog</p><h2>What's New</h2><div class="mt-24">`;
        packChangelog.forEach(entry => {
          html += `<div class="changelog-entry"><div class="changelog-header"><div class="changelog-version">${entry.version}</div><div class="changelog-date">${formatDate ? formatDate(entry.releaseDate) : entry.releaseDate}</div></div>`;
          const secs = [
            { key: 'features', title: 'New Features', cls: 'features' },
            { key: 'improvements', title: 'Improvements', cls: 'improvements' },
            { key: 'fixes', title: 'Bug Fixes', cls: 'fixes' },
            { key: 'compatibilityChanges', title: 'Compatibility Changes', cls: 'compatibility' },
            { key: 'knownIssues', title: 'Known Issues', cls: 'knownissues' }
          ];
          secs.forEach(s => {
            if (entry[s.key]?.length) {
              html += `<div class="changelog-section changelog-section--${s.cls}"><div class="changelog-section-title">${s.title}</div><ul>${entry[s.key].map(i => `<li>${i}</li>`).join('')}</ul></div>`;
            }
          });
          html += `</div>`;
        });
        html += `</div></div></section>`;
      }

      // Compatibility
      if (pack.compatibility) {
        const java = (pack.compatibility.java || []).join(', ');
        const bedrock = (pack.compatibility.bedrock || []).join(', ');
        html += `<section class="section"><div class="container"><p class="section-label">Compatibility</p><h2>Supported Versions</h2><div class="grid-2 mt-24">
          <div class="card"><div class="card-title">Java Edition</div><div class="card-text">${java || 'Not supported'}</div></div>
          <div class="card"><div class="card-title">Bedrock Edition</div><div class="card-text">${bedrock || 'Not supported'}</div></div>
        </div></div></section>`;
      }

      // Installation
      const instJava = pack.installInstructions?.java;
      const instBedrock = pack.installInstructions?.bedrock;
      if (instJava?.length || instBedrock?.length) {
        html += `<section class="section" style="background:var(--bg-secondary);"><div class="container"><p class="section-label">Installation</p><h2>How to Install</h2><div class="grid-2 mt-24">`;
        if (instJava?.length) {
          html += `<div class="card"><div class="card-title">Java Edition</div><div class="card-text"><ol style="padding-left:20px;margin:0;">${instJava.map(s => `<li>${s}</li>`).join('')}</ol></div></div>`;
        }
        if (instBedrock?.length) {
          html += `<div class="card"><div class="card-title">Bedrock Edition</div><div class="card-text"><ol style="padding-left:20px;margin:0;">${instBedrock.map(s => `<li>${s}</li>`).join('')}</ol></div></div>`;
        }
        html += `</div></div></section>`;
      }

      // Recommended settings
      if (pack.recommendedSettings?.java) {
        const rows = Object.entries(pack.recommendedSettings.java).map(([k, v]) =>
          `<tr><td style="padding:8px 12px;border-bottom:1px solid var(--border-color);font-size:13px;color:var(--text-muted);">${k}</td><td style="padding:8px 12px;border-bottom:1px solid var(--border-color);font-size:13px;color:var(--text-secondary);">${v}</td></tr>`
        ).join('');
        html += `<section class="section"><div class="container"><p class="section-label">Settings</p><h2>Recommended Settings</h2><div class="card mt-24"><div class="card-title">Java Edition</div><div class="card-text"><table style="width:100%;border-collapse:collapse;">${rows}</table></div></div></div></section>`;
      }

      // Related packs
      const related = packs.filter(p => p.id !== packId);
      if (related.length > 0) {
        html += `<section class="section" style="background:var(--bg-secondary);"><div class="container"><p class="section-label">Related</p><h2>Related Packs</h2><div class="mt-24">`;
        related.slice(0, 3).forEach(r => {
          html += `<a href="/pages/pack.html?id=${r.id}" class="pack-card" style="margin-bottom:12px;">
            <div class="pack-card-thumb">${r.name}<br>Preview</div>
            <div class="pack-card-body"><h3>${r.name}</h3><p>${r.tagline || ''}</p></div>
          </a>`;
        });
        html += `</div></div></section>`;
      }

      packContainer.innerHTML = html;
    }
  }

  // ══════════════════════════════════════════════════════
  // DOWNLOADS PAGE
  // ══════════════════════════════════════════════════════
  const downloadsContainer = document.getElementById('downloadsContainer');
  if (downloadsContainer) {
    // Search and filter
    let html = `
      <div class="page-header">
        <div class="container">
          <h1>Downloads</h1>
          <p>Download packs for your platform. ${D.cumulativeDownloads ? `${fmt(D.cumulativeDownloads)}+ total downloads across all platforms.` : ''}</p>
        </div>
      </div>
      <section class="section" style="padding-bottom:0;">
        <div class="container">
          <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center;margin-bottom:32px;">
            <input type="text" class="input" id="dlSearch" placeholder="Search versions..." style="max-width:320px;">
            <select class="select" id="dlEdition" style="max-width:200px;">
              <option value="all">All Editions</option>
              <option value="Java">Java</option>
              <option value="Bedrock">Bedrock</option>
            </select>
          </div>
        </div>
      </section>
      <section class="section" style="padding-bottom:0;">
        <div class="container">
          <p class="section-label">Latest Release</p>
          <h2>Latest Versions</h2>
          <div class="mt-24">`;

    // Show latest version per pack
    const seenPacks = new Set();
    for (const v of versions) {
      if (seenPacks.has(v.packId)) continue;
      seenPacks.add(v.packId);
      const packName = packs.find(p => p.id === v.packId || p.modrinthSlug === v.packId)?.name || v.packId;
      const vlinks = Object.entries(v.downloadLinks || {}).map(([p, url]) =>
        `<a href="${url}" target="_blank" rel="noopener" class="btn">${p.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}</a>`
      ).join('');
      html += `
        <div class="card" style="margin-bottom:16px;" data-pack="${v.packId}" data-edition="${v.edition || 'Java'}">
          <div class="card-title">${packName} ${v.version}</div>
          <div class="card-text mb-24">
            Released ${formatDate ? formatDate(v.releaseDate) : v.releaseDate} · ${v.fileSize} · ${v.supportedMinecraftVersions?.join(', ') || ''}
            ${v.modrinthDownloads ? `· <span style="color:var(--success);">${fmt(v.modrinthDownloads)} downloads</span>` : ''}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">${vlinks}</div>
        </div>`;
    }

    html += `</div></div></section>`;

    // Platform cards
    if (packs.length > 0) {
      html += `<section class="section"><div class="container"><p class="section-label">Platforms</p><h2>Download Platforms</h2><div class="downloads-showcase mt-24">`;
      const pack = packs[0];
      const dc = pack.downloadCounts || {};
      const platforms = [
        { name: 'CurseForge (Java)', info: `Java Edition ${dc.curseforge ? `· ${fmt(dc.curseforge)} downloads` : ''}`, url: pack.downloadUrls?.curseforge },
        { name: 'Modrinth (Java)', info: `Java Edition ${dc.modrinth ? `· ${fmt(dc.modrinth)} downloads` : ''}`, url: pack.downloadUrls?.modrinth },
        { name: 'PlanetMinecraft (Java)', info: `Java Edition ${dc.planetminecraft ? `· ${fmt(dc.planetminecraft)} downloads` : ''}`, url: pack.downloadUrls?.planetminecraft },
        { name: 'CurseForge (Bedrock)', info: 'Bedrock Edition 1.21+', url: pack.downloadUrls?.curseforgeBedrock },
        { name: 'MCPEDL (Bedrock)', info: 'Bedrock Edition 1.21+', url: pack.downloadUrls?.mcpedl }
      ];
      platforms.forEach(pl => {
        if (pl.url) {
          html += `<div class="download-card"><h3>${pl.name}</h3><p class="version-info">${pl.info}</p><a href="${pl.url}" target="_blank" rel="noopener" class="btn btn-primary btn-sm" style="margin-top:auto;">Download</a></div>`;
        }
      });
      html += `</div></div></section>`;
    }

    // Version timeline
    if (versions.length > 0) {
      html += `<section class="section" style="background:var(--bg-secondary);"><div class="container"><p class="section-label">History</p><h2>Version History</h2><div class="version-timeline mt-24" id="versionTimeline">`;
      versions.forEach(v => {
        const vlinks = Object.entries(v.downloadLinks || {}).map(([p, url]) =>
          `<a href="${url}" target="_blank" rel="noopener" class="btn btn-sm">${p.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}</a>`
        ).join('');
        const highlights = (v.highlights || []).map(h => `<li>${h}</li>`).join('');
        const dlBadge = v.modrinthDownloads ? `<span class="pill pill-success">${fmt(v.modrinthDownloads)} dl</span>` : '';
        html += `
          <div class="version-entry" data-pack="${v.packId}" data-edition="${v.edition || v.versionType || ''}">
            <div class="version-meta">
              <div class="version-number">${v.version}</div>
              <div class="version-date">${formatDate ? formatDate(v.releaseDate) : v.releaseDate}</div>
              <div class="version-size">${v.fileSize}</div>
            </div>
            <div class="version-body">
              <div class="version-edition">
                ${v.versionType ? `<span class="pill pill-info">${v.versionType}</span>` : ''}
                <span class="pill">${v.supportedMinecraftVersions?.join(', ') || ''}</span>
                ${dlBadge}
              </div>
              ${highlights ? `<ul class="version-highlights">${highlights}</ul>` : ''}
              <div class="version-actions">${vlinks}</div>
            </div>
          </div>`;
      });
      html += `</div></div></section>`;
    }

    downloadsContainer.innerHTML = html;

    // Wire up search/filter
    const searchInput = document.getElementById('dlSearch');
    const editionSelect = document.getElementById('dlEdition');
    const versionEntries = document.querySelectorAll('.version-entry');

    function filterVersions() {
      const search = (searchInput?.value || '').toLowerCase();
      const edition = editionSelect?.value || 'all';
      versionEntries.forEach(el => {
        const text = el.textContent.toLowerCase();
        const ed = el.dataset.edition || '';
        const editionMatch = edition === 'all' || ed.toLowerCase().includes(edition.toLowerCase()) || (edition === 'Both' && (!ed || ed === 'Both'));
        const searchMatch = !search || text.includes(search);
        el.style.display = (editionMatch && searchMatch) ? '' : 'none';
      });
    }

    if (searchInput) searchInput.addEventListener('input', filterVersions);
    if (editionSelect) editionSelect.addEventListener('change', filterVersions);
  }

  // ══════════════════════════════════════════════════════
  // CHANGELOG PAGE
  // ══════════════════════════════════════════════════════
  const changelogContainer = document.getElementById('changelogContainer');
  if (changelogContainer) {
    if (changelog.length === 0) {
      changelogContainer.innerHTML = '<div class="page-header"><div class="container"><h1>Changelog</h1><p>No changelog entries available.</p></div></div>';
    } else {
      let html = `
        <div class="page-header">
          <div class="container">
            <h1>Changelog</h1>
            <p>Full version history with features, improvements, and fixes.</p>
          </div>
        </div>
        <section class="section" style="padding-bottom:0;">
          <div class="container">
            <div style="margin-bottom:32px;">
              <input type="text" class="input" id="clSearch" placeholder="Search changelog..." style="max-width:400px;">
            </div>
            <div class="faq-categories" id="clFilters">
              <button class="faq-category-btn active" data-filter="all">All</button>
              ${[...new Set(changelog.map(e => e.packId))].map(id => {
                const name = packs.find(p => p.id === id || p.modrinthSlug === id)?.name || id;
                return `<button class="faq-category-btn" data-filter="${id}">${name}</button>`;
              }).join('')}
            </div>
          </div>
        </section>
        <section class="section"><div class="container" id="clEntries">`;

      function buildEntry(entry) {
        let ehtml = `<div class="changelog-entry" data-pack="${entry.packId || ''}">
          <div class="changelog-header">
            <div class="changelog-version">${entry.version} <span class="pill pill-info" style="margin-left:8px;font-size:9px;vertical-align:middle;">${entry.packId || 'Pack'}</span></div>
            <div class="changelog-date">${formatDate ? formatDate(entry.releaseDate) : entry.releaseDate}</div>
          </div>`;
        const secs = [
          { key: 'features', title: 'New Features', cls: 'features' },
          { key: 'improvements', title: 'Improvements', cls: 'improvements' },
          { key: 'fixes', title: 'Bug Fixes', cls: 'fixes' },
          { key: 'compatibilityChanges', title: 'Compatibility Changes', cls: 'compatibility' },
          { key: 'knownIssues', title: 'Known Issues', cls: 'knownissues' }
        ];
        secs.forEach(s => {
          if (entry[s.key]?.length) {
            ehtml += `<div class="changelog-section changelog-section--${s.cls}"><div class="changelog-section-title">${s.title}</div><ul>${entry[s.key].map(i => `<li>${i}</li>`).join('')}</ul></div>`;
          }
        });
        ehtml += `</div>`;
        return ehtml;
      }

      const allEntries = changelog.map(buildEntry).join('');
      html += `<div id="clEntriesInner">${allEntries}</div></div></section>`;
      changelogContainer.innerHTML = html;

      // Search/filter
      const clSearch = document.getElementById('clSearch');
      const clFilters = document.querySelectorAll('#clFilters .faq-category-btn');
      const clEntries = document.querySelectorAll('#clEntriesInner .changelog-entry');

      function filterChangelog() {
        const search = (clSearch?.value || '').toLowerCase();
        const activeFilter = document.querySelector('#clFilters .faq-category-btn.active');
        const filter = activeFilter?.dataset?.filter || 'all';
        
        clEntries.forEach(el => {
          const text = el.textContent.toLowerCase();
          const packMatch = filter === 'all' || el.dataset.pack === filter;
          const searchMatch = !search || text.includes(search);
          el.style.display = (packMatch && searchMatch) ? '' : 'none';
        });
      }

      if (clSearch) clSearch.addEventListener('input', filterChangelog);
      clFilters.forEach(btn => {
        btn.addEventListener('click', function () {
          clFilters.forEach(b => b.classList.remove('active'));
          this.classList.add('active');
          filterChangelog();
        });
      });
    }
  }

  // ══════════════════════════════════════════════════════
  // FAQ PAGE
  // ══════════════════════════════════════════════════════
  const faqContainer = document.getElementById('faqContainer');
  if (faqContainer && D.faq) {
    const { categories, articles } = D.faq;
    let html = `
      <div class="page-header">
        <div class="container">
          <h1>Knowledge Base</h1>
          <p>Frequently asked questions.</p>
        </div>
      </div>
      <section class="section">
        <div class="container">
          <div class="faq-search">
            <input type="text" class="input" id="faqSearch" placeholder="Search articles..." style="max-width:400px;">
          </div>
          <div class="faq-categories" id="faqCategories">
            <button class="faq-category-btn active" data-category="all">All</button>
            ${categories.map(c => `<button class="faq-category-btn" data-category="${c.id}">${c.name}</button>`).join('')}
          </div>
          <div id="faqArticles">`;

    function getCatName(id) { return categories.find(c => c.id === id)?.name || id; }

    articles.forEach(a => {
      const related = (a.relatedArticles || []).map(relId => {
        const rel = articles.find(r => r.id === relId);
        return rel ? `<a href="#" data-article-id="${rel.id}">${rel.title}</a>` : '';
      }).filter(Boolean).join('');

      html += `
        <div class="faq-article" data-category="${a.category}" data-article-id="${a.id}">
          <button class="faq-question" onclick="window.BetterBedwars?.toggleFAQ(this.closest('.faq-article'))">
            ${a.title}
            <span class="pill" style="flex-shrink:0;margin-left:auto;">${getCatName(a.category)}</span>
          </button>
          <div class="faq-answer">
            ${a.content}
            ${related ? `<div class="faq-related"><div class="faq-related-title">Related</div><div class="faq-related-links">${related}</div></div>` : ''}
          </div>
        </div>`;
    });

    html += `</div></div></section>`;
    faqContainer.innerHTML = html;

    // Wire up
    const faqSearch = document.getElementById('faqSearch');
    const faqCatBtns = document.querySelectorAll('#faqCategories .faq-category-btn');
    const faqArticles = document.querySelectorAll('#faqArticles .faq-article');

    function filterFAQ() {
      const search = (faqSearch?.value || '').toLowerCase();
      const active = document.querySelector('#faqCategories .faq-category-btn.active');
      const cat = active?.dataset?.category || 'all';
      faqArticles.forEach(el => {
        const text = el.textContent.toLowerCase();
        const catMatch = cat === 'all' || el.dataset.category === cat;
        const searchMatch = !search || text.includes(search);
        el.style.display = (catMatch && searchMatch) ? '' : 'none';
      });
    }

    if (faqSearch) faqSearch.addEventListener('input', filterFAQ);
    faqCatBtns.forEach(btn => {
      btn.addEventListener('click', function () {
        faqCatBtns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        filterFAQ();
      });
    });

    // Related article links
    document.querySelectorAll('.faq-related-links a').forEach(link => {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        const id = this.dataset.articleId;
        const article = document.querySelector(`.faq-article[data-article-id="${id}"]`);
        if (article) {
          document.querySelectorAll('.faq-article.open').forEach(el => el.classList.remove('open'));
          article.classList.add('open');
          article.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    });
  }

  // ══════════════════════════════════════════════════════
  // SERVER PAGE
  // ══════════════════════════════════════════════════════
  const serverContainer = document.getElementById('serverContainer');
  if (serverContainer && D.server) {
    const s = D.server;
    let html = `
      <section class="server-hero">
        <div class="container">
          <p class="section-label">Minecraft Server</p>
          <h1>${s.name || 'Better Bedwars Server'}</h1>
          <p style="max-width:560px;margin:16px auto 24px;">${s.description || ''}</p>
          <div class="server-ip-box">
            <span class="server-status server-status--online">
              <span class="server-status-dot server-status-dot--online"></span> Online
            </span>
            <span class="server-ip-text">${s.ip || 'play.betterbedwars.com'}</span>
          </div>
          <div class="mt-16">
            <a href="https://discord.gg/jADnherbZS" target="_blank" rel="noopener" class="btn btn-primary">Join Discord</a>
          </div>
        </div>
      </section>`;

    if (s.joinInstructions) {
      html += `<section class="section"><div class="container"><div class="grid-2">
        <div><p class="section-label">Join</p><h2>How to Connect</h2><div class="rich-content"><ol>${s.joinInstructions.map(i => `<li>${i}</li>`).join('')}</ol></div></div>
        <div><p class="section-label">Info</p><h2>Server Details</h2><div class="rich-content"><p>IP: <strong style="color:var(--accent);font-family:var(--font-display);">${s.ip}</strong></p><p>Versions: ${(s.supportedVersions || []).join(', ')}</p></div></div>
      </div></div></section>`;
    }

    if (s.features) {
      html += `<section class="section" style="background:var(--bg-secondary);"><div class="container"><p class="section-label">Features</p><h2>Server Features</h2><div class="features-grid mt-24">`;
      s.features.forEach(f => {
        html += `<div class="feature-card"><div class="feature-icon"><svg viewBox="0 0 24 24"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></div><h3>${f}</h3></div>`;
      });
      html += `</div></div></section>`;
    }

    if (s.staff) {
      html += `<section class="section"><div class="container"><p class="section-label">Staff</p><h2>Meet the Team</h2><div class="staff-grid mt-24">`;
      s.staff.forEach(m => {
        html += `<div class="staff-card"><div class="staff-avatar">${m.name?.[0] || '?'}</div><div class="staff-name">${m.name}</div><div class="staff-role">${m.role}</div></div>`;
      });
      html += `</div></div></section>`;
    }

    if (s.rules) {
      html += `<section class="section" style="background:var(--bg-secondary);"><div class="container"><p class="section-label">Rules</p><h2>Server Rules</h2><div class="rich-content mt-24"><ul>${s.rules.map(r => `<li>${r}</li>`).join('')}</ul></div></div></section>`;
    }

    if (s.supportedVersions) {
      html += `<section class="section"><div class="container"><p class="section-label">Compatibility</p><h2>Supported Versions</h2><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:24px;">${s.supportedVersions.map(v => `<span class="pill pill-info">${v}</span>`).join('')}</div></div></section>`;
    }

    serverContainer.innerHTML = html;
  }

  // Log success
  console.log(`[Site] Loaded ${packs.length} packs, ${versions.length} versions, ${changelog.length} changelog entries`);
})();