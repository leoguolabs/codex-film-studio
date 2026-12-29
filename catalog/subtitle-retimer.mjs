// One offset for an entire UTF-8 track. Keep cue text out of the DOM's HTML parser.
const timingLine = /^([ \t]*)(\S+)([ \t]+-->[ \t]+)(\S+)([^\n]*)$/;
const vttStamp = /^(?:(\d{2,}):)?([0-5]\d):([0-5]\d)\.(\d{3})$/;
const srtStamp = /^(\d{2,}):([0-5]\d):([0-5]\d),(\d{3})$/;
const inlineTimestamp = /<(?:\d+:)?\d{2}:\d{2}\.\d{3}>/;

export class TrackError extends Error {
  constructor(code, line = 1) {
    super(code);
    this.line = line;
  }
}

function milliseconds(text, format, line) {
  const parts = text.match(format === 'vtt' ? vttStamp : srtStamp);
  if (!parts) throw new TrackError('invalid', line);
  const value = Number(parts[1] || 0) * 3600000 + Number(parts[2]) * 60000
    + Number(parts[3]) * 1000 + Number(parts[4]);
  if (!Number.isSafeInteger(value)) throw new TrackError('invalid', line);
  return value;
}

export function clock(value, format) {
  const hours = String(Math.floor(value / 3600000)).padStart(2, '0');
  const minutes = String(Math.floor(value / 60000) % 60).padStart(2, '0');
  const seconds = String(Math.floor(value / 1000) % 60).padStart(2, '0');
  const fraction = String(value % 1000).padStart(3, '0');
  const separator = format === 'srt' ? ',' : '.';
  return hours + ':' + minutes + ':' + seconds + separator + fraction;
}

export function readOffset(text, direction) {
  const parts = text.trim().match(/^(\d*)(?:[.,](\d{1,3}))?$/);
  if (!parts || !(parts[1] || parts[2])) throw new TrackError('offset');
  const value = Number(parts[1] || 0) * 1000 + Number((parts[2] || '').padEnd(3, '0'));
  if (!Number.isSafeInteger(value)) throw new TrackError('offset');
  return direction === 'earlier' ? -value : value;
}

export function parseTrack(source) {
  if (!source.trim()) throw new TrackError('empty');
  if (source.includes('\0')) throw new TrackError('encoding');
  const bom = source.startsWith('\uFEFF') ? '\uFEFF' : '';
  const newline = source.match(/\r\n?|\n/)?.[0] || '\n';
  const lines = source.slice(bom.length).split(/\r\n?|\n/);
  const format = /^WEBVTT(?:[ \t]|$)/.test(lines[0]) ? 'vtt' : 'srt';
  const blocks = [];
  let count = 0;
  let cursor = 0;
  while (cursor < lines.length) {
    if (!lines[cursor].trim()) {
      cursor++;
      continue;
    }
    const start = cursor;
    while (cursor < lines.length && lines[cursor].trim()) cursor++;
    const block = lines.slice(start, cursor);
    const line = start + 1;
    if (format === 'vtt' && (start === 0 || /^(?:NOTE(?:[ \t]|$)|(?:STYLE|REGION)[ \t]*$)/.test(block[0]))) {
      if (block.some(text => /^X-TIMESTAMP-MAP\s*=/i.test(text.trim()))) {
        throw new TrackError('mapped', line);
      }
      if (block.some(text => text.includes('-->'))) throw new TrackError('invalid', line);
      blocks.push({ metadata: block });
      continue;
    }
    const at = block[0].includes('-->') ? 0 : 1;
    const id = at ? block[0] : null;
    if (id && format === 'srt' && !/^\d+$/.test(id.trim())) throw new TrackError('invalid', line);
    const timing = block[at]?.match(timingLine);
    if (!timing || timing[5].includes('-->')) throw new TrackError('invalid', line + at);
    const from = milliseconds(timing[2], format, line + at);
    const to = milliseconds(timing[4], format, line + at);
    if (to <= from) throw new TrackError('invalid', line + at);
    const payload = block.slice(at + 1);
    if (!payload.length) throw new TrackError('invalid', line + at);
    for (const [index, text] of payload.entries()) {
      const textLine = line + at + index + 1;
      if (timingLine.test(text)) throw new TrackError('invalid', textLine);
      if (format === 'vtt' && inlineTimestamp.test(text)) throw new TrackError('inline', textLine);
    }
    blocks.push({ id, from, to, payload, indent: timing[1], arrow: timing[3], settings: timing[5] });
    count++;
  }
  if (!count) throw new TrackError('empty');
  return { format, newline, bom, blocks, count };
}

export function shiftTrack(track, offset) {
  return scaleTrack(track, offset, 1);
}

export function scaleTrack(track, offset, rate = 1) {
  if (!Number.isSafeInteger(offset)) throw new TrackError('offset');
  if (!Number.isFinite(rate) || rate <= 0 || rate > 10) throw new TrackError('offset');
  const output = [];
  let retained = 0;
  let clipped = 0;
  let removed = 0;
  let first;
  let last;
  const { format, newline, bom, blocks } = track;
  for (const block of blocks) {
    if (block.metadata) {
      output.push(block.metadata.join(newline));
      continue;
    }
    const from = (rate === 1 ? block.from : Math.round(block.from * rate)) + offset;
    const rawTo = (rate === 1 ? block.to : Math.round(block.to * rate)) + offset;
    const to = rawTo <= from ? from + 1 : rawTo;
    if (!Number.isSafeInteger(to)) throw new TrackError('offset');
    if (to <= 0) {
      removed++;
      continue;
    }
    retained++;
    if (from < 0) clipped++;
    const start = Math.max(0, from);
    const row = [];
    if (block.id !== null) {
      row.push(format === 'srt' && removed ? String(retained) : block.id);
    }
    row.push(block.indent + clock(start, format) + block.arrow + clock(to, format) + block.settings);
    output.push(row.concat(block.payload).join(newline));
    last = { from: block.from, to: block.to, start, end: to };
    if (!first) first = last;
  }
  if (!retained) throw new TrackError('gone');
  return { text: bom + output.join(newline + newline) + newline, format, retained,
    clipped, removed, first, last };
}

function mountEditor(editor) {
  const get = name => editor.querySelector('#rt-' + name);
  const messages = JSON.parse(editor.dataset.messages);
  const source = get('source');
  const result = get('result');
  const status = get('status');
  const example = source.defaultValue;
  const seconds = get('seconds');
  const rateSelect = get('rate');
  const download = get('download');
  const point = get('point');
  let filename = '';
  let track;
  let shifted;
  let request = 0;

  function compare() {
    const cue = shifted?.[point.value];
    for (const [field, bar, start, end] of [
      ['before', 'old', cue?.from, cue?.to],
      ['after', 'new', cue?.start, cue?.end],
    ]) {
      const output = get(field);
      const strip = get(bar);
      strip.hidden = !cue;
      if (!cue) {
        output.textContent = '—';
        continue;
      }
      output.textContent = clock(start, shifted.format) + ' → ' + clock(end, shifted.format);
      const left = Math.min(cue.start, cue.from);
      const span = Math.max(cue.end, cue.to) - left;
      strip.style.marginLeft = 100 * (start - left) / span + '%';
      strip.style.width = 100 * (end - start) / span + '%';
    }
  }

  function resetOutput() {
    download.disabled = true;
    point.disabled = true;
    get('format').textContent = '';
    result.value = '';
    shifted = null;
    compare();
  }

  function report(error) {
    resetOutput();
    const code = error instanceof TrackError ? error.message : 'invalid';
    status.dataset.state = code === 'empty' ? 'empty' : 'error';
    status.textContent = messages[code].replace('{line}', error.line || 1);
    seconds.setAttribute('aria-invalid', String(code === 'offset'));
    source.setAttribute('aria-invalid', String(['invalid', 'mapped', 'inline'].includes(code)));
  }

  function update() {
    if (!track) return;
    try {
      const direction = editor.querySelector('input[name="direction"]:checked').value;
      const offset = readOffset(seconds.value, direction);
      const rate = rateSelect ? Number(rateSelect.value || '1') : 1;
      shifted = scaleTrack(track, offset, rate);
      const format = shifted.format.toUpperCase();
      status.dataset.state = 'ok';
      status.textContent = messages.summary.replace('{format}', format)
        .replace('{count}', shifted.retained).replace('{removed}', shifted.removed)
        .replace('{clipped}', shifted.clipped);
      seconds.removeAttribute('aria-invalid');
      point.disabled = shifted.retained === 1;
      download.disabled = false;
      get('format').textContent = format;
      result.value = shifted.text;
      compare();
    } catch (error) {
      report(error);
    }
  }

  function read(text, name = '') {
    filename = name;
    get('name').textContent = name;
    source.removeAttribute('aria-invalid');
    track = null;
    try {
      track = parseTrack(text);
      update();
    } catch (error) {
      report(error);
    }
  }

  source.addEventListener('input', () => {
    request++;
    read(source.value);
  });
  get('file').addEventListener('change', async event => {
    const file = event.target.files[0];
    if (!file) return;
    const token = ++request;
    event.target.value = '';
    track = null;
    resetOutput();
    status.textContent = messages.reading;
    let text;
    try {
      // Retain an existing BOM and original line breaks even though textarea normalizes them.
      const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });
      text = decoder.decode(await file.arrayBuffer());
    } catch {
      if (token === request) report(new TrackError('encoding'));
      return;
    }
    if (token !== request) return;
    source.value = text;
    read(text, file.name);
  });
  get('example').addEventListener('click', () => {
    request++;
    source.value = example;
    seconds.value = seconds.defaultValue;
    if (rateSelect) rateSelect.value = '1';
    editor.querySelector('input[value="earlier"]').checked = true;
    point.value = 'first';
    read(example);
  });
  get('clear').addEventListener('click', () => {
    request++;
    source.value = '';
    read('');
    source.focus();
  });
  source.addEventListener('focus', () => {
    if (source.value === example) source.select();
  });
  seconds.addEventListener('input', update);
  if (rateSelect) rateSelect.addEventListener('change', update);
  for (const choice of editor.querySelectorAll('input[name="direction"]')) {
    choice.addEventListener('change', update);
  }
  point.addEventListener('change', compare);
  get('select').addEventListener('click', () => {
    result.focus();
    result.select();
  });
  download.addEventListener('click', () => {
    if (!shifted) return;
    const type = shifted.format === 'vtt' ? 'text/vtt' : 'application/x-subrip';
    const blob = new Blob([shifted.text], { type: type + ';charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const stem = filename.replace(/\.(srt|vtt)$/i, '') || 'subtitles';
    link.download = stem + '-shifted.' + shifted.format;
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  });
  read(source.value);
  editor.removeAttribute('inert');
}

if (typeof document !== 'undefined') {
  const editor = document.querySelector('#retimer');
  if (editor) mountEditor(editor);
}
