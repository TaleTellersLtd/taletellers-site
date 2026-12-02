// Render the static site in a local headless Chromium browser without fetching external resources.
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync } = require('node:fs');
const { createServer } = require('node:http');
const { tmpdir } = require('node:os');
const { basename, dirname, extname, join } = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');

const root = realpathSync(join(__dirname, '..'));
const pages = new Map([
  ['/', 'index.html'], ['/work.html', 'work.html'], ['/privacy.html', 'privacy.html'],
  ['/lost/path/page', '404.html']
]);
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.ico': 'image/vnd.microsoft.icon',
  '.png': 'image/png', '.webp': 'image/webp'
};

function servePage(request, response) {
  const path = new URL(request.url, 'http://127.0.0.1').pathname;
  const page = pages.get(path === '/index.html' ? '/' : path);
  const name = page || path.slice(1);
  if (!page && !/^(?:styles\.css|site\.js|effects\.js|favicon\.(?:svg|ico)|apple-touch-icon\.png|(?:images|fonts)\/[\w.-]+)$/.test(name)) {
    response.writeHead(404).end();
    return;
  }
  try {
    const content = readFileSync(join(root, name));
    response.writeHead(name === '404.html' ? 404 : 200, { 'Content-Type': types[extname(name)] }).end(content);
  } catch (error) {
    response.writeHead(404).end();
  }
}

function browserCommand() {
  if (process.env.CHROME_BIN) return process.env.CHROME_BIN;
  if (process.platform === 'win32') {
    const folders = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA].filter(Boolean);
    return folders.map(path => join(path, 'Google', 'Chrome', 'Application', 'chrome.exe')).find(existsSync) ||
      folders.map(path => join(path, 'Microsoft', 'Edge', 'Application', 'msedge.exe')).find(existsSync) || 'chrome';
  }
  return process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'chromium';
}

async function connect(chrome, profile) {
  let failed;
  chrome.on('error', error => { failed = error; });
  const portFile = join(profile, 'DevToolsActivePort');
  for (let attempt = 0; attempt < 100 && !existsSync(portFile); attempt++) {
    if (failed || chrome.exitCode !== null) break;
    await delay(100);
  }
  if (failed) throw new Error('Could not start the browser. Set CHROME_BIN to its executable.', { cause: failed });
  assert.ok(existsSync(portFile), 'The browser did not open a local DevTools port (exit code ' + chrome.exitCode + ')');
  const [port] = readFileSync(portFile, 'utf8').split('\n');
  const tabs = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
  const tab = tabs.find(target => target.type === 'page' && target.url === 'about:blank');
  assert.ok(tab, 'Could not find the browser test tab');
  const socket = new WebSocket(tab.webSocketDebuggerUrl);
  await once(socket, 'open', { signal: AbortSignal.timeout(10000) });
  return socket;
}

function debuggerClient(socket) {
  let id = 0;
  const pending = new Map();
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    const callback = pending.get(message.id ?? message.method);
    if (callback) callback(message);
  });
  async function receive(key) {
    let timeout;
    try {
      return await new Promise((resolve, reject) => {
        pending.set(key, resolve);
        timeout = setTimeout(() => reject(new Error('DevTools timed out waiting for ' + key)), 10000);
      });
    } finally {
      pending.delete(key);
      clearTimeout(timeout);
    }
  }
  return {
    receive,
    async send(method, params = {}) {
      const reply = receive(++id);
      socket.send(JSON.stringify({ id, method, params }));
      const message = await reply;
      assert.ok(!message.error, method + ': ' + JSON.stringify(message.error));
      return message.result;
    }
  };
}

// These functions run in the browser, where CSS geometry and actual keyboard focus are available.
function pageLayout() {
  const targets = [...document.querySelectorAll('a[href], button')].filter(el => el.tabIndex >= 0 && el.getClientRects().length);
  targets.forEach((el, index) => { el.dataset.tabCheck = index; });
  const { clientWidth, scrollWidth } = document.documentElement;
  return { clientWidth, scrollWidth, targets: targets.map(el => el.getAttribute('aria-label') || el.textContent.trim()) };
}

async function focusedTarget() {
  const el = document.activeElement;
  let box = el.getBoundingClientRect();
  // The site scrolls smoothly when Tab moves focus below the fold; a long jump in headless Chrome can take over a
  // second (the 28 Nov night gate failed on the footer link at 800 ms).
  const deadline = performance.now() + 3000;
  while ((box.top < -1 || box.bottom > innerHeight + 1) && performance.now() < deadline) {
    await new Promise(requestAnimationFrame);
    box = el.getBoundingClientRect();
  }
  const { left, right, top, bottom, width, height } = box;
  const style = getComputedStyle(el);
  let visible = style.visibility === 'visible';
  for (let parent = el; parent; parent = parent.parentElement) {
    visible &&= Number(getComputedStyle(parent).opacity) > 0;
  }
  return {
    index: el.dataset.tabCheck, left, right, top, bottom, width, height,
    inline: el.matches('.prose a, .disclaimer a'),
    focused: visible && el.matches(':focus-visible') && parseFloat(style.outlineWidth) > 0 &&
      !['none', 'hidden'].includes(style.outlineStyle) && style.outlineColor !== 'rgba(0, 0, 0, 0)'
  };
}

function homeOrder() {
  return [...document.querySelectorAll('.case, .plate')].map(item => {
    const figure = item.querySelector('figure');
    const heading = item.querySelector('.case-body, h3');
    const mediaBox = figure.getBoundingClientRect();
    const textBox = heading.getBoundingClientRect();
    return {
      textFirst: Boolean(heading.compareDocumentPosition(figure) & Node.DOCUMENT_POSITION_FOLLOWING),
      textAbove: textBox.bottom <= mediaBox.top,
      imageAbove: mediaBox.bottom <= textBox.top,
      imageLeft: mediaBox.right <= textBox.left,
      imageRight: mediaBox.left >= textBox.right
    };
  });
}

async function epigraphLayout() {
  const epigraph = document.querySelector('.chapter-turn .epigraph');
  epigraph.scrollIntoView({ block: 'center', behavior: 'instant' });
  const text = document.createRange();
  text.selectNodeContents(epigraph);
  const deadline = performance.now() + 3000;
  const content = epigraph.parentElement;
  while (Number(getComputedStyle(content).opacity) < 1 && performance.now() < deadline) {
    await new Promise(requestAnimationFrame);
  }
  const lines = [...text.getClientRects()];
  return {
    fontSize: getComputedStyle(document.documentElement).fontSize,
    stagePosition: getComputedStyle(epigraph.closest('.chapter-stage')).position,
    visible: getComputedStyle(content).opacity === '1' && lines.length > 0 && lines.every(line => {
      const { left, right, top, bottom } = line;
      return left >= 0 && right <= document.documentElement.clientWidth && top >= 0 && bottom <= innerHeight &&
        epigraph.contains(document.elementFromPoint((left + right) / 2, (top + bottom) / 2));
    })
  };
}

async function checkLayout() {
  const temp = realpathSync(tmpdir());
  const profile = mkdtempSync(join(temp, '.site-check-'));
  let server, chrome, socket;
  try {
    server = createServer(servePage).listen(0, '127.0.0.1');
    await once(server, 'listening');
    const origin = 'http://127.0.0.1:' + server.address().port;
    chrome = spawn(browserCommand(), [
      '--headless', '--disable-extensions', '--disable-background-networking', '--disable-component-update', '--no-proxy-server',
      '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1', '--no-first-run', '--no-default-browser-check',
      '--remote-debugging-port=0', '--user-data-dir=' + profile,
      ...(process.argv.includes('--no-sandbox') ? ['--no-sandbox'] : []), 'about:blank'
    ], { stdio: 'ignore', windowsHide: true });
    socket = await connect(chrome, profile);
    const { send, receive } = debuggerClient(socket);
    async function evaluate(expression) {
      const { result, exceptionDetails } = await send('Runtime.evaluate', {
        expression, awaitPromise: true, returnByValue: true
      });
      assert.ok(!exceptionDetails, result.description);
      return result.value;
    }
    async function load(path) {
      const [, navigation] = await Promise.all([
        receive('Page.loadEventFired'), send('Page.navigate', { url: origin + path })
      ]);
      assert.ok(!navigation.errorText, path + ': ' + navigation.errorText);
      await evaluate('document.fonts.ready.then(() => new Promise(resolve => requestIdleCallback(resolve, { timeout: 1500 })))');
    }
    await send('Page.enable');
    // Smooth scrolling to a far focus target never settled in headless Chrome (night gates 28 and 29 Nov, even at 3 s),
    // so the layout and focus pass runs with reduced motion: the site then scrolls instantly (styles.css reduce block).
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    for (const width of [320, 360, 390, 430, 768]) {
      const height = 844;
      await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
      for (const path of pages.keys()) {
        const label = path + ' at ' + width + 'px';
        await load(path);
        const layout = await evaluate('(' + pageLayout + ')()');
        assert.equal(layout.scrollWidth, layout.clientWidth, label + ': horizontal overflow');
        if (path === '/') {
          const order = await evaluate('(' + homeOrder + ')()');
          assert.equal(order.length, 6);
          assert.ok(order.every(item => item.textFirst && item.textAbove), label + ': demo and service text must precede the screenshots');
        }
        for (const [index, name] of layout.targets.entries()) {
          const target = label + ' ' + name;
          const key = { key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 };
          await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...key });
          await send('Input.dispatchKeyEvent', { type: 'keyUp', ...key });
          const focus = await evaluate('(' + focusedTarget + ')()');
          assert.equal(focus.index, String(index), target + ': keyboard tab order');
          assert.ok(focus.focused, target + ': missing visible focus');
          // Scroll offsets can be rounded to whole pixels even when target bounds are fractional.
          assert.ok(focus.left >= -1 && focus.right <= layout.clientWidth + 1 && focus.top >= -1 && focus.bottom <= height + 1,
            target + ': focused target outside the viewport ' + JSON.stringify(focus));
          if (!focus.inline) assert.ok(focus.width >= 44 && focus.height >= 44, target + ': target smaller than 44×44 CSS px');
        }
      }
    }
    console.log('PASS: four routes at 320, 360, 390, 430 and 768 CSS px (reading order, overflow, targets and keyboard focus)');
    await send('Emulation.setDeviceMetricsOverride', { width: 1366, height: 844, deviceScaleFactor: 1, mobile: false });
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await load('/');
    const [province, wanderson, ...plates] = await evaluate('(' + homeOrder + ')()');
    assert.ok(province.imageLeft && wanderson.imageRight && plates.every(plate => plate.imageAbove),
      'The desktop layout must keep alternating case studies and place service screenshots above their text');
    console.log('PASS: desktop case-study and service screenshot placement');
    const loadedMeeting = await evaluate(`(async () => {
      for (const phone of document.querySelectorAll('.phone-loop')) {
        phone.scrollIntoView();
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      }
      return Boolean(document.querySelector('.loop-meeting')) || performance.getEntriesByType('resource')
        .some(entry => entry.name.endsWith('/images/pgl-app-meeting.webp'));
    })()`);
    assert.equal(loadedMeeting, false, 'Reduced motion must keep both meeting screenshots unloaded');
    console.log('PASS: neither reduced-motion phone requests the meeting screenshot');

    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
    await send('Emulation.setDeviceMetricsOverride', { width: 768, height: 320, deviceScaleFactor: 1, mobile: false });
    await send('Page.setFontSizes', { fontSizes: { standard: 32 } });
    await load('/index.html');
    const epigraph = await evaluate('(' + epigraphLayout + ')()');
    assert.equal(epigraph.fontSize, '32px', 'The landscape case must use a 32px default font');
    assert.equal(epigraph.stagePosition, 'static', 'Chapter II must use normal flow in short landscape');
    assert.ok(epigraph.visible, 'The entire Chapter II epigraph must be visible at 768×320 with a 32px default font');
    console.log('PASS: Chapter II epigraph at 768×320 with a 32px default font');
  } finally {
    try {
      if (chrome?.pid && chrome.exitCode === null && chrome.signalCode === null) {
        const exited = once(chrome, 'exit');
        if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ id: 0, method: 'Browser.close' }));
        else chrome.kill();
        await exited;
      }
    } finally {
      socket?.close();
      server?.close();
      const target = realpathSync(profile);
      assert.ok(dirname(target) === temp && basename(target).startsWith('.site-check-'));
      rmSync(target, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    }
  }
}

module.exports = checkLayout;
