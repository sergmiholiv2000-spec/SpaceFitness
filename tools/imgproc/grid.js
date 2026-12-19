// Overlay a labeled grid on an image for calibration.
// Usage: node grid.js <src> <step> <out>
const sharp = require('sharp');
const [src, stepArg, out] = process.argv.slice(2);
const step = +stepArg || 200;
(async () => {
  const meta = await sharp(src).metadata();
  const W = meta.width, H = meta.height;
  let svg = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">`;
  svg += `<g stroke="red" stroke-width="2" fill="none">`;
  for (let y = 0; y <= H; y += step) svg += `<line x1="0" y1="${y}" x2="${W}" y2="${y}"/>`;
  for (let x = 0; x <= W; x += step) svg += `<line x1="${x}" y1="0" x2="${x}" y2="${H}"/>`;
  svg += `</g><g fill="blue" font-family="Arial" font-size="26" font-weight="bold">`;
  for (let y = 0; y <= H; y += step) svg += `<text x="4" y="${y + 28}">y${y}</text>`;
  for (let x = 0; x <= W; x += step) svg += `<text x="${x + 4}" y="${H - 6}">x${x}</text>`;
  svg += `</g></svg>`;
  await sharp(src).composite([{ input: Buffer.from(svg) }]).png().toFile(out);
  console.log('saved', out, W, H);
})();
