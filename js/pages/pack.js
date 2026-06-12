/**
 * Individual pack page — fully data-driven.
 * Loads pack by URL parameter ?id=<packId>
 * Shows download counts from Modrinth + manual sources.
 */
(async function () {
  'use strict';

  await new Promise(resolve => {
    if (document.querySelector('.nav')) return resolve();
    const observer = new MutationObserver(() => {
      if (document.querySelector('.nav')) { observer.disconnect(); resolve(); }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  });

  const { formatDate } = window.BetterBedwars || {};
  const fmt = n => DataLoader.formatNumber(n);

  // Get pack ID from URL
  const params = new URLSearchParams(window.location.search);
  const packId = params.get('id');

  if (!packId) {
    document.getElementById('packTitle').textContent = 'Pack not found';
    document.getElementById('packTagline').textContent = 'No pack ID specified in the URL.';
    return;
  }

  const pack = await DataLoader.getPack(packId);
  if (!pack) {
    document.getElementById('packTitle').textContent = 'Pack not found';
    document.getElementById('packTagline').textContent = `The pack "${packId}" was not found.`;
    return;
  }

  // Set page title
  document.title = `${pack.name} — Better Bedwars`;

  // Header
  document.getElementById('packTitle').textContent = pack.name;
  document.getElementById('packTagline').textContent = pack.tagline;

  // Description
  const descEl = document.getElementById('packDescription');
  if (descEl) {
    descEl.innerHTML = `<p>${pack.description}</p>`;
  }

  // Details (with download counts)
  const detailsEl = document.getElementById('packDetails');
  if (detailsEl) {
    const editions = (pack.supportedEditions || []).map(e => `<span class="pill pill-info" style="margin-right:6px">${e}</span>`).join('');
    let downloadInfo = '';
    if (pack.totalDownloads) {
      downloadInfo = `
        <div class="card mt-16">
          <div class="card-title">Total Downloads</div>
          <div class="card-text" style="font-size:18px;font-family:var(--font-display);color:var(--accent);">${fmt(pack.totalDownloads)}+</div>
        </div>`;
    }
    // Show per-platform breakdown
    let platformBreakdown = '';
    if (pack.downloadCounts && Object.keys(pack.downloadCounts).length > 0) {
      platformBreakdown = Object.entries(pack.downloadCounts)
        .filter(([k, v]) => v > 0)
        .map(([k, v]) => `<div style="display:flex;justify-content:space-between;padding:4px 0;font-size:12px;border-bottom:1px solid var(--border-color);"><span style="color:var(--text-muted);text-transform:capitalize;">${k.replace(/([A-Z])/g, ' $1')}</span><span style="color:var(--text-primary);font-family:var(--font-display);">${fmt(v)}</span></div>`)
        .join('');
    }
    detailsEl.innerHTML = `
      <div class="card">
        <div class="card-title">Category</div>
        <div class="card-text">${pack.category || 'PVP'}</div>
      </div>
      <div class="card mt-16">
        <div class="card-title">Editions</div>
        <div class="card-text">${editions}</div>
      </div>
      <div class="card mt-16">
        <div class="card-title">Latest Version</div>
        <div class="card-text">${pack.latestVersion}</div>
      </div>
      ${downloadInfo}
      ${platformBreakdown ? `<div class="card mt-16"><div class="card-title">Downloads by Platform</div><div class="card-text">${platformBreakdown}</div></div>` : ''}
    `;
  }

  // Features
  const featuresEl = document.getElementById('packFeatures');
  if (featuresEl && pack.features) {
    featuresEl.innerHTML = `<ul>${pack.features.map(f => `<li>${f}</li>`).join('')}</ul>`;
  }

  // Screenshots (use Modrinth gallery when available)
  const screenshotsEl = document.getElementById('packScreenshots');
  if (screenshotsEl) {
    const gallery = pack.modrinthGallery && pack.modrinthGallery.length > 0
      ? pack.modrinthGallery : (pack.screenshots || []);
    
    if (gallery.length > 0) {
      screenshotsEl.innerHTML = gallery.map((s, i) => {
        const url = s.raw_url || s.url || s;
        const title = s.title || `Screenshot ${i + 1}`;
        return i === 0
          ? `<div class="gallery-item large"><img src="${url}" alt="${title}" style="width:100%;height:100%;object-fit:cover;"></div>`
          : `<div class="gallery-item"><img src="${url}" alt="${title}" style="width:100%;height:100%;object-fit:cover;"></div>`;
      }).join('');
    } else {
      screenshotsEl.innerHTML = `
        <div class="gallery-item large">Screenshot coming soon</div>
        <div class="gallery-item">Screenshot coming soon</div>
        <div class="gallery-item">Screenshot coming soon</div>
      `;
    }
  }

  // Download links
  const downloadEl = document.getElementById('packDownloadLinks');
  if (downloadEl && pack.downloadUrls) {
    const links = Object.entries(pack.downloadUrls).map(([platform, url]) => {
      const label = platform.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase()).replace('Bedrock', ' (Bedrock)');
      const count = pack.downloadCounts && pack.downloadCounts[platform]
        ? ` <span style="font-size:10px;opacity:0.6">(${fmt(pack.downloadCounts[platform])})</span>`
        : '';
      return `<a href="${url}" target="_blank" rel="noopener" class="btn btn-primary">${label}${count}</a>`;
    }).join(' ');
    downloadEl.innerHTML = `<div style="display:flex;gap:8px;flex-wrap:wrap;">${links}</div>`;
  }

  // Compatibility
  const compatEl = document.getElementById('packCompatibility');
  if (compatEl) {
    const java = (pack.compatibility?.java || []).join(', ');
    const bedrock = (pack.compatibility?.bedrock || []).join(', ');
    compatEl.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <div class="card-title">Java Edition</div>
          <div class="card-text">${java || 'Not supported'}</div>
        </div>
        <div class="card">
          <div class="card-title">Bedrock Edition</div>
          <div class="card-text">${bedrock || 'Not supported'}</div>
        </div>
      </div>
    `;
  }

  // Installation
  const installEl = document.getElementById('packInstall');
  if (installEl) {
    const javaSteps = (pack.installInstructions?.java || []).map(s => `<li>${s}</li>`).join('');
    const bedrockSteps = (pack.installInstructions?.bedrock || []).map(s => `<li>${s}</li>`).join('');
    installEl.innerHTML = `
      <div class="card">
        <div class="card-title">Java Edition</div>
        <div class="card-text"><ol style="padding-left:20px;margin:0;">${javaSteps || '<li>N/A</li>'}</ol></div>
      </div>
      <div class="card">
        <div class="card-title">Bedrock Edition</div>
        <div class="card-text"><ol style="padding-left:20px;margin:0;">${bedrockSteps || '<li>N/A</li>'}</ol></div>
      </div>
    `;
  }

  // Recommended settings
  const settingsEl = document.getElementById('packSettings');
  if (settingsEl && pack.recommendedSettings?.java) {
    const rows = Object.entries(pack.recommendedSettings.java).map(([k, v]) =>
      `<tr><td style="padding:8px 12px;border-bottom:1px solid var(--border-color);font-size:13px;color:var(--text-muted);">${k}</td><td style="padding:8px 12px;border-bottom:1px solid var(--border-color);font-size:13px;color:var(--text-secondary);">${v}</td></tr>`
    ).join('');
    settingsEl.innerHTML = `
      <div class="card">
        <div class="card-title">Java Edition Video Settings</div>
        <div class="card-text">
          <table style="width:100%;border-collapse:collapse;">${rows}</table>
        </div>
      </div>
    `;
  }

  // Version history
  const versionsEl = document.getElementById('packVersions');
  if (versionsEl) {
    const versions = await DataLoader.getVersionsForPack(pack.modrinthSlug || packId);
    if (versions.length > 0) {
      versionsEl.innerHTML = versions.map(v => {
        const links = Object.entries(v.downloadLinks || {}).map(([p, url]) => {
          const label = p.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase());
          return `<a href="${url}" target="_blank" rel="noopener" class="btn btn-sm">${label}</a>`;
        }).join('');
        const highlights = (v.highlights || []).map(h => `<li>${h}</li>`).join('');
        const downloadBadge = v.modrinthDownloads ? `<span class="pill pill-success">${fmt(v.modrinthDownloads)} dl</span>` : '';
        return `
          <div class="version-entry">
            <div class="version-meta">
              <div class="version-number">${v.version}</div>
              <div class="version-date">${formatDate ? formatDate(v.releaseDate) : v.releaseDate}</div>
              <div class="version-size">${v.fileSize}</div>
            </div>
            <div class="version-body">
              <div class="version-edition">
                ${v.versionType ? `<span class="pill pill-info">${v.versionType}</span>` : ''}
                <span class="pill">${v.supportedMinecraftVersions.join(', ')}</span>
                ${downloadBadge}
              </div>
              <ul class="version-highlights">${highlights}</ul>
              <div class="version-actions">${links}</div>
            </div>
          </div>
        `;
      }).join('');
    } else {
      versionsEl.innerHTML = '<div class="empty-state"><p>No version history available.</p></div>';
    }
  }

  // Changelog
  const changelogEl = document.getElementById('packChangelog');
  if (changelogEl) {
    const entries = await DataLoader.getChangelogForPack(pack.modrinthSlug || packId);
    if (entries.length > 0) {
      changelogEl.innerHTML = entries.map(entry => {
        const sections = [];
        if (entry.features?.length) {
          sections.push(`<div class="changelog-section changelog-section--features"><div class="changelog-section-title">New Features</div><ul>${entry.features.map(f => `<li>${f}</li>`).join('')}</ul></div>`);
        }
        if (entry.improvements?.length) {
          sections.push(`<div class="changelog-section changelog-section--improvements"><div class="changelog-section-title">Improvements</div><ul>${entry.improvements.map(i => `<li>${i}</li>`).join('')}</ul></div>`);
        }
        if (entry.fixes?.length) {
          sections.push(`<div class="changelog-section changelog-section--fixes"><div class="changelog-section-title">Bug Fixes</div><ul>${entry.fixes.map(f => `<li>${f}</li>`).join('')}</ul></div>`);
        }
        if (entry.compatibilityChanges?.length) {
          sections.push(`<div class="changelog-section changelog-section--compatibility"><div class="changelog-section-title">Compatibility Changes</div><ul>${entry.compatibilityChanges.map(c => `<li>${c}</li>`).join('')}</ul></div>`);
        }
        if (entry.knownIssues?.length) {
          sections.push(`<div class="changelog-section changelog-section--knownissues"><div class="changelog-section-title">Known Issues</div><ul>${entry.knownIssues.map(k => `<li>${k}</li>`).join('')}</ul></div>`);
        }
        return `
          <div class="changelog-entry">
            <div class="changelog-header">
              <div class="changelog-version">${entry.version}</div>
              <div class="changelog-date">${formatDate ? formatDate(entry.releaseDate) : entry.releaseDate}</div>
            </div>
            ${sections.join('')}
          </div>
        `;
      }).join('');
    } else {
      changelogEl.innerHTML = '<div class="empty-state"><p>No changelog entries available.</p></div>';
    }
  }

  // Related packs
  const relatedEl = document.getElementById('relatedPacks');
  if (relatedEl) {
    const allPacks = await DataLoader.getPacks();
    const related = allPacks.filter(p => p.id !== packId);
    if (related.length > 0) {
      relatedEl.innerHTML = related.map(p => `
        <a href="pack.html?id=${p.id}" class="pack-card" style="margin-bottom:12px;">
          <div class="pack-card-thumb">${p.name}<br>Preview</div>
          <div class="pack-card-body">
            <h3>${p.name}</h3>
            <p>${p.tagline}</p>
            <div class="pack-card-tags"><span class="pill">v${p.latestVersion}</span></div>
          </div>
        </a>
      `).join('');
    } else {
      relatedEl.innerHTML = '<div class="empty-state"><p>No related packs yet.</p></div>';
    }
  }
})();