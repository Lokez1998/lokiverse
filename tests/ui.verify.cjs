const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn } = require('child_process');

const distRoot = path.resolve(__dirname, '..', 'dist', 'client');
if (!fs.existsSync(distRoot)) {
  console.error('dist/client not found. Run "npm run build" first.');
  process.exit(1);
}

const chromeCandidates = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
].filter(Boolean);

const chromePath = chromeCandidates.find((p) => fs.existsSync(p));
if (!chromePath) {
  console.log('Chrome binary not found; skipping headless UI smoke test cleanly.');
  process.exit(0);
}

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
  '.json': 'application/json',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml'
};

const server = http.createServer((req, res) => {
  const urlPath = req.url === '/' ? '/index.html' : req.url.split('?')[0];
  let full = path.join(distRoot, urlPath);
  if (!fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    full = path.join(distRoot, 'index.html');
  }
  const ext = path.extname(full);
  res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream' });
  fs.createReadStream(full).pipe(res);
});

async function run() {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const baseUrl = 'http://127.0.0.1:' + port + '/';

  for (const p of ['favicon.svg', 'og-image.png', 'manifest.webmanifest', 'sw.js', 'robots.txt', 'sitemap.xml', 'llms.txt']) {
    const r = await fetch(baseUrl + p);
    if (r.status !== 200) throw new Error('Missing asset: ' + p);
  }

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lokiverse-ui-'));
  const chrome = spawn(chromePath, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,900',
    '--remote-debugging-port=9238',
    '--user-data-dir=' + userDataDir,
    baseUrl
  ], { stdio: 'ignore' });

  try {
    let wsUrl = null;
    for (let i = 0; i < 30; i++) {
      await new Promise((r) => setTimeout(r, 250));
      try {
        const resp = await fetch('http://127.0.0.1:9238/json/list');
        const list = await resp.json();
        const page = list.find((t) => t.type === 'page' && t.url.startsWith(baseUrl));
        if (page && page.webSocketDebuggerUrl) {
          wsUrl = page.webSocketDebuggerUrl;
          break;
        }
      } catch {}
    }
    if (!wsUrl) throw new Error('Chrome CDP not ready.');

    const ws = new WebSocket(wsUrl);
    await new Promise((res, rej) => {
      ws.addEventListener('open', res);
      ws.addEventListener('error', rej);
    });

    let msgId = 1;
    const errors = [];
    const pending = new Map();
    ws.addEventListener('message', (ev) => {
      const data = JSON.parse(ev.data);
      if (data.id && pending.has(data.id)) {
        pending.get(data.id)(data);
        pending.delete(data.id);
      } else if (data.method === 'Runtime.exceptionThrown') {
        errors.push(JSON.stringify(data.params));
      } else if (data.method === 'Runtime.consoleAPICalled' && data.params.type === 'error') {
        errors.push(JSON.stringify(data.params.args));
      }
    });

    const cdp = (method, params = {}) => new Promise((resolve) => {
      const id = msgId++;
      pending.set(id, resolve);
      ws.send(JSON.stringify({ id, method, params }));
    });

    const evalJS = async (expression) => {
      const res = await cdp('Runtime.evaluate', { expression, returnByValue: true });
      if (res.result && res.result.exceptionDetails) {
        throw new Error('Eval error: ' + JSON.stringify(res.result.exceptionDetails));
      }
      return res.result?.result?.value;
    };

    await cdp('Runtime.enable');
    for (let i = 0; i < 35; i++) {
      const ready = await evalJS(`Array.from(document.querySelectorAll('main button')).some(b => b.textContent.includes('Index ('))`);
      if (ready) break;
      await new Promise((r) => setTimeout(r, 150));
    }

    const tabs = await evalJS(`Array.from(document.querySelectorAll('header nav button')).map(b => b.textContent)`);

    // Open Index drawer, select MOD-02A, verify ConfigMiniLab + URL bar replaceState sync
    await evalJS(`Array.from(document.querySelectorAll('main button')).find(b => b.textContent.includes('Index (')).click()`);
    await new Promise((r) => setTimeout(r, 200));
    await evalJS(`Array.from(document.querySelectorAll('aside button')).find(b => b.textContent.includes('MOD-02A')).click()`);
    await new Promise((r) => setTimeout(r, 250));
    await evalJS(`Array.from(document.querySelectorAll('main button')).find(b => b.textContent.includes('2. Simulate')).click()`);
    await new Promise((r) => setTimeout(r, 250));
    const hasConfigMiniAndUrl = await evalJS(`window.location.search === '?lab=MOD-02A' && document.body.textContent.includes('Interactive Condition & Encoded Query Builder') && !document.body.textContent.includes('A) ')`);

    for (let i = 0; i < tabs.length; i++) {
      await evalJS(`document.querySelectorAll('header nav button')[${i}].click()`);
      await new Promise((r) => setTimeout(r, 350));
    }

    await evalJS(`Array.from(document.querySelectorAll('header nav button')).find(b => b.textContent.includes('Debug')).click()`);
    await new Promise((r) => setTimeout(r, 300));
    const hasDebug = await evalJS(`window.location.search.startsWith('?bug=') && !!document.querySelector('main pre[aria-hidden="true"]') && Array.from(document.querySelectorAll('main button')).some(b => b.textContent.includes('Share'))`);

    await evalJS(`Array.from(document.querySelectorAll('header nav button')).find(b => b.textContent.includes('Cheat & Quiz')).click()`);
    await new Promise((r) => setTimeout(r, 300));

    await evalJS(`Array.from(document.querySelectorAll('main button')).find(b => b.textContent.includes('ACL & Save-Order Simulators')).click()`);
    await new Promise((r) => setTimeout(r, 200));
    const hasSims = await evalJS(`document.body.textContent.includes('Interactive ACL Matrix Evaluator') && document.body.textContent.includes('Who Wins?')`);

    await evalJS(`Array.from(document.querySelectorAll('main button')).find(b => b.textContent.includes('Rapid Drills')).click()`);
    await new Promise((r) => setTimeout(r, 200));
    const hasDrills = await evalJS(`document.body.textContent.includes('Rapid Micro-Drills') && document.body.textContent.includes('Mark Drilled')`);

    await evalJS(`Array.from(document.querySelectorAll('main button')).find(b => b.textContent.includes('Quiz')).click()`);
    await new Promise((r) => setTimeout(r, 200));
    const hasQuiz = await evalJS(`document.body.textContent.includes('26-Question CSA')`);

    await evalJS(`Array.from(document.querySelectorAll('header button')).find(b => b.textContent.includes('Ctrl+K')).click()`);
    await new Promise((r) => setTimeout(r, 350));
    const hasPalette = await evalJS(`!!document.querySelector('input[placeholder*="32 commands"]') && document.body.textContent.includes('32 /Cmds')`);
    await evalJS(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === '32')?.click()`);
    await new Promise((r) => setTimeout(r, 200));
    const hasSlash = await evalJS(`document.body.textContent.includes('/incident.list') && document.body.textContent.includes('/sys_security_acl.list')`);
    await evalJS(`Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('/incident.list'))?.click()`);
    await new Promise((r) => setTimeout(r, 250));
    const jumpedViaSlash = await evalJS(`window.location.search === '?lab=MOD-02A'`);
    const hasFooter = await evalJS(`!!document.querySelector('footer a[href*="github.com/Lokez1998/lokiverse"]') && !!document.querySelector('footer a[href*="reddit.com/r/servicenow"]') && document.querySelector('footer')?.textContent.includes('2026 Loki Verse') && document.querySelector('footer')?.textContent.includes('Cloudflare Pages')`);

    console.log('Tabs:', tabs, '| ConfigMini+URL:', hasConfigMiniAndUrl, '| Debug:', hasDebug, '| Sims:', hasSims, '| Drills:', hasDrills, '| Quiz:', hasQuiz, '| Palette:', hasPalette, '| Slash:', hasSlash && jumpedViaSlash, '| Footer:', hasFooter, '| Errors:', errors.length);
    if (errors.length > 0 || !hasConfigMiniAndUrl || !hasDebug || !hasSims || !hasDrills || !hasQuiz || !hasPalette || !hasSlash || !jumpedViaSlash || !hasFooter) {
      throw new Error('UI verification failed!');
    }
    ws.close();
    console.log('ALL LOKI VERSE UI CHECKS PASSED!');
  } finally {
    chrome.kill();
    server.close();
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
