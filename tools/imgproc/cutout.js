// Crop + remove uniform background (flood fill from borders) -> transparent PNG.
// Usage: node cutout.js <src> <x> <y> <w> <h> <out> [tolerance]
const sharp = require('sharp');

function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

(async () => {
  const [src, x, y, w, h, out, tolArg] = process.argv.slice(2);
  const tol = tolArg ? +tolArg : 26;

  const { data, info } = await sharp(src)
    .extract({ left: +x, top: +y, width: +w, height: +h })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const W = info.width, H = info.height, C = info.channels;
  const idx = (px, py) => (py * W + px) * C;

  // Seed background colors from the four corners (average of a small patch)
  const seeds = [];
  const patch = 6;
  const corners = [[0, 0], [W - patch, 0], [0, H - patch], [W - patch, H - patch]];
  for (const [cx, cy] of corners) {
    let r = 0, g = 0, b = 0, n = 0;
    for (let yy = cy; yy < cy + patch; yy++)
      for (let xx = cx; xx < cx + patch; xx++) {
        const i = idx(xx, yy); r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
      }
    seeds.push([r / n, g / n, b / n]);
  }
  const near = (i) => {
    for (const s of seeds) {
      const dr = data[i] - s[0], dg = data[i + 1] - s[1], db = data[i + 2] - s[2];
      if (Math.sqrt(dr * dr + dg * dg + db * db) < tol) return true;
    }
    return false;
  };

  const visited = new Uint8Array(W * H);
  const stack = [];
  for (let x2 = 0; x2 < W; x2++) { stack.push([x2, 0]); stack.push([x2, H - 1]); }
  for (let y2 = 0; y2 < H; y2++) { stack.push([0, y2]); stack.push([W - 1, y2]); }

  while (stack.length) {
    const [px, py] = stack.pop();
    if (px < 0 || py < 0 || px >= W || py >= H) continue;
    const p = py * W + px;
    if (visited[p]) continue;
    const i = idx(px, py);
    if (!near(i)) continue;
    visited[p] = 1;
    data[i + 3] = 0; // transparent
    stack.push([px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]);
  }

  // Feather edges: any opaque pixel adjacent to transparent gets partial alpha
  for (let py = 1; py < H - 1; py++) {
    for (let px = 1; px < W - 1; px++) {
      const i = idx(px, py);
      if (data[i + 3] === 0) continue;
      const neigh = [idx(px + 1, py), idx(px - 1, py), idx(px, py + 1), idx(px, py - 1)];
      if (neigh.some((n) => data[n + 3] === 0)) data[i + 3] = 200;
    }
  }

  await sharp(data, { raw: { width: W, height: H, channels: C } })
    .trim({ threshold: 1 })
    .png()
    .toFile(out);
  console.log('saved', out);
})();
