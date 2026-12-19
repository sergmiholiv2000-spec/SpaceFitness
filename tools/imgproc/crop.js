// Crop a region from a source image and save it (for calibration / inspection).
// Usage: node crop.js <src> <x> <y> <w> <h> <out>
const sharp = require('sharp');
const [src, x, y, w, h, out] = process.argv.slice(2);
(async () => {
  await sharp(src)
    .extract({ left: +x, top: +y, width: +w, height: +h })
    .png()
    .toFile(out);
  console.log('saved', out);
})();
