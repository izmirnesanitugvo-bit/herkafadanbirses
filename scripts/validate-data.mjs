import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const VALID_BLOCK_TYPES = new Set([
  'intro',
  'qa_cards',
  'interview',
  'author_spotlight',
  'qa_article',
  'research_collection',
  'poem_grid',
  'letter_collection',
  'film_review',
  'visual_cards',
  'gallery',
  'rich_article',
]);

const errors = [];
const warnings = [];
const checkedImages = new Set();

function assert(cond, msg) {
  if (!cond) errors.push(msg);
}

function isLocalAssetPath(val) {
  return (
    typeof val === 'string' &&
    val.startsWith('assets/') &&
    /\.(png|jpe?g|webp|gif|svg)$/i.test(val)
  );
}

function checkImage(relPath, context) {
  if (!relPath) return;
  if (typeof relPath !== 'string') {
    errors.push(`[${context}] Image path is not a string: ${JSON.stringify(relPath)}`);
    return;
  }
  if (relPath.startsWith('/')) {
    errors.push(`[${context}] Image path MUST be relative (no leading slash): ${relPath}`);
    return;
  }
  if (/^https?:\/\//i.test(relPath)) return;
  const fullPath = path.join(rootDir, relPath);
  if (!fs.existsSync(fullPath)) {
    errors.push(`[${context}] Missing image file: ${relPath}`);
    return;
  }
  const stat = fs.statSync(fullPath);
  if (stat.size === 0) {
    errors.push(`[${context}] Empty image file (0 bytes): ${relPath}`);
    return;
  }
  checkedImages.add(relPath);
}

function walkForAssets(obj, context) {
  if (!obj) return;
  if (typeof obj === 'string') {
    if (isLocalAssetPath(obj)) {
      checkImage(obj, context);
    }
    return;
  }
  if (Array.isArray(obj)) {
    obj.forEach((item, idx) => walkForAssets(item, `${context}[${idx}]`));
    return;
  }
  if (typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      if (['src', 'image', 'cover', 'portrait', 'bannerImage', 'heroImage', 'logoImage', 'poster'].includes(k)) {
        if (typeof v === 'string') {
          checkImage(v, `${context}.${k}`);
        } else if (v && typeof v === 'object' && typeof v.src === 'string') {
          checkImage(v.src, `${context}.${k}.src`);
        }
      } else {
        walkForAssets(v, `${context}.${k}`);
      }
    }
  }
}

function readJson(relPath) {
  const fullPath = path.join(rootDir, relPath);
  assert(fs.existsSync(fullPath), `Missing JSON file: ${relPath}`);
  if (!fs.existsSync(fullPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  } catch (err) {
    errors.push(`Invalid JSON in ${relPath}: ${err.message}`);
    return null;
  }
}

const monthsMeta = readJson('data/months.json');
assert(monthsMeta && Array.isArray(monthsMeta.months), 'data/months.json must contain a "months" array.');

let totalSections = 0;
let totalEntries = 0;
const publishedIds = [];

if (monthsMeta) {
  assert(monthsMeta.months.length === 10, `Expected 10 months in data/months.json, found ${monthsMeta.months.length}`);
  checkImage(monthsMeta.heroImage, 'months.json.heroImage');
  checkImage(monthsMeta.logoImage, 'months.json.logoImage');

  for (const m of monthsMeta.months) {
    assert(m.id && m.label && m.color && m.status, `Month entry missing required fields: ${JSON.stringify(m)}`);
    if (m.status === 'published') {
      publishedIds.push(m.id);
      assert(m.file, `Published month "${m.id}" must specify a "file" path.`);
      const data = readJson(m.file);
      if (!data) continue;

      assert(data.id === m.id, `${m.file}: id "${data.id}" does not match months.json id "${m.id}"`);
      assert(typeof data.title === 'string' && data.title.trim().length > 0, `${m.file}: missing title`);
      assert(Array.isArray(data.sections) && data.sections.length > 0, `${m.file}: sections must be a non-empty array`);

      walkForAssets(data, m.id);

      const seenSectionIds = new Set();
      for (const sec of data.sections || []) {
        totalSections++;
        assert(sec.id && sec.title, `${m.file}: section missing id or title`);
        assert(!seenSectionIds.has(sec.id), `${m.file}: duplicate section id "${sec.id}"`);
        seenSectionIds.add(sec.id);
        assert(Array.isArray(sec.blocks) && sec.blocks.length > 0, `${m.file}#${sec.id}: blocks must be non-empty`);

        for (const blk of sec.blocks || []) {
          assert(VALID_BLOCK_TYPES.has(blk.type), `${m.file}#${sec.id}: invalid block type "${blk.type}"`);
          if (blk.type === 'qa_cards') totalEntries += (blk.items || []).length;
          if (blk.type === 'interview') totalEntries += 1;
          if (blk.type === 'author_spotlight') totalEntries += 1;
          if (blk.type === 'qa_article') totalEntries += 1;
          if (blk.type === 'research_collection') totalEntries += (blk.entries || []).length;
          if (blk.type === 'poem_grid') totalEntries += (blk.poems || []).length;
          if (blk.type === 'letter_collection') totalEntries += (blk.letters || []).length;
          if (blk.type === 'film_review') totalEntries += 1;
          if (blk.type === 'visual_cards') totalEntries += (blk.items || []).length;
          if (blk.type === 'gallery') totalEntries += (blk.items || []).length;
          if (blk.type === 'rich_article') totalEntries += 1;
        }
      }
    }
  }

  assert(
    publishedIds.includes(monthsMeta.defaultMonth),
    `defaultMonth "${monthsMeta.defaultMonth}" must be a published month (${publishedIds.join(', ')})`
  );
}

// Check index.html local relative asset references
const indexPath = path.join(rootDir, 'index.html');
if (fs.existsSync(indexPath)) {
  const html = fs.readFileSync(indexPath, 'utf8');
  const attrRe = /(?:src|href)=["'](?!https?:|#|mailto:|data:)([^"'?]+)["']/g;
  let match;
  while ((match = attrRe.exec(html)) !== null) {
    const ref = match[1];
    if (ref.startsWith('/')) {
      errors.push(`[index.html] Path MUST be relative (no leading slash): ${ref}`);
    } else if (!ref.startsWith('./') || ref.length > 2) {
      const cleanRef = ref.replace(/^\.\//, '');
      if (!fs.existsSync(path.join(rootDir, cleanRef))) {
        warnings.push(`[index.html] Referenced file not found: ${cleanRef}`);
      }
    }
  }
}

console.log('=== Her Kafadan Bir Ses — Veri Doğrulama Raporu ===');
console.log(`Yayınlanan aylar : ${publishedIds.join(', ')} (${publishedIds.length}/10)`);
console.log(`Toplam bölüm     : ${totalSections}`);
console.log(`Öğrenci çalışması: ${totalEntries}`);
console.log(`Doğrulanan görsel: ${checkedImages.size}`);

if (warnings.length > 0) {
  console.log('\nUyarılar:');
  warnings.forEach((w) => console.log(`  ⚠ ${w}`));
}

if (errors.length > 0) {
  console.error('\nHatalar:');
  errors.forEach((e) => console.error(`  ✖ ${e}`));
  process.exit(1);
}

console.log('\n✔ Tüm doğrulamalar başarıyla geçti.');
