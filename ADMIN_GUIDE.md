# Administrator Guide — Better Bedwars Website

## Overview

This guide explains how to manage the Better Bedwars website. The site is built with static HTML, CSS, and JavaScript, powered by JSON data files and live Modrinth API data.

**Two ways to manage content:**
1. **Manual JSON files** — for full control over every detail
2. **Modrinth API integration** — auto-fetches versions, changelogs, download counts

The system merges both sources automatically. You can add manual data that complements or overrides Modrinth data.

---

## Quick Links

- **Data files**: `/data/` directory
- **Pages**: `/pages/` directory
- **Styles**: `/css/style.css`
- **Scripts**: `/js/` directory
- **Fetch script**: `/scripts/fetch-modrinth.cjs`

---

## How Modrinth Integration Works

The website fetches live data from the Modrinth API and caches it locally. Here's what's integrated:

| Data | Source | How It Works |
|------|--------|-------------|
| Download counts | Modrinth API | Live count from Modrinth shown on every page |
| Versions | Modrinth API + manual | New versions from Modrinth appear automatically |
| Changelogs | Modrinth API + manual | Changelog text from Modrinth parsed into sections |
| Gallery images | Modrinth API | Screenshots shown from Modrinth CDN |
| Project icon | Modrinth API | Pack icons shown from Modrinth CDN |
| Cumulative total | Calculated | Modrinth + CurseForge + PlanetMinecraft = total |

### Updating the Modrinth Cache

Run this command to refresh the Modrinth data cache:

**Windows PowerShell:**
```powershell
node scripts/fetch-modrinth.cjs
```

The script updates `/data/modrinth-cache.json` with the latest versions, download counts, gallery images, and changelog data from Modrinth.

Schedule this script to run periodically (e.g., daily via cron job or Task Scheduler) for up-to-date download statistics.

---

## 1. How to Add a Texture Pack

1. Open **`data/packs.json`**
2. Add a new object to the `"packManuals"` array:

```json
{
  "id": "your-pack-id",
  "name": "Your Pack Name",
  "tagline": "Short description",
  "description": "Full description...",
  "features": ["Feature 1", "Feature 2"],
  "compatibility": { "java": ["1.8.9"], "bedrock": [] },
  "supportedEditions": ["Java Edition"],
  "category": "PVP",
  "modrinthSlug": "your-modrinth-slug",
  "downloadCounts": {
    "curseforge": 0,
    "planetminecraft": 0,
    "modrinth": 0
  },
  "downloadUrls": {
    "curseforge": "https://...",
    "modrinth": "https://..."
  },
  "latestVersion": "1.0.0",
  "installInstructions": {
    "java": ["Step 1..."],
    "bedrock": []
  },
  "recommendedSettings": {
    "java": { "Graphics": "Fancy" }
  }
}
```

3. If the pack exists on Modrinth, set `"modrinthSlug"` to its Modrinth slug
4. The pack will automatically appear on all relevant pages

---

## 2. How to Add a New Version

**Option A — Via Modrinth (automatic):**
1. Upload your version to Modrinth
2. Run `node scripts/fetch-modrinth.cjs`
3. The version appears on the website automatically

**Option B — Manually:**
1. Open **`data/versions.json`**
2. Add a new object to the `"versions"` array:

```json
{
  "version": "7.2.0",
  "packId": "betterbedwars",
  "releaseDate": "2026-06-15",
  "downloadUrl": "https://...",
  "fileSize": "15.5 MB",
  "supportedMinecraftVersions": ["1.8.9"],
  "edition": "Java",
  "highlights": ["New textures", "Bug fixes"],
  "downloadLinks": {
    "curseforge": "https://...",
    "modrinth": "https://..."
  }
}
```

---

## 3. How Download Counts Work

Download counts appear in multiple places:
- **Home page** — stats cards showing cumulative and Modrinth totals
- **Pack page** — total and per-platform breakdown
- **Downloads page** — per-platform counts on download cards
- **Version entries** — per-version download counts from Modrinth

### Setting Manual Download Estimates

In `data/packs.json`, set `"downloadCounts"` for each pack:

```json
"downloadCounts": {
  "curseforge": 85000,
  "planetminecraft": 45000,
  "modrinth": 107730
}
```

The Modrinth count is automatically overwritten with the live API value when the cache is updated. CurseForge and PlanetMinecraft counts are manual estimates since those platforms don't expose download numbers via API.

---

## 4. How to Add Screenshots

**Option A — Via Modrinth (recommended):**
1. Add images to your Modrinth project gallery
2. Run `node scripts/fetch-modrinth.cjs`
3. Gallery images appear on the website automatically

**Option B — Manually:**
1. Place image files in **`assets/screenshots/`**
2. Update `"screenshots"` in `data/packs.json` with file paths

---

## 5. How to Create Changelog Entries

**Option A — Via Modrinth (automatic):**
1. Write changelog text in your Modrinth version description
2. Run `node scripts/fetch-modrinth.cjs`
3. The changelog is parsed into Features, Improvements, Fixes sections

**Option B — Manually:**
1. Open **`data/changelog.json`**
2. Add a new entry with structured sections

---

## 6. How to Create FAQ Articles

Open **`data/faq.json`** and add to the `"articles"` array:

```json
{
  "id": "your-article-id",
  "title": "Your question?",
  "category": "installation",
  "content": "<p>Your answer in HTML.</p>",
  "relatedArticles": ["other-article-id"]
}
```

---

## 7. How to Publish Announcements

Open **`data/announcements.json`** and add to the `"announcements"` array.

---

## 8. How to Update Server Information

Open **`data/server.json`** and update any field.

---

## File Structure

```
/
├── index.html              # Home page
├── ADMIN_GUIDE.md           # This guide
├── scripts/
│   └── fetch-modrinth.cjs   # Modrinth API data fetcher
├── css/
│   └── style.css
├── js/
│   ├── app.js              # Navigation, footer, utilities
│   ├── data.js             # Data loader (merges JSON + Modrinth)
│   ├── home.js             # Home page with download stats
│   └── pages/              # Per-page scripts
├── pages/                  # HTML pages (9 total)
├── data/                   # JSON data files
│   ├── packs.json           # Pack definitions + download counts
│   ├── versions.json        # Manual version overrides
│   ├── changelog.json       # Manual changelog overrides
│   ├── faq.json
│   ├── announcements.json
│   ├── server.json
│   └── modrinth-cache.json  # Auto-generated by fetch script
└── assets/
    ├── screenshots/
    ├── icons/
    └── downloads/
```

---

## Tips

- Run `node scripts/fetch-modrinth.cjs` regularly to keep download stats current
- Modrinth data merges with manual data — manual data takes priority when both exist
- To disable Modrinth for a pack, remove or leave `modrinthSlug` empty
- Cumulative total = Modrinth + CurseForge + PlanetMinecraft + any other platforms you add