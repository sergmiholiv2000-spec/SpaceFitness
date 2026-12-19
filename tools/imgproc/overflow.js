// Find elements wider than the viewport.
// Usage: node overflow.js <url> <width>
const { execFile } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const [url, w = '414'] = process.argv.slice(2);

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ovf-'));
  const profile = path.join(tmp, 'p');
  const js = `(async()=>{const r=[];const vw=document.documentElement.clientWidth;document.querySelectorAll('*').forEach(e=>{const b=e.getBoundingClientRect();if(b.right>vw+1||b.left<-1){r.push(e.tagName+'.'+(e.className&&e.className.toString().split(' ')[0])+' L'+Math.round(b.left)+' R'+Math.round(b.right));}});return r.slice(0,40).join('\\n');})()`;
  // Use a data: URL page that loads the target in an iframe won't work cross-origin easily; instead inject via --dump-dom is limited.
  // Simpler: use Chrome's --virtual-time-budget with a temporary HTML that fetches and evals.
  const helper = `<!doctype html><meta charset=utf8><body><iframe id=f src="${url}" style="width:${w}px;height:800px;border:0"></iframe><pre id=o></pre><script>const f=document.getElementById('f');f.onload=()=>{try{const d=f.contentDocument;const vw=d.documentElement.clientWidth;const out=[];d.querySelectorAll('*').forEach(e=>{const b=e.getBoundingClientRect();if(b.right>vw+1||b.left<-1){out.push(e.tagName+'.'+(e.className&&e.className.toString().split(' ')[0])+' L'+Math.round(b.left)+' R'+Math.round(b.right));}});document.getElementById('o').textContent=out.join('\\n')||'NONE';}catch(e){document.getElementById('o').textContent='ERR '+e.message}}<\/script>`;
  const htmlPath = path.join(tmp, 'h.html');
  fs.writeFileSync(htmlPath, helper);
  execFile(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${profile}`, '--virtual-time-budget=3000', '--dump-dom', 'file:///' + htmlPath.replace(/\\/g, '/')], { timeout: 40000 }, (err, stdout) => {
    if (err) { console.error(err.message); process.exit(1); }
    const m = stdout.match(/<pre id="o">([\s\S]*?)<\/pre>/);
    console.log(m ? m[1] : 'no result');
    fs.rmSync(tmp, { recursive: true, force: true });
  });
})();
