/* Generates icons, favicon, apple-touch-icon, hero and social images from miliko.png (project root).
   Usage: npm install && npm run assets */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const root = path.join(__dirname, '..');
const SRC = path.join(root, 'miliko.png');
const THEME = '#6d28d9';
// Square crop around the face (left, top, size) in the 1792x2390 source portrait.
const CROP = { left: 150, top: 330, width: 1600, height: 1600 };

const out = (...p) => {
  const f = path.join(root, ...p);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  return f;
};

async function square(size, { pad = 0, bg = null } = {}) {
  const inner = size - pad * 2;
  let img = sharp(SRC).extract(CROP).resize(inner, inner);
  if (bg) {
    return img.extend({ top: pad, bottom: pad, left: pad, right: pad, background: bg }).png({ compressionLevel: 9 }).toBuffer();
  }
  return img.png({ compressionLevel: 9 }).toBuffer();
}

function buildIco(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(pngs.length, 4);
  const dir = Buffer.alloc(16 * pngs.length);
  let offset = 6 + dir.length;
  pngs.forEach(({ size, buf }, i) => {
    dir.writeUInt8(size >= 256 ? 0 : size, i * 16);
    dir.writeUInt8(size >= 256 ? 0 : size, i * 16 + 1);
    dir.writeUInt16LE(1, i * 16 + 4);
    dir.writeUInt16LE(32, i * 16 + 6);
    dir.writeUInt32LE(buf.length, i * 16 + 8);
    dir.writeUInt32LE(offset, i * 16 + 12);
    offset += buf.length;
  });
  return Buffer.concat([header, dir, ...pngs.map((p) => p.buf)]);
}

(async () => {
  if (!fs.existsSync(SRC)) throw new Error('Missing miliko.png in project root');

  // Hero image (real PNG, compressed)
  await sharp(SRC).extract(CROP).resize(800, 800).png({ palette: true, quality: 85, compressionLevel: 9 }).toFile(out('assets/images/miliko.png'));
  await sharp(SRC).extract(CROP).resize(800, 800).webp({ quality: 82 }).toFile(out('assets/images/miliko.webp'));

  // "any" icons
  for (const s of [152, 180, 192, 512]) fs.writeFileSync(out(`icons/icon-${s}.png`), await square(s));
  // maskable: 20% safe-zone padding on theme background
  for (const s of [192, 512]) {
    const pad = Math.round(s * 0.15);
    fs.writeFileSync(out(`icons/icon-maskable-${s}.png`), await square(s, { pad, bg: THEME }));
  }
  // favicons
  const fav = {};
  for (const s of [16, 32, 48]) { fav[s] = await square(s); fs.writeFileSync(out(`icons/favicon-${s}x${s}.png`), fav[s]); }
  fs.writeFileSync(out('favicon.ico'), buildIco([16, 32, 48].map((s) => ({ size: s, buf: fav[s] }))));
  fs.writeFileSync(out('apple-touch-icon.png'), await square(180));
  fs.writeFileSync(out('icons/mstile-150x150.png'), await square(150));

  // Open Graph image 1200x630
  const face = await square(460, { pad: 0 });
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <rect width="1200" height="630" fill="${THEME}"/>
    <text x="90" y="290" font-family="Georgia, serif" font-size="92" font-weight="700" fill="#fff">Milli Centh</text>
    <text x="94" y="365" font-family="Arial, sans-serif" font-size="38" fill="#ede9fe">Personal Portfolio</text>
  </svg>`);
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: THEME } })
    .composite([{ input: svg }, { input: face, left: 690, top: 85 }])
    .png({ compressionLevel: 9 }).toFile(out('assets/images/og.png'));

  console.log('Assets generated.');
})().catch((e) => { console.error(e); process.exit(1); });
