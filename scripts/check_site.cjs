// Offline regression checks for the static pages and their motion control.
const assert = require('node:assert/strict');
const { readFileSync, statSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

const root = join(__dirname, '..');
const read = name => readFileSync(join(root, name), 'utf8');
const css = read('styles.css');

for (const name of ['index.html', 'work.html', 'privacy.html']) {
  const page = read(name);
  assert.match(page, /class="skip-link" href="#main"/);
  assert.match(page, /<main id="main" tabindex="-1">/);
  assert.match(page, /header-cta-narrow[\s\S]+<nav class="site-nav"[\s\S]+<\/nav>\s*<a class="btn btn-small header-cta"/);
  for (const image of page.matchAll(/<img [^>]*>/g)) {
    assert.match(image[0], /\bwidth="\d+" height="\d+"/);
    assert.match(image[0], /\balt="[^"]*"/);
  }
  if (name === 'privacy.html') {
    assert.doesNotMatch(page, /<script\b/);
    assert.match(page, /Pause motion.+current tab session/);
  } else {
    assert.match(page, /<script src="site\.js\?[^"]+" defer>/);
    assert.match(page, /Demo forms do not send messages\./);
  }
  for (const match of page.matchAll(/srcset="([^ ]+)-720\.webp 720w, ([^ ?"]+\.webp)(?:\?[^ ]+)? \d+w"\s+sizes="[^"]+"/g)) {
    assert.ok(statSync(join(root, match[1] + '-720.webp')).size < statSync(join(root, match[2])).size);
  }
}
assert.match(read('index.html'), /pgl-desktop-720\.webp 720w/);
assert.match(read('index.html'), /ab2000-desktop-720\.webp 720w/);
assert.match(read('work.html'), /ab2000-desktop-tall-720\.webp 720w/);
assert.match(read('404.html'), /rel="stylesheet" href="\/styles\.css\?[^"]+"/);
assert.match(css, /\[data-reveal\]:focus-within,[\s\S]+section:target \[data-reveal\] \{ opacity: 1; transform: none; transition: none;/);
assert.match(css, /\.chapter-turn\.is-night \{ background: var\(--night\); \}/);
assert.match(css, /\.chapter-turn \.turn-sky \{ display: block; opacity: 0; transition: opacity/);
console.log('PASS: same-page skip links, header order, image alternatives and variants, 404 CSS and focus states');

function element() {
  const classes = new Set();
  return {
    classList: {
      contains: name => classes.has(name),
      add: name => classes.add(name),
      toggle(name, on) { if (on) classes.add(name); else classes.delete(name); }
    }
  };
}

const observers = [];
const timers = new Map();
const frames = new Map();
const stored = new Map();
function enqueue(queue, fn) {
  const handle = Symbol();
  queue.set(handle, fn);
  return handle;
}
function runNext(queue, now) {
  const [handle, callback] = queue.entries().next().value;
  queue.delete(handle);
  callback(now);
}

const rootElement = element();
const button = { addEventListener(type, fn) { this[type] = fn; } };
const sky = { ...element(), clientWidth: 320 };
const figure = { firstChild: { nodeType: 3, nodeValue: '87K+' } };
let cancelled = 0;
const shooting = { parentNode: sky, style: {}, animate: () => ({ cancel() { cancelled++; } }) };
const reduce = { matches: false, addEventListener(type, fn) { this[type] = fn; } };
const document = {
  documentElement: rootElement,
  readyState: 'complete',
  querySelector: selector => selector === '.motion-toggle' ? button : null,
  querySelectorAll: selector => ({ '.shooting': [shooting], '[data-live]': [sky] }[selector] || []),
  addEventListener() {}
};
function IntersectionObserver(callback) {
  observers.push(callback);
  this.observe = this.unobserve = () => {};
}
const window = { IntersectionObserver, matchMedia: () => reduce, requestIdleCallback: true, addEventListener() {} };
runInNewContext(read('effects.js'), {
  document, window, IntersectionObserver, sessionStorage: {
    getItem: key => stored.get(key), setItem: (key, value) => stored.set(key, value)
  },
  performance: { now: () => 0 }, requestIdleCallback: fn => fn(),
  requestAnimationFrame: fn => enqueue(frames, fn), cancelAnimationFrame: id => frames.delete(id),
  setTimeout: fn => enqueue(timers, fn), clearTimeout: id => timers.delete(id)
});

observers[0]([{ target: sky, isIntersecting: true }]);
assert.equal(button.textContent, 'Pause motion');
runNext(timers);
observers[1]([{ target: figure, isIntersecting: true }]);
runNext(frames, 16);
assert.notEqual(figure.firstChild.nodeValue, '87K+');
button.click();
assert.equal(figure.firstChild.nodeValue, '87K+');
assert.equal(frames.size + timers.size, 0);
assert.equal(cancelled, 1);
assert.equal(button.textContent, 'Play motion');
assert.equal(stored.get('tt-motion'), 'paused');
assert.ok(rootElement.classList.contains('fx-paused'));

button.click();
assert.equal(button.textContent, 'Pause motion');
runNext(timers);
reduce.matches = true;
reduce.change();
assert.equal(cancelled, 2);
assert.equal(timers.size, 0);
assert.equal(button.hidden, true);
console.log('PASS: pause settles count-up, cancels shooting stars, saves the preference and honours reduced motion');
