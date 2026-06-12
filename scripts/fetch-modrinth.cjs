/**
 * Modrinth Data Fetcher
 * 
 * Fetches ALL projects from a Modrinth Collection.
 * Change MODRINTH_COLLECTION_URL to switch which packs appear on the website.
 * 
 * Usage: node scripts/fetch-modrinth.cjs
 * 
 * How it works:
 * 1. Takes a Modrinth collection URL (e.g. https://modrinth.com/collection/betterbedwars)
 * 2. Fetches the collection page to discover all project slugs
 * 3. Fetches each project's full data (versions, changelogs, downloads, gallery)
 * 4. Saves everything to data/modrinth-cache.json
 * 
 * The website auto-generates pages for every project in the cache.
 * To switch which packs appear, just change the collection URL and re-run.
 */

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');

const OUTPUT_DIR = path.join(__dirname, '..', 'data');
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'modrinth-cache.json');

// ════════════════════════════════════════════════════════════
// CONFIGURATION — Change this URL to change all packs
// ════════════════════════════════════════════════════════════

/**
 * The Modrinth collection URL. ALL projects in this collection
 * will be fetched and displayed on the website automatically.
 * 
 * To switch to a different set of packs, just change this URL
 * and re-run the script with: node scripts/fetch-modrinth.cjs
 */
const MODRINTH_COLLECTION_URL = 'https://modrinth.com/collection/Sxu3XCoC';

/**
 * Additional project slugs to always fetch (beyond the collection).
 * These will be merged with collection projects.
 * Useful for packs not in the collection.
 */
const ADDITIONAL_PROJECTS = [];

// ════════════════════════════════════════════════════════════

function fetchURL(url) {
  return new Promise((resolve, reject) => {
    const mod = url.startsWith('https') ? https : http;
    mod.get(url, { headers: { 'User-Agent': 'BetterBedwarsWebsite/1.0' } }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(data);
        } else if (res.statusCode === 404) {
          resolve(null);
        } else if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          fetchURL(res.headers.location).then(resolve).catch(reject);
        } else {
          reject(new Error(`HTTP ${res.statusCode} for ${url}`));
        }
      });
    }).on('error', reject);
  });
}

function fetchJSON(url) {
  return fetchURL(url).then(data => data ? JSON.parse(data) : null);
}

/**
 * Extract all project slugs from a Modrinth collection page HTML
 * by parsing the page for project links
 */
async function fetchCollectionProjects(collectionUrl) {
  console.log(`\n🔍 Fetching collection: ${collectionUrl}`);
  
  // Extract the collection ID/slug from the URL
  const match = collectionUrl.match(/modrinth\.com\/collection\/([^\/\?#]+)/);
  if (!match) {
    console.log(`  ❌ Could not extract collection ID from URL`);
    return [];
  }
  
  const collectionId = match[1];
  console.log(`  Collection ID: ${collectionId}`);
  
  // Try Modrinth API: search for projects in this collection
  console.log(`  🔎 Searching Modrinth API for collection projects...`);
  
  // Search by the collection name/tag
  const searchUrl = `https://api.modrinth.com/v2/search?facets=[[%22project_type:resourcepack%22]]&query=${encodeURIComponent(collectionId)}&limit=50`;
  const searchData = await fetchJSON(searchUrl);
  
  let slugs = [];
  
  if (searchData && searchData.hits && searchData.hits.length > 0) {
    console.log(`  📦 Found ${searchData.hits.length} resource packs matching "${collectionId}"`);
    slugs = searchData.hits.map(h => h.slug).filter(Boolean);
    console.log(`  Projects: ${slugs.join(', ')}`);
  } else {
    console.log(`  ℹ️  No search results. Trying as direct project slug...`);
    if (collectionId) {
      slugs = [collectionId];
    }
  }
  
  return [...new Set(slugs)];
}

/**
 * Fetch a single project's full data including versions
 */
async function fetchProject(slug) {
  console.log(`\n  📥 Fetching project: ${slug}`);
  
  const project = await fetchJSON(`https://api.modrinth.com/v2/project/${slug}`);
  if (!project) {
    console.log(`    ❌ Not found`);
    return null;
  }
  
  console.log(`    ✅ ${project.title}`);
  console.log(`       Downloads: ${project.downloads.toLocaleString()}`);
  console.log(`       Followers: ${project.followers}`);
  
  const versions = await fetchJSON(`https://api.modrinth.com/v2/project/${slug}/version`);
  console.log(`       Versions: ${versions ? versions.length : 0}`);
  
  if (versions && versions.length > 0) {
    console.log(`       Latest: ${versions[0].version_number} (${versions[0].date_published.split('T')[0]})`);
  }
  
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
      name: v.name,
      version_number: v.version_number,
      date_published: v.date_published,
      downloads: v.downloads,
      changelog: v.changelog || '',
      version_type: v.version_type,
      game_versions: v.game_versions || [],
      loaders: v.loaders || [],
      files: (v.files || []).map(f => ({
        url: f.url,
        filename: f.filename,
        size: f.size,
        primary: f.primary || false
      }))
    }))
  };
}

async function main() {
  console.log('╔══════════════════════════════════════════╗');
  console.log('║   Modrinth Collection Fetcher            ║');
  console.log('╚══════════════════════════════════════════╝');
  
  // Gather all project slugs
  let slugs = [...ADDITIONAL_PROJECTS];
  
  // Get projects from collection
  const collectionSlugs = await fetchCollectionProjects(MODRINTH_COLLECTION_URL);
  for (const s of collectionSlugs) {
    if (!slugs.includes(s)) slugs.push(s);
  }
  
  // If no slugs found, use a default
  if (slugs.length === 0) {
    console.log(`\n  ℹ️  No projects found. Using default: betterbedwars`);
    slugs = ['betterbedwars'];
  }
  
  console.log(`\n📋 Total projects to fetch: ${slugs.length}`);
  console.log(`   ${slugs.join(', ')}`);
  
  // Fetch each project
  const results = [];
  for (const slug of slugs) {
    const data = await fetchProject(slug);
    if (data) {
      results.push(data);
    }
  }
  
  // Save to cache file
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(results, null, 2));
  
  const totalDownloads = results.reduce((s, p) => s + (p.downloads || 0), 0);
  
  console.log(`\n═══════════════════════════════════════════`);
  console.log(`✅ Complete!`);
  console.log(`   Projects saved: ${results.length}`);
  console.log(`   Total Modrinth downloads: ${totalDownloads.toLocaleString()}`);
  console.log(`   Cache file: ${OUTPUT_FILE}`);
  console.log(``);
  console.log(`📝 To add these packs to your website:`);
  console.log(`   Just run this script — the website auto-generates`);
  console.log(`   pages from the cache file.`);
  console.log(``);
  console.log(`🔗 To switch pack collection:`);
  console.log(`   Change MODRINTH_COLLECTION_URL in this file`);
  console.log(`   and re-run: node scripts/fetch-modrinth.cjs`);
  console.log(`═══════════════════════════════════════════\n`);
}

main().catch(err => {
  console.error('\n❌ Error:', err.message);
  process.exit(1);
});