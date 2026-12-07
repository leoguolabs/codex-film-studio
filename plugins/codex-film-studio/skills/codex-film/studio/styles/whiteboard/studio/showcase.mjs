import {comparisonBeats} from './src/comparison.mjs'
import {messages, localizedSources, resolveLanguage} from './showcase-i18n.mjs?v=notebook-1'
import {mountMarkerJourney} from './marker-journey.mjs?v=notebook-2'

const $ = id => document.getElementById(id)
const main = $('film-player')
const edition = new URLSearchParams(location.search).get('edition') === 'long' ? 'long' : 'short'
const base = edition === 'long' ? 'editions/long/' : ''
const time = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')
const read = async path => {
  const response = await fetch(path)
  if (!response.ok) throw new Error(path + ': ' + response.status)
  return response.json()
}

const langTags = {en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi'}
const siteRoot = new URL('../../../', location.href)
let storedLanguage
try { storedLanguage = localStorage.getItem('codex-film-language') } catch {}
let language = resolveLanguage(location.search, storedLanguage, navigator.language)
let beats = [], claims = []

// The preview is a short passage from the selected release. The same native player
// becomes the full film, so scrubbing, captions and downloads refer to one edition.
const excerptStart = edition === 'long' ? 17 : 5.2
const excerptEnd = excerptStart + 9.5
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let fullFilm = false, inView = false, allowPreview = !reduced.matches, previewEnded = false

function labelPreview() {
  const copy = messages[language] || messages.en
  const key = previewEnded ? 'replayPreview' : main.paused ? 'resumePreview' : 'pausePreview'
  $('toggle-preview').textContent = copy[key] ?? messages.en[key]
}

function syncPreview() {
  if (fullFilm) return
  if (!allowPreview || !inView || document.hidden || previewEnded) {
    main.pause()
    return
  }
  if (main.readyState < HTMLMediaElement.HAVE_METADATA) return
  if (main.currentTime < excerptStart || main.currentTime >= excerptEnd) main.currentTime = excerptStart
  main.play().catch(error => {
    if (error.name !== 'AbortError' && !fullFilm) {
      allowPreview = false
      labelPreview()
    }
  })
}

function playFilm(start, focusPlayer = false) {
  if (!fullFilm) {
    fullFilm = true
    main.muted = false
    main.controls = true
    document.querySelector('.preview-controls').hidden = true
  }
  main.currentTime = start
  main.play().catch(() => {}) // Native controls remain available if playback needs another gesture.
  if (focusPlayer) main.focus({preventScroll: true})
  markChapter()
}

function markChapter() {
  const buttons = Array.from($('chapters').children)
  const current = fullFilm && buttons.filter(button => Number(button.dataset.start) <= main.currentTime).at(-1)
  for (const button of buttons) {
    if (button === current) button.setAttribute('aria-current', 'true')
    else button.removeAttribute('aria-current')
  }
}

function renderChapters() {
  const ids = edition === 'short'
    ? ['hook', 'study', 'counter', 'practice', 'closing']
    : ['hook', 'turkey', 'delay', 'guidance', 'example', 'closing']
  const container = $('chapters')
  const chapterCopy = messages[language]?.chapters || messages.en.chapters
  container.replaceChildren()
  for (const id of ids) {
    const beat = beats.find(item => item.id === id)
    if (!beat) continue
    const button = document.createElement('button'), stamp = document.createElement('small')
    const label = chapterCopy[id] ?? messages.en.chapters[id] ?? beat.label ?? id
    button.type = 'button'
    button.dataset.start = beat.start
    stamp.textContent = time(beat.start)
    button.append(stamp, document.createTextNode(label))
    button.onclick = () => {
      playFilm(beat.start)
      main.scrollIntoView({block: 'nearest', behavior: reduced.matches ? 'instant' : 'smooth'})
    }
    container.append(button)
  }
  markChapter()
}

function renderSources() {
  const container = $('source-list'), seen = new Set()
  const sourceMap = localizedSources[language]
  container.replaceChildren()
  for (const claim of claims) {
    if (seen.has(claim.source)) continue
    seen.add(claim.source)
    const item = document.createElement('article'), id = document.createElement('b')
    const body = document.createElement('div'), link = document.createElement('a'), kind = document.createElement('p')
    const translated = sourceMap?.[claim.id]
    item.className = 'source'
    id.textContent = claim.id
    link.href = claim.source
    link.textContent = (translated?.[0] || claim.claim) + ' ↗'
    kind.textContent = translated?.[1] || claim.type
    body.append(link, kind)
    item.append(id, body)
    container.append(item)
  }
}

function syncHomeLinks() {
  const home = new URL('./', siteRoot)
  home.searchParams.set('lang', language)
  for (const selector of ['.brand', '.footer-home']) {
    const link = document.querySelector(selector)
    if (link) link.href = home.href
  }
  const rebuildLink = document.querySelector('[data-i18n="rebuild"]')
  if (rebuildLink && !/^https?:/i.test(rebuildLink.getAttribute('href') || '')) {
    const prefix = language === 'en' ? '' : language + '/'
    rebuildLink.href = new URL(prefix + 'cases/whiteboard-rebuild/', siteRoot).href
  }
}

function applyLanguage() {
  const copy = messages[language] || messages.en
  document.documentElement.lang = langTags[language] || 'en'
  document.title = copy.title ?? messages.en.title
  document.querySelector('meta[name="description"]').content = copy.description ?? messages.en.description
  for (const element of document.querySelectorAll('[data-i18n]')) {
    const key = element.dataset.i18n
    element.textContent = copy[key] ?? messages.en[key] ?? ''
  }
  // The translated markup is fixed, repository-owned copy.
  for (const element of document.querySelectorAll('[data-i18n-html]')) {
    const key = element.dataset.i18nHtml
    element.innerHTML = copy[key] ?? messages.en[key] ?? ''
  }
  for (const element of document.querySelectorAll('[data-i18n-aria]')) {
    const key = element.dataset.i18nAria
    element.setAttribute('aria-label', copy[key] ?? messages.en[key] ?? '')
  }
  for (const button of document.querySelectorAll('[data-language]')) {
    button.setAttribute('aria-pressed', String(button.dataset.language === language))
  }
  for (const choice of document.querySelectorAll('[data-edition]')) {
    const url = new URL(location.href)
    url.searchParams.set('edition', choice.dataset.edition)
    url.searchParams.set('lang', language)
    url.hash = 'screen'
    choice.href = url.href
    if (choice.dataset.edition === edition) choice.setAttribute('aria-current', 'page')
    else choice.removeAttribute('aria-current')
  }
  syncHomeLinks()
  labelPreview()
  renderChapters()
  renderSources()
}

for (const button of document.querySelectorAll('[data-language]')) {
  button.onclick = () => {
    language = resolveLanguage('?lang=' + button.dataset.language)
    const url = new URL(location.href)
    url.searchParams.set('lang', language)
    history.replaceState(null, '', url)
    try { localStorage.setItem('codex-film-language', language) } catch {}
    applyLanguage()
  }
}
if (edition === 'long') {
  const video = base + 'media/does-ai-help-you-learn-long.mp4'
  main.poster = base + 'media/poster.jpg'
  main.querySelector('source').src = video
  main.querySelector('track').src = base + 'media/captions.vtt'
  main.load()
  $('download-film').href = video
  $('film-duration').textContent = '12:00'
}

main.controls = false
main.muted = true
document.querySelector('.preview-controls').hidden = false
$('play-film').addEventListener('click', () => playFilm(0, true))
$('toggle-preview').addEventListener('click', () => {
  allowPreview = main.paused
  previewEnded = false
  if (allowPreview && !inView) main.scrollIntoView({block: 'nearest', behavior: 'instant'})
  syncPreview()
})
function prepareExcerpt() {
  if (fullFilm || reduced.matches || main.readyState < HTMLMediaElement.HAVE_METADATA) return
  // Park on the first frame while the pen is drawing, so the screening does not
  // flash the release poster just before the excerpt starts.
  main.currentTime = excerptStart
  syncPreview()
}
main.addEventListener('loadedmetadata', prepareExcerpt)
prepareExcerpt()
main.addEventListener('play', labelPreview)
main.addEventListener('pause', labelPreview)
main.addEventListener('timeupdate', () => {
  if (fullFilm) markChapter()
  else if (!previewEnded && main.currentTime >= excerptEnd) {
    previewEnded = true
    main.pause()
    labelPreview()
  }
})
new IntersectionObserver(([entry]) => {
  inView = entry.intersectionRatio >= .35
  syncPreview()
}, {threshold: [0, .35]}).observe(main)
document.addEventListener('visibilitychange', syncPreview)
reduced.addEventListener('change', () => {
  allowPreview = !reduced.matches
  syncPreview()
})

applyLanguage()
mountMarkerJourney()
await Promise.allSettled([
  Promise.all([read(base + 'media/timeline.json'), read(base + 'content/comparison.json')]).then(([loaded, definitions]) => {
    beats = comparisonBeats(loaded, definitions)
    $('film-duration').textContent = time(loaded.duration)
    renderChapters()
  }),
  read(base + 'content/sources.json').then(loaded => {
    claims = loaded.claims
    renderSources()
  }),
])
