// Audit overflow and take screenshots at multiple widths using system Chrome.
// Usage: node audit.js <url> <width>
const puppeteer = require('puppeteer-core');
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const [url, w = '414'] = process.argv.slice(2);

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-first-run', '--no-default-browser-check'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: +w, height: 900, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 600));

  const res = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const out = [];
    document.querySelectorAll('*').forEach((e) => {
      const b = e.getBoundingClientRect();
      if (b.right > vw + 1 || b.left < -1) {
        out.push(
          e.tagName +
            '.' +
            (e.className && e.className.toString().split(' ')[0]) +
            ' L' +
            Math.round(b.left) +
            ' R' +
            Math.round(b.right),
        );
      }
    });
    return { vw, scrollW: document.documentElement.scrollWidth, out: out.slice(0, 40) };
  });
  console.log('viewport', res.vw, 'scrollWidth', res.scrollW);
  console.log(res.out.length ? res.out.join('\n') : 'NO OVERFLOW');
  await browser.close();
})();
