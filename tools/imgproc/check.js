// Composite image over a magenta background to verify alpha.
// Usage: node check.js <src> <out>
const sharp = require('sharp');
const [src, out] = process.argv.slice(2);
(async () => {
  const meta = await sharp(src).metadata();
  await sharp({
    create: {
      width: meta.width,
      height: meta.height,
      channels: 4,
      background: { r: 255, g: 0, b: 255, alpha: 1 },
    },
  })
    .composite([{ input: src }])
    .png()
    .toFile(out);
  console.log('saved', out, meta.width, meta.height);
})();
