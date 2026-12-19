// Screenshot a specific element by selector.
// Usage: node eshot.js <url> <selector> <out> [width]
const puppeteer = require('puppeteer-core');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const [url, selector, out, w = '1440'] = process.argv.slice(2);

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-first-run', '--no-default-browser-check'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: +w, height: 900, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 800));
  const el = await page.$(selector);
  if (!el) {
    console.error('not found', selector);
    process.exit(1);
  }
  await el.screenshot({ path: out });
  console.log('saved', out);
  await browser.close();
})();
