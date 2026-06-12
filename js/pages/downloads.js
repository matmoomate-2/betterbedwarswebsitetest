/**
 * Downloads page — with Modrinth version & download count integration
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
  const packs = await DataLoader.getPacks();
  const versions = await DataLoader.getVersions();

  function getPackName(packId) {
    const pack = packs.find(p => p.id === packId || p.modrinthSlug === packId);
    return pack ? pack.name : packId;
  }

  // Populate pack filter
  const packFilter = document.getElementById('packFilter');
  if (packFilter && packs.length > 0) {
    packs.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.name;
      packFilter.appendChild(opt);
    });
  }

  // Render latest download card with download count
  const latestCard = document.getElementById('latestDownloadCard');
  const latestTitle = document.getElementById('latestVersionTitle');
  if (latestCard && versions.length > 0) {
    const latest = versions[0];
    const packName = getPackName(latest.packId);
    if (latestTitle) latestTitle.textContent = `${packName} ${latest.version}`;

    const links = Object.entries(latest.downloadLinks || {}).map(([platform, url]) => {
      const label = platform.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase());
      const dlCount = latest.modrinthDownloads ? ` (${fmt(latest.modrinthDownloads)})` : '';
      return `<a href="${url}" target="_blank" rel="noopener" class="btn">${label}${dlCount}</a>`;
    }).join('');

    latestCard.innerHTML = `
      <div class="card">
        <div class="card-title">Version ${latest.version}</div>
        <div class="card-text mb-24">
          Released ${formatDate ? formatDate(latest.releaseDate) : latest.releaseDate} · 
          ${latest.fileSize} · 
          ${latest.supportedMinecraftVersions.join(', ')}
          ${latest.modrinthDownloads ? `· <span style="color:var(--success);">${fmt(latest.modrinthDownloads)} downloads on Modrinth</span>` : ''}
        </div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          ${links}
        </div>
      </div>
    `;
  }

  // Render platform download cards with counts
  const platformSection = document.getElementById('platformDownloads');
  if (platformSection && packs.length > 0) {
    const pack = packs.find(p => p.id === 'betterbedwars-standard') || packs[0];
    const dc = pack.downloadCounts || {};
    platformSection.innerHTML = `
      <div class="download-card">
        <div class="download-card-icon"><svg viewBox="0 0 24 24"><path d="M4 16l4.5-4.5L12 14l3.5-3.5L20 10"/><path d="M20 10v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10"/><path d="M16 2h6v6"/></svg></div>
        <h3>CurseForge (Java)</h3>
        <p class="version-info">Java Edition 1.8.9+ ${dc.curseforge ? `· ${fmt(dc.curseforge)} downloads` : ''}</p>
        <p class="compat-info">Recommended for most users</p>
        <a href="${pack.downloadUrls.curseforge}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">Download</a>
      </div>
      <div class="download-card">
        <div class="download-card-icon"><svg viewBox="0 0 24 24"><path d="M4 16l4.5-4.5L12 14l3.5-3.5L20 10"/><path d="M20 10v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10"/><path d="M16 2h6v6"/></svg></div>
        <h3>Modrinth (Java)</h3>
        <p class="version-info">Java Edition 1.8.9+ ${dc.modrinth ? `· ${fmt(dc.modrinth)} downloads` : ''}</p>
        <p class="compat-info">Open-source platform</p>
        <a href="${pack.downloadUrls.modrinth}" target="_blank" rel="noopener" class="btn btn-sm">Download</a>
      </div>
      <div class="download-card">
        <div class="download-card-icon"><svg viewBox="0 0 24 24"><path d="M4 16l4.5-4.5L12 14l3.5-3.5L20 10"/><path d="M20 10v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10"/><path d="M16 2h6v6"/></svg></div>
        <h3>PlanetMinecraft (Java)</h3>
        <p class="version-info">Java Edition 1.8.9+ ${dc.planetminecraft ? `· ${fmt(dc.planetminecraft)} downloads` : ''}</p>
        <p class="compat-info">Alternative download</p>
        <a href="${pack.downloadUrls.planetminecraft}" target="_blank" rel="noopener" class="btn btn-sm">Download</a>
      </div>
      <div class="download-card">
        <div class="download-card-icon"><svg viewBox="0 0 24 24"><path d="M4 16l4.5-4.5L12 14l3.5-3.5L20 10"/><path d="M20 10v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10"/><path d="M16 2h6v6"/></svg></div>
        <h3>CurseForge (Bedrock)</h3>
        <p class="version-info">Bedrock Edition 1.21+</p>
        <p class="compat-info">For Windows 10/11, iOS, Android</p>
        <a href="${pack.downloadUrls.curseforgeBedrock}" target="_blank" rel="noopener" class="btn btn-sm">Download</a>
      </div>
      <div class="download-card">
        <div class="download-card-icon"><svg viewBox="0 0 24 24"><path d="M4 16l4.5-4.5L12 14l3.5-3.5L20 10"/><path d="M20 10v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10"/><path d="M16 2h6v6"/></svg></div>
        <h3>MCPEDL (Bedrock)</h3>
        <p class="version-info">Bedrock Edition 1.21+</p>
        <p class="compat-info">Bedrock community platform</p>
        <a href="${pack.downloadUrls.mcpedl}" target="_blank" rel="noopener" class="btn btn-sm">Download</a>
      </div>
    `;
  }

  // Render installation guides
  const installSection = document.getElementById('installGuides');
  if (installSection && packs.length > 0) {
    const pack = packs.find(p => p.id === 'betterbedwars-standard') || packs[0];
    const javaSteps = (pack.installInstructions?.java || []).map(s => `<li>${s}</li>`).join('');
    const bedrockSteps = (pack.installInstructions?.bedrock || []).map(s => `<li>${s}</li>`).join('');

    installSection.innerHTML = `
      <div class="card">
        <div class="card-title">Java Edition</div>
        <div class="card-text"><ol style="padding-left:20px;margin:0;">${javaSteps}</ol></div>
      </div>
      <div class="card">
        <div class="card-title">Bedrock Edition</div>
        <div class="card-text"><ol style="padding-left:20px;margin:0;">${bedrockSteps}</ol></div>
      </div>
    `;
  }

  // Render version timeline
  const timeline = document.getElementById('versionTimeline');
  if (timeline && versions.length > 0) {
    timeline.innerHTML = versions.map(v => {
      const links = Object.entries(v.downloadLinks || {}).map(([platform, url]) => {
        const label = platform.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase());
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
              ${v.versionType ? `<span class="pill pill-info">${v.versionType}</span>` : `<span class="pill">${v.edition || 'Java'}</span>`}
              <span class="pill">${v.supportedMinecraftVersions.join(', ')}</span>
              ${downloadBadge}
            </div>
            <ul class="version-highlights">${highlights}</ul>
            <div class="version-actions">${links}</div>
          </div>
        </div>
      `;
    }).join('');
  }

  // Search and filter
  const searchInput = document.getElementById('downloadSearch');
  const editionSelect = document.getElementById('editionFilter');
  const packSelect = document.getElementById('packFilter');

  function filterVersions() {
    if (!timeline) return;
    const entries = timeline.querySelectorAll('.version-entry');
    const search = (searchInput?.value || '').toLowerCase();
    const edition = editionSelect?.value || 'all';
    const packId = packSelect?.value || 'all';

    entries.forEach((entry, index) => {
      const text = entry.textContent.toLowerCase();
      const v = versions[index];
      const editionText = v?.edition || v?.versionType || '';
      const packMatch = packId === 'all' || v?.packId === packId;
      const editionMatch = edition === 'all' || editionText === edition || (edition === 'Both' && editionText === 'Both');
      const searchMatch = !search || text.includes(search);
      entry.style.display = (packMatch && editionMatch && searchMatch) ? '' : 'none';
    });
  }

  if (searchInput) searchInput.addEventListener('input', filterVersions);
  if (editionSelect) editionSelect.addEventListener('change', filterVersions);
  if (packSelect) packSelect.addEventListener('change', filterVersions);

})();