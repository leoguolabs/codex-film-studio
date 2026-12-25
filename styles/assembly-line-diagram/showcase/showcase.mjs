import { setStageLanguage } from './movement.mjs';
const LANGS = ['en', 'zh', 'ja', 'hi'];
const LANG_ATTR = { en: 'en', zh: 'zh-CN', ja: 'ja', hi: 'hi' };
const params = new URL(location.href).searchParams;
function readStoredLang() {
  try {
    const v = localStorage.getItem('codex-film-lang');
    return LANGS.includes(v) ? v : '';
  } catch {
    return '';
  }
}
let lang = LANGS.includes(params.get('lang')) ? params.get('lang') : readStoredLang() || 'zh';
const ui = {
  pageTitle: {
    en: 'One Turn, a Tune · Factory Cutaway Theatre',
    zh: '一转，成曲。 · 剖面工厂剧场',
    ja: 'ひと巻きで、旋律へ。 · 断面工場シアター',
    hi: 'एक घुमाव, एक धुन · फ़ैक्टरी कटअवे थिएटर',
  },
};
const pick = (obj) => obj[lang] ?? obj.en;
const labels = [...document.querySelectorAll('[data-en]')].map((n) => [n, n.textContent]);
function query(key, value) {
  const u = new URL(location.href);
  u.searchParams.set(key, value);
  history.replaceState(null, '', u);
}
function language() {
  document.documentElement.lang = LANG_ATTR[lang] || 'en';
  document.title = pick(ui.pageTitle) + ' | Codex Film Studio';
  labels.forEach(([n, zh]) => (n.textContent = lang === 'zh' ? zh : n.dataset[lang] || n.dataset.en));
  document
    .querySelectorAll('[data-lang]')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  document.querySelectorAll('.library').forEach((a) => (a.href = '../../../?lang=' + lang + '#library'));
  try {
    localStorage.setItem('codex-film-lang', lang);
  } catch {}
  setStageLanguage(lang);
}
document.querySelectorAll('[data-lang]').forEach(
  (b) =>
    (b.onclick = () => {
      lang = b.dataset.lang;
      query('lang', lang);
      language();
    })
);
language();
