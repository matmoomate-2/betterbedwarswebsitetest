/**
 * Packs listing page — data-driven with download counts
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

  const packs = await DataLoader.getPacks();
  const list = document.getElementById('packsList');
  const fmt = n => DataLoader.formatNumber(n);

  if (!list) return;

  if (!packs || packs.length === 0) {
    list.innerHTML = '<div class="empty-state"><p>No texture packs available yet.</p></div>';
    return;
  }

  list.innerHTML = packs.map((pack, i) => `
    <a href="pack.html?id=${pack.id}" class="pack-card fade-in fade-in-delay-${Math.min(i + 1, 4)}" style="margin-bottom: 16px;">
      <div class="pack-card-thumb">
        ${pack.modrinthIcon
          ? `<img src="${pack.modrinthIcon}" alt="${pack.name}" style="width:100%;height:100%;object-fit:cover;border-radius:5px;">`
          : `${pack.name}<br>Preview`}
      </div>
      <div class="pack-card-body">
        <h3>${pack.name}</h3>
        <p>${pack.description.length > 200 ? pack.description.substring(0, 200) + '...' : pack.description}</p>
        <div class="pack-card-tags">
          <span class="pill pill-info">${pack.category || 'PVP'}</span>
          ${(pack.supportedEditions || []).map(e => `<span class="pill">${e}</span>`).join('')}
          <span class="pill">v${pack.latestVersion}</span>
          ${pack.totalDownloads ? `<span class="pill pill-success">${fmt(pack.totalDownloads)} downloads</span>` : ''}
        </div>
      </div>
    </a>
  `).join('');
})();