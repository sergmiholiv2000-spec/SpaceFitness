// Headless screenshot via system Chrome.
// Usage: node shot.js <url> <out> [width] [height] [fullPage]
const { execFile } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const [url, out, w = '1440', h = '1000', full = 'false'] = process.argv.slice(2);

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'shot-'));
  const profile = path.join(tmp, 'profile');
  const args = [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--no-first-run',
    '--no-default-browser-check',
    `--user-data-dir=${profile}`,
    `--window-size=${w},${h}`,
    '--force-device-scale-factor=1',
  ];
  if (full === 'true') args.push('--screenshot', out, url);
  else args.push(`--screenshot=${out}`, `--window-size=${w},${h}`, url);
  // For full page, Chrome headless can't easily; use window-size tall instead.
  execFile(CHROME, args, { timeout: 60000 }, (err, stdout, stderr) => {
    if (err) {
      console.error('ERR', err.message);
      console.error(stderr);
      process.exit(1);
    }
    console.log('saved', out);
    fs.rmSync(tmp, { recursive: true, force: true });
  });
})();
