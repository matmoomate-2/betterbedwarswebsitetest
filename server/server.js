/**
 * Better Bedwars Server
 * 
 * A single Node.js server that:
 * 1. Fetches ALL texture packs from a Modrinth Collection
 * 2. Merges with manual data (packs.json, etc.)
 * 3. Serves a single API endpoint with all data
 * 4. Serves static HTML pages
 * 
 * To change which packs appear: edit MODRINTH_COLLECTION_URL in config.json
 * To run: node server/server.js
 * To open: http://localhost:3000
 */

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

// ─── Config ───────────────────────────────────────────────
const CONFIG = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8'));
const PORT = CONFIG.port || 3000;
const COLLECTION_URL = CONFIG.modrinthCollection;
const ADDITIONAL_PROJECTS = CONFIG.additionalProjects || [];

const ROOT = path.join(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const PAGES_DIR = path.join(ROOT, 'pages');

// ─── Data Store (in-memory, refreshed on startup) ────────
let dataStore = {
  packs: [],
  versions: [],
  changelog: [],
  faq: null,
  announcements: [],
  server: null,
  cumulativeDownloads: 0,
  totalModrinthDownloads: 0,
  lastFetched: null
};

// ─── Modrinth API Helpers ─────────────────────────────────
function fetchURL(url) {
  return new Promise((resolve, reject) => {
    const mod = url.startsWith('https') ? https : http;
    mod.get(url, { headers: { 'User-Agent': 'BetterBedwarsServer/1.0' } }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) resolve(data);
        else if (res.statusCode === 404) resolve(null);
        else reject(new Error(`HTTP ${res.statusCode} for ${url}`));
      });
    }).on('error', reject);
  });
}

function fetchJSON(url) {
  return fetchURL(url).then(d => d ? JSON.parse(d) : null);
}

async function fetchModrinthCollection() {
  console.log('[Modrinth] Fetching collection...');
  
  // Extract collection slug from URL
  const match = COLLECTION_URL.match(/collection\/([^\/\?#]+)/);
  if (!match) {
    console.log('[Modrinth] Could not extract collection ID from URL');
    return ['betterbedwars'];
  }
  
  const collectionId = match[1];
  console.log(`[Modrinth] Collection ID: ${collectionId}`);
  
  // Search Modrinth for projects matching this collection
  const searchUrl = `https://api.modrinth.com/v2/search?facets=[[%22project_type:resourcepack%22]]&query=${encodeURIComponent(collectionId)}&limit=50`;
  const searchData = await fetchJSON(searchUrl);
  
  let slugs = [...ADDITIONAL_PROJECTS];
  
  if (searchData && searchData.hits) {
    for (const hit of searchData.hits) {
      if (hit.slug && !slugs.includes(hit.slug)) slugs.push(hit.slug);
    }
  }
  
  if (slugs.length === 0) {
    console.log('[Modrinth] No projects found, using default');
    slugs = ['betterbedwars'];
  }
  
  console.log(`[Modrinth] Found ${slugs.length} project(s): ${slugs.join(', ')}`);
  return slugs;
}

async function fetchModrinthProject(slug) {
  const project = await fetchJSON(`https://api.modrinth.com/v2/project/${slug}`);
  if (!project) return null;
  
  const versions = await fetchJSON(`https://api.modrinth.com/v2/project/${slug}/version`);
  
  return {
    id: project.id,
    slug: project.slug,
    title: project.title,
    description: project.description,
    downloads: project.downloads,
    followers: project.followers,
    icon_url: project.icon_url,
    gallery: (project.gallery || []).filter(g => g).map(g => ({
      url: g.url,
      raw_url: g.raw_url || g.url,
      title: g.title || '',
      description: g.description || null
    })),
    categories: project.categories || [],
    versions: (versions || []).map(v => ({
      id: v.id,
      version_number: v.version_number,
      date_published: v.date_published,
      downloads: v.downloads,
      changelog: v.changelog || '',
      version_type: v.version_type,
      game_versions: v.game_versions || [],
      files: (v.files || []).map(f => ({
        url: f.url,
        filename: f.filename,
        size: f.size,
        primary: f.primary || false
      }))
    }))
  };
}

// ─── Data Loading ─────────────────────────────────────────
function loadJSON(filename) {
  try {
    const p = path.join(DATA_DIR, filename);
    if (!fs.existsSync(p)) return null;
    return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch (e) {
    console.warn(`[Data] Could not load ${filename}: ${e.message}`);
    return null;
  }
}

function parseChangelog(text) {
  const features = [], improvements = [], fixes = [], compatibilityChanges = [], knownIssues = [];
  if (!text) return { features, improvements, fixes, compatibilityChanges, knownIssues };
  
  for (const line of text.split('\n').filter(l => l.trim())) {
    const t = line.trim().replace(/^[-\*]\s*/, '');
    const l = t.toLowerCase();
    if (l.startsWith('added') || l.startsWith('new')) features.push(t);
    else if (l.startsWith('fixed') || l.startsWith('fix')) fixes.push(t);
    else if (l.startsWith('changed') || l.startsWith('made') || l.startsWith('updated') || l.startsWith('improved')) improvements.push(t);
    else if (l.startsWith('compat')) compatibilityChanges.push(t);
    else if (l.startsWith('known') || l.startsWith('issue')) knownIssues.push(t);
    else improvements.push(t);
  }
  return { features, improvements, fixes, compatibilityChanges, knownIssues };
}

function formatBytes(bytes) {
  if (!bytes) return 'Unknown';
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return parseFloat((bytes / Math.pow(1024, i)).toFixed(1)) + ' ' + sizes[i];
}

async function buildDataStore() {
  console.log('\n[Server] Building data store...');
  
  // 1. Fetch Modrinth collection
  const slugs = await fetchModrinthCollection();
  const modrinthProjects = [];
  
  for (const slug of slugs) {
    console.log(`[Modrinth] Fetching ${slug}...`);
    const data = await fetchModrinthProject(slug);
    if (data) {
      modrinthProjects.push(data);
      console.log(`  -> ${data.title} (${data.downloads.toLocaleString()} downloads)`);
    }
  }
  
  // 2. Load manual data
  const manualPacks = loadJSON('packs.json');
  const manualVersions = loadJSON('versions.json');
  const manualChangelog = loadJSON('changelog.json');
  const manualAnnouncements = loadJSON('announcements.json');
  const manualServer = loadJSON('server.json');
  const manualFAQ = loadJSON('faq.json');
  
  // 3. Build packs list
  const manualPackList = (manualPacks && manualPacks.packManuals) ? [...manualPacks.packManuals] : [];
  const manualSlugs = manualPackList.map(m => m.modrinthSlug).filter(Boolean);
  
  let allPacks = [];
  
  // Process manual packs (merged with Modrinth data)
  for (const manual of manualPackList) {
    const mod = modrinthProjects.find(m => m.slug === manual.modrinthSlug);
    let counts = { ...(manual.downloadCounts || {}) };
    if (mod) counts.modrinth = mod.downloads;
    const total = Object.values(counts).reduce((s, v) => s + (v || 0), 0);
    
    allPacks.push({
      ...manual,
      downloadCounts: counts,
      totalDownloads: total,
      modrinthDownloads: mod ? mod.downloads : null,
      modrinthFollowers: mod ? mod.followers : null,
      modrinthIcon: mod ? mod.icon_url : null,
      modrinthGallery: mod ? mod.gallery : [],
      modrinthVersions: mod ? mod.versions : []
    });
  }
  
  // Auto-generate packs from Modrinth (not in manual config)
  for (const mod of modrinthProjects) {
    if (!manualSlugs.includes(mod.slug)) {
      const latest = mod.versions && mod.versions[0];
      allPacks.push({
        id: mod.slug,
        name: mod.title,
        tagline: `${mod.downloads.toLocaleString()} downloads on Modrinth`,
        description: mod.description || '',
        features: [],
        compatibility: { java: ["1.8.9+"], bedrock: [] },
        supportedEditions: ["Java Edition"],
        category: mod.categories && mod.categories[0] ? mod.categories[0] : 'Resource Pack',
        modrinthSlug: mod.slug,
        downloadCounts: { modrinth: mod.downloads },
        downloadUrls: { modrinth: `https://modrinth.com/resourcepack/${mod.slug}` },
        latestVersion: latest ? latest.version_number : '1.0.0',
        installInstructions: { java: ["Download from Modrinth and install like any resource pack."], bedrock: [] },
        recommendedSettings: { java: {} },
        totalDownloads: mod.downloads,
        modrinthDownloads: mod.downloads,
        modrinthFollowers: mod.followers,
        modrinthIcon: mod.icon_url,
        modrinthGallery: mod.gallery || [],
        modrinthVersions: mod.versions || []
      });
    }
  }
  
  // 4. Build versions list
  let allVersions = manualVersions ? [...manualVersions.versions] : [];
  
  for (const mod of modrinthProjects) {
    for (const v of mod.versions || []) {
      const exists = allVersions.some(mv => mv.version === v.version_number && mv.packId === mod.slug);
      if (!exists) {
        allVersions.push({
          version: v.version_number,
          packId: mod.slug,
          releaseDate: v.date_published,
          downloadUrl: v.files && v.files[0] ? v.files[0].url : '',
          fileSize: v.files && v.files[0] ? formatBytes(v.files[0].size) : 'Unknown',
          supportedMinecraftVersions: v.game_versions || [],
          edition: 'Java',
          highlights: [],
          downloadLinks: v.files && v.files[0] ? { modrinth: v.files[0].url } : {},
          versionType: v.version_type,
          modrinthDownloads: v.downloads,
          changelog: v.changelog || ''
        });
      }
    }
  }
  
  allVersions.sort((a, b) => new Date(b.releaseDate) - new Date(a.releaseDate));
  
  // 5. Build changelog
  let allChangelog = manualChangelog ? [...manualChangelog.entries] : [];
  
  for (const mod of modrinthProjects) {
    for (const v of mod.versions || []) {
      if (v.changelog && v.changelog.trim()) {
        const parsed = parseChangelog(v.changelog);
        const exists = allChangelog.some(e => e.version === v.version_number);
        if (!exists) {
          allChangelog.push({
            version: v.version_number,
            packId: mod.slug,
            releaseDate: v.date_published,
            ...parsed
          });
        }
      }
    }
  }
  
  allChangelog.sort((a, b) => new Date(b.releaseDate) - new Date(a.releaseDate));
  
  // 6. Calculate totals
  const totalModrinth = modrinthProjects.reduce((s, p) => s + (p.downloads || 0), 0);
  const cumulative = allPacks.reduce((s, p) => {
    const counts = p.downloadCounts || {};
    return s + Object.values(counts).reduce((sum, v) => sum + (v || 0), 0);
  }, 0);
  
  // 7. Store everything
  dataStore = {
    packs: allPacks,
    versions: allVersions,
    changelog: allChangelog,
    faq: manualFAQ,
    announcements: manualAnnouncements ? manualAnnouncements.announcements.sort((a, b) => new Date(b.date) - new Date(a.date)) : [],
    server: manualServer,
    cumulativeDownloads: cumulative,
    totalModrinthDownloads: totalModrinth,
    lastFetched: new Date().toISOString(),
    collectionUrl: COLLECTION_URL
  };
  
  console.log(`[Server] Data store built:`);
  console.log(`  Packs: ${allPacks.length}`);
  console.log(`  Versions: ${allVersions.length}`);
  console.log(`  Changelog entries: ${allChangelog.length}`);
  console.log(`  Total downloads: ${cumulative.toLocaleString()}`);
  console.log(`  Modrinth: ${totalModrinth.toLocaleString()}\n`);
}

// ─── HTTP Server ──────────────────────────────────────────
const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp'
};

function serveStatic(res, filePath) {
  const ext = path.extname(filePath);
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
    } else {
      res.writeHead(200, { 'Content-Type': mime });
      res.end(data);
    }
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = url.pathname;
  
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  
  // API endpoint — single source of all data
  if (pathname === '/api/data') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(dataStore));
    return;
  }
  
  // Serve static files
  let filePath;
  if (pathname === '/' || pathname === '/index.html') {
    filePath = path.join(ROOT, 'index.html');
  } else if (pathname.startsWith('/pages/')) {
    filePath = path.join(ROOT, pathname.substring(1));
  } else if (pathname.startsWith('/css/') || pathname.startsWith('/js/') || pathname.startsWith('/data/') || pathname.startsWith('/assets/') || pathname.startsWith('/favicon')) {
    filePath = path.join(ROOT, pathname.substring(1));
  } else {
    // Try root files (favicon, etc.)
    filePath = path.join(ROOT, pathname.substring(1));
  }
  
  serveStatic(res, filePath);
});

// ─── Start ────────────────────────────────────────────────
async function start() {
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║      Better Bedwars Server                   ║');
  console.log('╚══════════════════════════════════════════════╝');
  console.log(`Collection: ${COLLECTION_URL}`);
  
  await buildDataStore();
  
  server.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log(`📦 ${dataStore.packs.length} packs loaded`);
    console.log(`⬇️  ${dataStore.cumulativeDownloads.toLocaleString()} total downloads`);
    console.log(`\nTo change packs: edit server/config.json and restart\n`);
  });
}

start().catch(err => {
  console.error('Failed to start:', err);
  process.exit(1);
});