// Offline regression checks for the static pages and their motion control.
const assert = require('node:assert/strict');
const { readFileSync, statSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');
const checkLayout = require('./check_layout.cjs');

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
    assert.match(page, /Please use sample details only when trying the demo forms\./);
  }
  for (const [, smaller, full] of page.matchAll(/srcset="([^ ]+-(?:240|720)\.webp) \d+w, ([^ ?"]+\.webp)(?:\?[^ ]+)? \d+w"\s+sizes="[^"]+"/g)) {
    assert.ok(statSync(join(root, smaller)).size < statSync(join(root, full)).size);
  }
}
assert.match(read('index.html'), /pgl-desktop-720\.webp 720w/);
assert.match(read('index.html'), /wanderson-desktop-720\.webp 720w/);
const work = read('work.html');
assert.match(work, /pgl-desktop-720\.webp 720w/);
assert.match(work, /wanderson-desktop-tall-720\.webp 720w/);
assert.match(work, /pgl-phone-240\.webp 240w, images\/pgl-phone\.webp 520w" sizes="[^"]+"/);
assert.match(work, /wanderson-phone-240\.webp 240w, images\/wanderson-phone\.webp 520w" sizes="[^"]+"/);
const workIntro = work.match(/<section class="page-head"[\s\S]*?<\/section>/)[0];
assert.doesNotMatch(workIntro, /\bdata-reveal\b/, 'The Work introduction must be visible before reveals run');
assert.deepEqual([...work.matchAll(/<figcaption>(.*?)<\/figcaption>/g)].map(match => match[1]), [
  'Demo screenshots captured 12 November 2026.',
  'Screenshots of the live site captured 2 December 2026. Photographs: William Anderson &amp; Sons.'
]);
assert.match(work, /<li>“This week in the Province”:/);
const home = read('index.html');
assert.match(home, /<a class="text-link" href="#work">See our work<\/a>/);
const meetingImages = [...home.matchAll(/<template class="loop-meeting-source">\s*<img class="loop-meeting" src="images\/pgl-app-meeting\.webp"[^>]*>\s*<\/template>/g)];
assert.equal(meetingImages.length, 2);
assert.equal([...home.matchAll(/pgl-app-meeting\.webp/g)].length, meetingImages.length);
assert.match(read('404.html'), /rel="stylesheet" href="\/styles\.css\?[^"]+"/);
assert.match(css, /\[data-reveal\]:focus-within,[\s\S]+section:target \[data-reveal\] \{ opacity: 1; transform: none; transition: none;/);
assert.match(css, /\.chapter-turn\.is-night \{ background: var\(--night\); \}/);
assert.match(css, /\.chapter-turn \.turn-sky \{ display: block; opacity: 0; transition: opacity/);
console.log('PASS: same-page skip links, header order, image alternatives and variants, 404 CSS and focus states');

function element() {
  const classes = new Set();
  return {
    querySelector: () => null,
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
const phones = meetingImages.map(() => {
  const phone = element();
  const template = {
    content: { cloneNode: () => ({ src: 'images/pgl-app-meeting.webp' }) },
    replaceWith(meeting) { phone.meeting = meeting; }
  };
  phone.querySelector = selector => selector === '.loop-meeting-source' && !phone.meeting ? template : null;
  return phone;
});
const figure = { firstChild: { nodeType: 3, nodeValue: '87K+' } };
const title = element();
const turn = { ...element(), querySelector: selector => selector === '.chapter-name' ? title : null };
let cancelled = 0;
const shooting = { parentNode: sky, style: {}, animate: () => ({ cancel() { cancelled++; } }) };
const reduce = { matches: false, addEventListener(type, fn) { this[type] = fn; } };
const document = {
  documentElement: rootElement,
  readyState: 'complete',
  querySelector: selector => ({ '.motion-toggle': button, '.chapter-turn': turn }[selector] || null),
  querySelectorAll: selector => ({
    '.shooting': [shooting], '[data-live]': [sky, ...phones], '.tale-stats dd, .tale-figure': [figure]
  }[selector] || []),
  addEventListener() {}
};
function IntersectionObserver(callback, options) {
  const targets = new Set();
  this.options = options;
  this.observe = target => targets.add(target);
  this.unobserve = target => targets.delete(target);
  this.disconnect = () => targets.clear();
  this.notify = entry => {
    assert.ok(targets.has(entry.target), 'Intersection target must be observed');
    callback([entry], this);
  };
  observers.push(this);
}
const window = {
  IntersectionObserver, innerHeight: 844, matchMedia: () => reduce, requestIdleCallback: true,
  addEventListener(type, fn) { this[type] = fn; }
};
runInNewContext(read('effects.js'), {
  document, window, IntersectionObserver, sessionStorage: {
    getItem: key => stored.get(key), setItem: (key, value) => stored.set(key, value)
  },
  performance: { now: () => 0 }, requestIdleCallback: fn => fn(),
  requestAnimationFrame: fn => enqueue(frames, fn), cancelAnimationFrame: id => frames.delete(id),
  setTimeout: fn => enqueue(timers, fn), clearTimeout: id => timers.delete(id)
});

observers[0].notify({ target: sky, isIntersecting: true });
assert.equal(button.textContent, 'Pause motion');
runNext(timers);
observers[1].notify({ target: figure, isIntersecting: true });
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

observers[0].notify({ target: phones[0], isIntersecting: true });
assert.equal(phones[0].meeting, undefined, 'Reduced motion keeps a visible phone on its still');
reduce.matches = false;
reduce.change();
assert.equal(phones[0].meeting.src, 'images/pgl-app-meeting.webp');
assert.equal(phones[1].meeting, undefined, 'An offscreen phone stays on its still');
button.click();
observers[0].notify({ target: phones[1], isIntersecting: true });
assert.equal(phones[1].meeting, undefined, 'A newly visible phone stays on its still while paused');
button.click();
assert.equal(phones[1].meeting.src, 'images/pgl-app-meeting.webp');
console.log('PASS: phone meeting screenshots load only when their loops can play');

assert.equal(observers[2].options.rootMargin, '0px 0px -464px 0px');
observers[2].notify({ target: title, isIntersecting: true });
assert.ok(turn.classList.contains('is-night'));
window.innerHeight = 320;
window.resize();
assert.equal(observers[3].options.rootMargin, '0px 0px -176px 0px');
observers[3].notify({ target: title, isIntersecting: false, boundingClientRect: { top: 150 } });
assert.ok(!turn.classList.contains('is-night'));
console.log('PASS: chapter colour trigger follows viewport height after resize');

checkLayout().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
