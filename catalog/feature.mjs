// One feature per exhibit. The authored page owns the poster, track and video,
// so the film still plays when JavaScript, a manifest or an enhancement fails.
const labels = {
  en: {credits: 'Credits', save: 'Download MP4', cue: 'Play sound highlight', room: 'Listen to individual tracks', retry: 'Try again'},
  zh: {credits: '制作与来源', save: '下载影片', cue: '试听这一刻', room: '分轨试听', retry: '重新加载'},
  'zh-Hant': {credits: '製作與來源', save: '下載影片', cue: '試聽這一刻', room: '分軌試聽', retry: '重新載入'},
  ja: {credits: 'クレジット', save: '本編をダウンロード', cue: '音の聴きどころ', room: 'トラック別に聴く', retry: '再読み込み'},
  hi: {credits: 'श्रेय', save: 'फ़िल्म डाउनलोड करें', cue: 'ख़ास पल सुनें', room: 'अलग ट्रैक सुनें', retry: 'फिर लोड करें'},
};

function language() {
  const tag = document.documentElement.lang;
  if (tag.startsWith('zh-Hant')) return 'zh-Hant';
  const code = tag.split('-')[0];
  return Object.hasOwn(labels, code) ? code : 'en';
}

function clock(seconds) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

class StudioScreening extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    const video = this.querySelector('video');
    const heading = this.querySelector('h2');
    const title = heading.textContent;
    const shadow = this.attachShadow({mode: 'open'});
    const css = new URL('feature.css', import.meta.url);
    css.search = new URL(import.meta.url).search;
    const sheet = document.createElement('link');
    sheet.rel = 'stylesheet';
    sheet.href = css.href;
    shadow.innerHTML = `
      <section>
        <div class="print"><slot name="picture"></slot></div>
        <div class="caption">
          <div class="identity"><slot name="title"></slot><time></time></div>
          <div class="actions">
            <button class="retry" hidden></button>
            <button class="listen" hidden><i aria-hidden="true"></i><span></span><time></time></button>
            <a class="room" hidden></a>
            <a class="credits" hidden></a>
            <a class="save"><span></span><b aria-hidden="true">↓</b></a>
          </div>
        </div>
      </section>`;
    shadow.prepend(sheet);
    const get = selector => shadow.querySelector(selector);
    const room = get('.room');
    const listen = get('.listen');
    const retry = get('.retry');
    const download = get('.save');
    const seconds = Number(this.dataset.seconds);
    const cue = Number(this.dataset.moment);
    const audioRoom = this.dataset.room && new URL(this.dataset.room, location.href);
    // Keep the browser's own caption menu and leave the frame clear of its text.
    function fitCaptions() {
      const showing = Array.from(video.textTracks).some(track =>
        (track.kind === 'captions' || track.kind === 'subtitles') && track.mode === 'showing');
      video.toggleAttribute('data-captions', showing);
    }
    video.textTracks.addEventListener('change', fitCaptions);
    video.textTracks.addEventListener('addtrack', fitCaptions);
    fitCaptions();
    download.href = video.src;
    download.download = new URL(video.src).pathname.split('/').pop();
    get('.identity time').dateTime = 'PT' + Math.round(seconds) + 'S';
    get('.identity time').textContent = clock(Math.round(seconds));
    if (audioRoom) {
      room.hidden = false;
      function linkCurrentTime() {
        const at = video.currentTime;
        if (at > 0 && at < video.duration && !video.ended) {
          audioRoom.searchParams.set('t', String(Math.floor(at * 1000) / 1000));
        } else {
          audioRoom.searchParams.delete('t');
        }
        room.href = audioRoom.href;
      }
      room.addEventListener('click', linkCurrentTime);
      room.addEventListener('auxclick', linkCurrentTime);
      room.addEventListener('contextmenu', linkCurrentTime);
      if (Number.isFinite(cue) && cue >= 0 && cue < seconds) {
        listen.hidden = false;
        get('.listen time').textContent = clock(Number(this.dataset.highlight ?? cue));
        listen.addEventListener('click', () => {
          video.currentTime = cue;
          video.play().catch(() => { retry.hidden = !video.error; });
        });
      }
    }
    function translate() {
      const code = language();
      const t = labels[code];
      const name = this.getAttribute('data-title-' + code.split('-')[0]) || title;
      heading.textContent = name;
      video.setAttribute('aria-label', name);
      get('section').setAttribute('aria-label', name);
      get('.save span').textContent = t.save;
      if (this.dataset.credits) {
        const credits = get('.credits');
        const url = new URL(this.dataset.credits, location.href);
        if (url.pathname.endsWith('.html')) url.searchParams.set('lang', code);
        credits.href = url;
        credits.textContent = t.credits;
        credits.hidden = false;
      }
      get('.listen span').textContent = t.cue;
      retry.textContent = t.retry;
      if (audioRoom) {
        audioRoom.searchParams.set('lang', code);
        room.href = audioRoom.href;
        room.textContent = t.room;
      }
    }
    const localize = translate.bind(this);
    localize();
    this.languageObserver = new MutationObserver(localize);
    this.languageObserver.observe(document.documentElement, {attributes: true, attributeFilter: ['lang']});
    retry.hidden = !video.error;
    video.addEventListener('error', () => { retry.hidden = false; });
    video.addEventListener('loadedmetadata', () => { retry.hidden = true; });
    retry.addEventListener('click', () => {
      retry.hidden = true;
      video.load();
      video.play().catch(() => { retry.hidden = !video.error; });
    });
  }

  disconnectedCallback() {
    this.languageObserver?.disconnect();
  }
}

customElements.define('studio-screening', StudioScreening);

// Keep existing bookmarks on the same film when a playlist has been retired.
function followScreeningBookmark() {
  if (!['#film', '#films', '#reel'].includes(location.hash)) return;
  if (document.getElementById(location.hash.slice(1)) || !document.getElementById('screening')) return;
  const url = new URL(location.href);
  url.hash = 'screening';
  location.replace(url);
}
followScreeningBookmark();
window.addEventListener('hashchange', followScreeningBookmark);
