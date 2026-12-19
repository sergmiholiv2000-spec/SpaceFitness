// Screenshot with system Chrome via puppeteer-core.
// Usage: node pshot.js <url> <out> [width] [height] [fullPage]
const puppeteer = require('puppeteer-core');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const [url, out, w = '1440', h = '900', full = 'false'] = process.argv.slice(2);

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-first-run', '--no-default-browser-check'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: +w, height: +h, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 800));
  await page.screenshot({ path: out, fullPage: full === 'true' });
  console.log('saved', out);
  await browser.close();
})();
