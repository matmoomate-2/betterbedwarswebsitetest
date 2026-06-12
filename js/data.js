/**
 * Data Loader for Better Bedwars
 * 
 * Central data management system that:
 * 1. Auto-generates pack pages from Modrinth cache (in data/modrinth-cache.json)
 * 2. Merges with manual JSON data files for overrides/additions
 * 
 * To change which packs appear on the website:
 * 1. Edit MODRINTH_COLLECTION_URL in scripts/fetch-modrinth.cjs
 * 2. Run: node scripts/fetch-modrinth.cjs
 * 3. All packs from the new collection appear automatically
 * 
 * Manual packs in data/packs.json are still supported for overrides.
 */

const DataLoader = {
  _cache: {},

  async load(path) {
    if (this._cache[path]) return this._cache[path];
    try {
      const res = await fetch(path);
      if (!res.ok) throw new Error(`Failed to load ${path}: ${res.status}`);
      const data = await res.json();
      this._cache[path] = data;
      return data;
    } catch (err) {
      console.warn(`DataLoader: ${err.message}`);
      return null;
    }
  },

  formatNumber(num) {
    if (!num && num !== 0) return 'N/A';
    return num.toLocaleString('en-US');
  },

  formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-GB', {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  },

  async getModrinthCache() {
    return await this.load('data/modrinth-cache.json');
  },

  /**
   * Get all packs — auto-generated from Modrinth cache + manual overrides.
   * No manual config needed for packs found in the Modrinth collection.
   * @returns {Promise<Array>}
   */
  async getPacks() {
    const manualData = await this.load('data/packs.json');
    const manualPacks = (manualData && manualData.packManuals) ? [...manualData.packManuals] : [];
    const modrinthCache = await this.getModrinthCache() || [];

    // Auto-generate packs from Modrinth cache for any project not in manual config
    const manualSlugs = manualPacks.map(m => m.modrinthSlug).filter(Boolean);
    const autoPacks = [];

    for (const modProject of modrinthCache) {
      if (!manualSlugs.includes(modProject.slug)) {
        // Auto-generate a pack entry from Modrinth data
        const latestVersion = modProject.versions && modProject.versions[0];
        autoPacks.push({
          id: modProject.slug,
          name: modProject.title,
          tagline: `${modProject.downloads.toLocaleString()} downloads on Modrinth`,
          description: modProject.description || `${modProject.title} — a Minecraft resource pack.`,
          features: [],
          compatibility: { java: ["1.8.9+"], bedrock: [] },
          supportedEditions: ["Java Edition"],
          category: modProject.categories && modProject.categories.length > 0
            ? modProject.categories[0]
            : 'Resource Pack',
          modrinthSlug: modProject.slug,
          downloadCounts: { modrinth: modProject.downloads },
          downloadUrls: {
            modrinth: `https://modrinth.com/resourcepack/${modProject.slug}`
          },
          latestVersion: latestVersion ? latestVersion.version_number : '1.0.0',
          installInstructions: {
            java: ["Download from Modrinth and install like any resource pack."],
            bedrock: []
          },
          recommendedSettings: { java: {} },
          // Enriched with Modrinth data
          modrinthData: modProject,
          totalDownloads: modProject.downloads,
          modrinthDownloads: modProject.downloads,
          modrinthFollowers: modProject.followers,
          modrinthIcon: modProject.icon_url,
          modrinthGallery: modProject.gallery || []
        });
      }
    }

    // Process manual packs (merge with Modrinth data)
    const mergedPacks = manualPacks.map(manual => {
      const modrinth = modrinthCache.find(m => m.slug === manual.modrinthSlug);
      let mergedCounts = { ...(manual.downloadCounts || {}) };
      if (modrinth) {
        mergedCounts.modrinth = modrinth.downloads;
      }
      const totalDownloads = Object.values(mergedCounts).reduce((sum, val) => sum + (val || 0), 0);

      return {
        ...manual,
        modrinthData: modrinth || null,
        downloadCounts: mergedCounts,
        totalDownloads: totalDownloads,
        modrinthDownloads: modrinth ? modrinth.downloads : null,
        modrinthFollowers: modrinth ? modrinth.followers : null,
        modrinthIcon: modrinth ? modrinth.icon_url : null,
        modrinthGallery: modrinth ? modrinth.gallery : []
      };
    });

    // Return all packs: manual first, then auto-generated
    return [...mergedPacks, ...autoPacks];
  },

  async getPack(id) {
    const packs = await this.getPacks();
    return packs.find(p => p.id === id) || null;
  },

  async getVersions() {
    const manualData = await this.load('data/versions.json');
    let manualVersions = manualData ? [...manualData.versions] : [];

    const modrinthCache = await this.getModrinthCache() || [];
    for (const modProject of modrinthCache) {
      for (const v of modProject.versions || []) {
        const exists = manualVersions.some(mv =>
          mv.version === v.version_number && mv.packId === modProject.slug
        );
        if (!exists) {
          manualVersions.push({
            version: v.version_number,
            packId: modProject.slug,
            releaseDate: v.date_published,
            downloadUrl: v.files && v.files[0] ? v.files[0].url : '',
            fileSize: v.files && v.files[0] ? this._formatBytes(v.files[0].size) : 'Unknown',
            supportedMinecraftVersions: v.game_versions || [],
            edition: 'Java',
            highlights: [],
            downloadLinks: {
              modrinth: v.files && v.files[0] ? v.files[0].url : ''
            },
            versionType: v.version_type,
            modrinthDownloads: v.downloads,
            changelog: v.changelog || ''
          });
        }
      }
    }

    return manualVersions.sort((a, b) => new Date(b.releaseDate) - new Date(a.releaseDate));
  },

  async getVersionsForPack(packId) {
    const versions = await this.getVersions();
    return versions.filter(v => v.packId === packId);
  },

  async getLatestVersion(packId) {
    const versions = await this.getVersionsForPack(packId);
    return versions.length > 0 ? versions[0] : null;
  },

  async getChangelog() {
    const manualData = await this.load('data/changelog.json');
    let entries = manualData ? [...manualData.entries] : [];

    const modrinthCache = await this.getModrinthCache() || [];
    for (const modProject of modrinthCache) {
      for (const v of modProject.versions || []) {
        if (v.changelog && v.changelog.trim()) {
          const parsed = this._parseChangelog(v.changelog);
          const exists = entries.some(e => e.version === v.version_number);
          if (!exists) {
            entries.push({
              version: v.version_number,
              packId: modProject.slug,
              releaseDate: v.date_published,
              features: parsed.features,
              improvements: parsed.improvements,
              fixes: parsed.fixes,
              compatibilityChanges: parsed.compatibilityChanges,
              knownIssues: parsed.knownIssues
            });
          }
        }
      }
    }

    return entries.sort((a, b) => new Date(b.releaseDate) - new Date(a.releaseDate));
  },

  async getChangelogForPack(packId) {
    const entries = await this.getChangelog();
    return entries.filter(e => e.packId === packId);
  },

  async getFAQ() {
    return await this.load('data/faq.json');
  },

  async getAnnouncements() {
    const data = await this.load('data/announcements.json');
    if (!data) return [];
    return data.announcements.sort((a, b) => new Date(b.date) - new Date(a.date));
  },

  async getFeaturedAnnouncements() {
    const all = await this.getAnnouncements();
    return all.filter(a => a.featured);
  },

  async getServerInfo() {
    return await this.load('data/server.json');
  },

  async getAnnouncementsForPack(packId) {
    const all = await this.getAnnouncements();
    return all.filter(a => a.packId === packId);
  },

  async getCumulativeDownloads() {
    const packs = await this.getPacks();
    let total = 0;
    for (const pack of packs) {
      const counts = pack.downloadCounts || {};
      total += Object.values(counts).reduce((s, v) => s + (v || 0), 0);
    }
    return total;
  },

  async getModrinthDownloads() {
    const cache = await this.getModrinthCache() || [];
    return cache.reduce((sum, p) => sum + (p.downloads || 0), 0);
  },

  _parseChangelog(text) {
    const features = [];
    const improvements = [];
    const fixes = [];
    const compatibilityChanges = [];
    const knownIssues = [];

    if (!text) return { features, improvements, fixes, compatibilityChanges, knownIssues };

    const lines = text.split('\n').filter(l => l.trim());

    for (const line of lines) {
      const trimmed = line.trim().replace(/^[-\*]\s*/, '');
      const lower = trimmed.toLowerCase();

      if (lower.startsWith('added') || lower.startsWith('new')) {
        features.push(trimmed);
      } else if (lower.startsWith('fixed') || lower.startsWith('fix')) {
        fixes.push(trimmed);
      } else if (lower.startsWith('changed') || lower.startsWith('made') || lower.startsWith('updated') || lower.startsWith('improved')) {
        improvements.push(trimmed);
      } else if (lower.startsWith('compat')) {
        compatibilityChanges.push(trimmed);
      } else if (lower.startsWith('known') || lower.startsWith('issue')) {
        knownIssues.push(trimmed);
      } else {
        improvements.push(trimmed);
      }
    }

    return { features, improvements, fixes, compatibilityChanges, knownIssues };
  },

  _formatBytes(bytes) {
    if (!bytes) return 'Unknown';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return parseFloat((bytes / Math.pow(1024, i)).toFixed(1)) + ' ' + sizes[i];
  }
};

window.formatNumber = function(n) { return DataLoader.formatNumber(n); };