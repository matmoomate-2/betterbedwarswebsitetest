/**
 * Server page — data-driven from data/server.json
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

  const server = await DataLoader.getServerInfo();
  if (!server) return;

  // Server IP and status
  const ipEl = document.getElementById('serverIp');
  if (ipEl) ipEl.textContent = server.ip;

  // Description
  const descEl = document.getElementById('serverDescription');
  if (descEl) descEl.innerHTML = `<p>${server.description}</p>`;

  // Join instructions
  const joinEl = document.getElementById('joinInstructions');
  if (joinEl && server.joinInstructions) {
    joinEl.innerHTML = `<ol>${server.joinInstructions.map(s => `<li>${s}</li>`).join('')}</ol>`;
  }

  // Features
  const featuresEl = document.getElementById('serverFeatures');
  if (featuresEl && server.features) {
    featuresEl.innerHTML = server.features.map((f, i) => `
      <div class="feature-card fade-in fade-in-delay-${Math.min(i + 1, 4)}">
        <div class="feature-icon">
          <svg viewBox="0 0 24 24"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
        </div>
        <h3>${f}</h3>
      </div>
    `).join('');
  }

  // Staff
  const staffEl = document.getElementById('staffGrid');
  if (staffEl && server.staff) {
    staffEl.innerHTML = server.staff.map(m => `
      <div class="staff-card">
        <div class="staff-avatar">${m.name[0]}</div>
        <div class="staff-name">${m.name}</div>
        <div class="staff-role">${m.role}</div>
        <div style="margin-top: 8px; font-size: 11px; color: var(--text-very-faint); font-family: var(--font-display);">${m.minecraftUsername}</div>
      </div>
    `).join('');
  }

  // Rules
  const rulesEl = document.getElementById('serverRules');
  if (rulesEl && server.rules) {
    rulesEl.innerHTML = `<ul>${server.rules.map(r => `<li>${r}</li>`).join('')}</ul>`;
  }

  // Supported versions
  const versionsEl = document.getElementById('supportedVersions');
  if (versionsEl && server.supportedVersions) {
    versionsEl.innerHTML = `
      <div style="display: flex; gap: 8px; flex-wrap: wrap;">
        ${server.supportedVersions.map(v => `<span class="pill pill-info">${v}</span>`).join('')}
      </div>
    `;
  }
})();