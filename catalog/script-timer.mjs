// Browser-only voiceover script runtime and shot-pacing calculator.
const LATIN_WORD = /[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g;
const CJK_CHAR = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu;
const DEVANAGARI_WORD = /[\p{Script=Devanagari}]+/gu;

export const RATES = {
  en: { unit: 'words', calm: 130, standard: 150, crisp: 170 },
  zh: { unit: 'chars', calm: 210, standard: 250, crisp: 290 },
  'zh-Hant': { unit: 'chars', calm: 210, standard: 250, crisp: 290 },
  ja: { unit: 'chars', calm: 270, standard: 320, crisp: 370 },
  hi: { unit: 'words', calm: 125, standard: 145, crisp: 165 },
};

export function formatDuration(totalSeconds) {
  const sec = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

export function analyzeScript(text, lang = 'en', pace = 'standard') {
  const clean = (text || '').trim();
  const profile = RATES[lang] || RATES.en;
  const speed = profile[pace] || profile.standard;
  if (!clean) {
    return {
      units: 0,
      unitType: profile.unit,
      speed,
      spokenSeconds: 0,
      totalSeconds: 0,
      shots: 0,
      recommendedFormats: [30, 60, 90, 180].map(sec => ({
        targetSeconds: sec,
        targetUnits: Math.round((sec / 60) * speed / 1.1),
        delta: -Math.round((sec / 60) * speed / 1.1),
      })),
    };
  }

  const cjkCount = (clean.match(CJK_CHAR) || []).length;
  const latinCount = (clean.match(LATIN_WORD) || []).length;
  const devanagariCount = (clean.match(DEVANAGARI_WORD) || []).length;

  let units;
  if (profile.unit === 'chars') {
    // Count CJK/Kana characters directly and weight inline English technical terms (~1.8 spoken syllables/units).
    units = cjkCount + Math.round(latinCount * 1.8) + devanagariCount;
  } else if (lang === 'hi') {
    units = devanagariCount + latinCount + Math.round(cjkCount * 0.5);
  } else {
    units = latinCount + devanagariCount + Math.round(cjkCount * 0.6);
  }

  const spokenSeconds = (units / speed) * 60;
  // Add 10% visual breathing room for diagram draws, camera moves, and sentence pauses.
  const totalSeconds = spokenSeconds * 1.1;
  const shots = Math.max(1, Math.round(totalSeconds / 6));

  const recommendedFormats = [30, 60, 90, 180].map(sec => {
    const targetUnits = Math.round(((sec / 1.1) / 60) * speed);
    return { targetSeconds: sec, targetUnits, delta: units - targetUnits };
  });

  return {
    units,
    unitType: profile.unit,
    speed,
    spokenSeconds: Math.round(spokenSeconds),
    totalSeconds: Math.round(totalSeconds),
    shots,
    recommendedFormats,
  };
}

function mountTimer(root) {
  const get = id => root.querySelector('#st-' + id);
  const input = get('source');
  const langSelect = get('lang');
  const spokenOut = get('spoken');
  const totalOut = get('total');
  const unitsOut = get('units');
  const shotsOut = get('shots');
  const targetsOut = get('targets');
  const example = input.defaultValue;
  const labels = JSON.parse(root.dataset.labels);

  function render() {
    const pace = root.querySelector('input[name="pace"]:checked')?.value || 'standard';
    const lang = langSelect.value || 'en';
    const res = analyzeScript(input.value, lang, pace);
    spokenOut.textContent = formatDuration(res.spokenSeconds);
    totalOut.textContent = formatDuration(res.totalSeconds);
    unitsOut.textContent = `${res.units} ${labels[res.unitType]} · ${res.speed} ${labels[res.unitType + '_per_min']}`;
    shotsOut.textContent = `${res.shots} ${labels.shots}`;
    targetsOut.textContent = res.recommendedFormats.map(f => {
      const sign = f.delta > 0 ? `+${f.delta}` : String(f.delta);
      return `${f.targetSeconds}s ≈ ${f.targetUnits} (${sign})`;
    }).join('  ·  ');
  }

  input.addEventListener('input', render);
  langSelect.addEventListener('change', render);
  for (const radio of root.querySelectorAll('input[name="pace"]')) {
    radio.addEventListener('change', render);
  }
  get('example').addEventListener('click', () => {
    input.value = example;
    render();
  });
  get('clear').addEventListener('click', () => {
    input.value = '';
    render();
    input.focus();
  });

  render();
  root.removeAttribute('inert');
}

if (typeof document !== 'undefined') {
  const root = document.querySelector('#script-timer');
  if (root) mountTimer(root);
}
