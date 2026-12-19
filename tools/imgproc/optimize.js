// Оптимизация PNG: ресайз до maxWidth и сжатие палитрой.
// Usage: node optimize.js <dir>
const sharp = require('sharp');
const fs = require('node:fs');
const path = require('node:path');

const dir = process.argv[2];
const MAX = 720;

(async () => {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.png'));
  for (const f of files) {
    const p = path.join(dir, f);
    const before = fs.statSync(p).size;
    const meta = await sharp(p).metadata();
    let img = sharp(p);
    if (meta.width > MAX) img = img.resize({ width: MAX, withoutEnlargement: true });
    const buf = await img.png({ compressionLevel: 9, palette: true, quality: 90 }).toBuffer();
    // Оставляем только если стало меньше
    if (buf.length < before) fs.writeFileSync(p, buf);
    const after = fs.statSync(p).size;
    console.log(f, Math.round(before / 1024) + 'KB', '->', Math.round(after / 1024) + 'KB');
  }
})();
