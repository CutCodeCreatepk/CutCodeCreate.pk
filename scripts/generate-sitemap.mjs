import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const DEFAULT_SITE_URL = 'https://cut-code-create-pk.vercel.app';
const rawBaseUrl = (process.env.SITE_URL || DEFAULT_SITE_URL).trim().replace(/\/+$/, '');
const SITE_URL = /^https?:\/\/.+/.test(rawBaseUrl) ? rawBaseUrl : DEFAULT_SITE_URL;

const ROOM_PAGE_FILE = path.join(ROOT_DIR, 'src', 'components', 'RoomPageView.tsx');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const SITEMAP_PATH = path.join(PUBLIC_DIR, 'sitemap.xml');
const ROBOTS_PATH = path.join(PUBLIC_DIR, 'robots.txt');

/** Parse exported RoomSlug union from RoomPageView.tsx so new rooms auto-appear in sitemap.xml */
function extractRoomSlugs() {
  if (!fs.existsSync(ROOM_PAGE_FILE)) {
    return ['team', 'services', 'projects', 'hire'];
  }
  const source = fs.readFileSync(ROOM_PAGE_FILE, 'utf8');
  const match = source.match(/export\s+type\s+RoomSlug\s*=\s*([^;]+);/);
  if (!match) {
    return ['team', 'services', 'projects', 'hire'];
  }
  const slugs = Array.from(match[1].matchAll(/'([a-z0-9-]+)'/gi))
    .map((m) => m[1].toLowerCase())
    .filter((slug) => slug && slug !== 'admin');
  return slugs.length > 0 ? Array.from(new Set(slugs)) : ['team', 'services', 'projects', 'hire'];
}

function escapeXml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function buildPriority(routePath) {
  if (routePath === '/') return '1.0';
  if (routePath === '/projects' || routePath === '/services') return '0.9';
  return '0.8';
}

function buildChangeFreq(routePath) {
  if (routePath === '/' || routePath === '/projects') return 'weekly';
  return 'monthly';
}

function main() {
  const today = new Date().toISOString().slice(0, 10);
  const roomSlugs = extractRoomSlugs();
  const routes = ['/', ...roomSlugs.map((slug) => `/${slug}`)];

  const urlEntries = routes
    .map((routePath) => {
      const loc = routePath === '/' ? `${SITE_URL}/` : `${SITE_URL}${routePath}`;
      return [
        '  <url>',
        `    <loc>${escapeXml(loc)}</loc>`,
        `    <lastmod>${today}</lastmod>`,
        `    <changefreq>${buildChangeFreq(routePath)}</changefreq>`,
        `    <priority>${buildPriority(routePath)}</priority>`,
        '  </url>',
      ].join('\n');
    })
    .join('\n');

  const sitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urlEntries,
    '</urlset>',
    '',
  ].join('\n');

  const robotsTxt = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    '',
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    '',
  ].join('\n');

  fs.mkdirSync(PUBLIC_DIR, { recursive: true });
  fs.writeFileSync(SITEMAP_PATH, sitemapXml, 'utf8');
  fs.writeFileSync(ROBOTS_PATH, robotsTxt, 'utf8');

  console.log(`Generated sitemap.xml (${routes.length} URLs) and robots.txt for ${SITE_URL}`);
}

main();
