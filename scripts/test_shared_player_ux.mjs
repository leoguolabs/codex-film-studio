// Dependency-free state-machine regression: real player module with a small media DOM double.
import assert from 'node:assert/strict';
import {test} from 'node:test';

class Element {
  constructor(tag = 'div') { this.tagName = tag; this.children = []; this.attrs = {}; this.dataset = {}; this.style = {}; this.events = new Map(); this.hidden = false; this.textContent = ''; }
  setAttribute(name, value) { this.attrs[name] = String(value); }
  getAttribute(name) { return this.attrs[name] ?? null; }
  toggleAttribute(name, value) { if (value) this.attrs[name] = ''; else delete this.attrs[name]; }
  addEventListener(name, callback) { const callbacks = this.events.get(name) ?? []; callbacks.push(callback); this.events.set(name, callbacks); }
  dispatchEvent(event) { for (const callback of this.events.get(event.type) ?? []) callback(event); }
  async emit(name) { await Promise.all((this.events.get(name) ?? []).map(callback => callback({currentTarget: this}))); }
  append(child) { this.children.push(child); child.parent = this; }
  replaceChildren() { this.children = []; }
  after(sibling) { this.afterElement = sibling; }
  remove() { this.parent.children = this.parent.children.filter(node => node !== this); }
  querySelectorAll() { return this.children.filter(node => ['track', 'source'].includes(node.tagName)); }
  querySelector() { return this.children.find(node => node.tagName === 'source' && node.getAttribute('src')); }
}
class Video extends Element {
  constructor() { super('video'); this.paused = true; this.ended = false; this.error = null; this.loads = 0; }
  set src(value) { this.setAttribute('src', value); }
  get src() { return this.getAttribute('src'); }
  pause() { this.paused = true; this.emit('pause'); }
  play() { this.paused = false; this.emit('play'); return this.pendingPlay ?? Promise.resolve(); }
  load() { this.loads += 1; this.error = null; }
}
const films = [0, 1].map(index => ({title:{en:`Film ${index + 1}`,zh:`影片 ${index + 1}`}, file:index ? 'https://media.example/second.mp4' : 'first.mp4', poster:'poster.jpg', duration:90, width:1920, height:1080, fps:30, captions:[]}));
let fixtureCount = 0;
async function fixture({broken = false} = {}) {
  const section = new Element(), player = new Video();
  const selectors = ['title','meta','choices','status','download','play'];
  const nodes = Object.fromEntries(selectors.map(name => [name,new Element(name === 'play' ? 'button' : 'div')]));
  nodes.download.href = 'https://studio.example/styles/test/media/films.json';
  section.dataset.filmScreening = 'media/films.json';
  section.querySelector = selector => selector === 'video' ? player : nodes[selector.match(/data-film-(.*)\]/)[1]];
  section.querySelectorAll = () => [];
  const root = {lang:'en'};
  let observe, failures = broken ? 1 : 0;
  globalThis.document = {documentElement:root, querySelector:() => section, createElement:tag => new Element(tag)};
  globalThis.location = new URL('https://studio.example/styles/test/index.html');
  globalThis.MutationObserver = class { constructor(callback) { observe = callback; } observe() {} };
  globalThis.fetch = async () => failures-- > 0 ? {ok:false,status:503} : {ok:true,json:async()=>({films})};
  const errors = [], oldError = console.error; console.error = error => errors.push(error.message);
  try { await import(`../catalog/film-screening.mjs?test=${++fixtureCount}`); } finally { console.error = oldError; }
  return {section, player, ...nodes, errors, setLanguage: lang => { root.lang = lang; observe(); }};
}

test('play state, native controls, language, editions, downloads and cancelled play stay consistent', async () => {
  const view = await fixture();
  assert.equal(view.section.dataset.ready, 'true');
  assert.equal(view.play.textContent, '▶ Play film');
  assert.equal(view.download.textContent, 'Download MP4 ↓');
  await view.play.emit('click');
  assert.equal(view.play.textContent, 'Ⅱ Pause film');
  await view.play.emit('click');
  assert.equal(view.player.paused, true);
  await view.player.play();
  view.setLanguage('zh-CN');
  assert.equal(view.play.textContent, 'Ⅱ 暂停影片');
  assert.equal(view.player.paused, false);
  view.player.pause();
  assert.equal(view.play.textContent, '▶ 播放影片');
  view.player.ended = true; await view.player.emit('ended');
  assert.equal(view.play.textContent, '↻ 重新播放');
  await view.play.emit('click');
  assert.equal(view.player.currentTime, 0);
  view.player.pause(); view.player.ended = false;
  let reject;
  view.player.pendingPlay = new Promise((_, failure) => { reject = failure; });
  const pending = view.play.emit('click');
  await view.choices.children[1].emit('click');
  reject(Object.assign(new Error('edition switched'),{name:'AbortError'}));
  await pending;
  assert.equal(view.status.hidden, true);
  assert.equal(view.download.textContent, '打开 MP4 ↗');
  assert.equal(view.download.target, '_blank');
  assert.equal(view.download.getAttribute('download'), null);
  assert.equal(view.choices.children[1].getAttribute('aria-pressed'), 'true');
});

test('manifest outage hides a JSON download and recovers through an explicit retry', async () => {
  const view = await fixture({broken:true});
  assert.equal(view.errors.length, 1);
  assert.equal(view.play.disabled, true);
  assert.equal(view.download.hidden, true);
  assert.equal(view.status.hidden, false);
  assert.equal(view.status.afterElement.hidden, false);
  await view.status.afterElement.emit('click');
  assert.equal(view.section.dataset.ready, 'true');
  assert.equal(view.play.disabled, false);
  assert.equal(view.download.hidden, false);
  assert.equal(view.status.hidden, true);
  assert.equal(view.status.afterElement.hidden, true);
});
