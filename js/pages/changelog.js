/**
 * Changelog page — fully data-driven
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
  const entries = await DataLoader.getChangelog();
  const container = document.getElementById('changelogEntries');
  const searchInput = document.getElementById('changelogSearch');
  const filterBtns = document.querySelectorAll('#changelogFilters .faq-category-btn');

  if (!container) return;

  function buildEntryHTML(entry) {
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
      <div class="changelog-entry" data-pack="${entry.packId || ''}">
        <div class="changelog-header">
          <div class="changelog-version">${entry.version} <span class="pill pill-info" style="margin-left:8px;font-size:9px;vertical-align:middle;">${entry.packId || 'Better Bedwars'}</span></div>
          <div class="changelog-date">${formatDate ? formatDate(entry.releaseDate) : entry.releaseDate}</div>
        </div>
        ${sections.join('')}
      </div>
    `;
  }

  function render(filter = 'all', search = '') {
    const filtered = entries.filter(e => {
      const packMatch = filter === 'all' || e.packId === filter;
      const text = e.version + ' ' + (e.features || []).join(' ') + (e.improvements || []).join(' ') + (e.fixes || []).join(' ');
      const searchMatch = !search || text.toLowerCase().includes(search.toLowerCase());
      return packMatch && searchMatch;
    });

    if (filtered.length === 0) {
      container.innerHTML = '<div class="empty-state"><p>No changelog entries match your criteria.</p></div>';
      return;
    }

    container.innerHTML = filtered.map(buildEntryHTML).join('');
  }

  render();

  // Search
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      const activeFilter = document.querySelector('#changelogFilters .faq-category-btn.active');
      render(activeFilter?.dataset?.filter || 'all', this.value);
    });
  }

  // Filter buttons
  filterBtns.forEach(btn => {
    btn.addEventListener('click', function () {
      filterBtns.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      render(this.dataset.filter, searchInput?.value || '');
    });
  });
})();