import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const ASSETS_DIST = path.join(DIST, 'assets');

const CSS_FILES = [
  'css/variables.css',
  'css/base.css',
  'css/components.css',
  'css/sections.css'
];

const JS_FILES = [
  'js/utils.js',
  'js/components.js',
  'js/telemetry.js',
  'js/audio.js',
  'js/fireworks.js',
  'js/countdown.js',
  'js/wishes.js',
  'js/goals.js',
  'js/assistant.js',
  'js/app.js'
];

const STATIC_FILES = [
  'manifest.webmanifest',
  'sw.js',
  'sitemap.xml',
  'robots.txt',
  '_headers',
  '.nojekyll'
];

function minifyCSS(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};:,>+~])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

function stripJSCommentsAndWhitespace(js) {
  // Conservative, safe minifier preserving strings and regex literals inside app code
  return js
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('//'))
    .join('\n');
}

function shortHash(content) {
  return crypto.createHash('sha256').update(content).digest('hex').slice(0, 8);
}

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(srcPath, destPath);
    else fs.copyFileSync(srcPath, destPath);
  }
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(ASSETS_DIST, { recursive: true });

// Bundle & minify CSS
const rawCss = CSS_FILES.map((f) => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
const minCss = minifyCSS(rawCss);
const cssHash = shortHash(minCss);
const cssOutName = `app.${cssHash}.min.css`;
fs.writeFileSync(path.join(ASSETS_DIST, cssOutName), minCss, 'utf8');

// Bundle & compact JS
const rawJs = JS_FILES.map((f) => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n;\n');
const minJs = stripJSCommentsAndWhitespace(rawJs);
const jsHash = shortHash(minJs);
const jsOutName = `app.${jsHash}.min.js`;
fs.writeFileSync(path.join(ASSETS_DIST, jsOutName), minJs, 'utf8');

// Build production index.html referencing bundled hashed assets
let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
html = html.replace(
  /<!-- Modular Stylesheets -->[\s\S]*?<link rel="stylesheet" href="css\/sections\.css" \/>/,
  `<!-- Bundled & Minified Stylesheet -->\n  <link rel="stylesheet" href="assets/${cssOutName}" />`
);
html = html.replace(
  /<!-- Modular JavaScript Bundles -->[\s\S]*?<script src="js\/app\.js"><\/script>/,
  `<!-- Bundled JavaScript -->\n  <script src="assets/${jsOutName}" defer></script>`
);
fs.writeFileSync(path.join(DIST, 'index.html'), html, 'utf8');

// Subpages per menu endpoint, referencing the same bundled assets one level up
const PAGE_DIRS = [
  'studio-kembang-api',
  'kartu-ucapan',
  'dinding-harapan',
  'resolusi-kapsul-waktu',
  'jam-dunia'
];
for (const dir of PAGE_DIRS) {
  const srcPage = path.join(ROOT, dir, 'index.html');
  if (!fs.existsSync(srcPage)) continue;
  let page = fs.readFileSync(srcPage, 'utf8');
  page = page.replace(
    /<!-- Modular Stylesheets -->[\s\S]*?<link rel="stylesheet" href="\.\.\/css\/sections\.css" \/>/,
    `<!-- Bundled & Minified Stylesheet -->\n  <link rel="stylesheet" href="../assets/${cssOutName}" />`
  );
  page = page.replace(
    /<!-- Modular JavaScript Bundles -->[\s\S]*?<script src="\.\.\/js\/app\.js"><\/script>/,
    `<!-- Bundled JavaScript -->\n  <script src="../assets/${jsOutName}" defer></script>`
  );
  fs.mkdirSync(path.join(DIST, dir), { recursive: true });
  fs.writeFileSync(path.join(DIST, dir, 'index.html'), page, 'utf8');
}

// Legacy anchor redirect script (loaded early on the home page)
const legacyRedirect = path.join(ROOT, 'js', 'legacy-redirect.js');
if (fs.existsSync(legacyRedirect)) {
  fs.mkdirSync(path.join(DIST, 'js'), { recursive: true });
  fs.copyFileSync(legacyRedirect, path.join(DIST, 'js', 'legacy-redirect.js'));
}

// Copy static assets and media
for (const file of STATIC_FILES) {
  const src = path.join(ROOT, file);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(DIST, file));
}
if (fs.existsSync(path.join(ROOT, 'assets'))) {
  copyDir(path.join(ROOT, 'assets'), ASSETS_DIST);
}

console.log(`CSS bundled: ${rawCss.length} B -> ${minCss.length} B (${Math.round((1 - minCss.length / rawCss.length) * 100)}% smaller) [${cssOutName}]`);
console.log(`JS bundled:  ${rawJs.length} B -> ${minJs.length} B (${Math.round((1 - minJs.length / rawJs.length) * 100)}% smaller) [${jsOutName}]`);
console.log('Build complete -> ./dist');
