import assert from 'node:assert/strict';
import test from 'node:test';
import { analyzeScript, formatDuration } from '../catalog/script-timer.mjs';

test('English standard 150 WPM script computes spoken, 10% buffered total, and scene beats', () => {
  const words = Array.from({ length: 150 }, (_, i) => `word${i}`).join(' ');
  const res = analyzeScript(words, 'en', 'standard');
  assert.equal(res.units, 150);
  assert.equal(res.spokenSeconds, 60);
  assert.equal(res.totalSeconds, 66);
  assert.equal(res.shots, 11);
  assert.equal(formatDuration(res.totalSeconds), '1:06');
});

test('Chinese and Japanese character counts scale by CPM accurately', () => {
  const zh = '测试中文旁白脚本节奏'.repeat(25); // 250 chars
  const zhRes = analyzeScript(zh, 'zh', 'standard');
  assert.equal(zhRes.units, 250);
  assert.equal(zhRes.spokenSeconds, 60);
  assert.equal(zhRes.totalSeconds, 66);

  const ja = '日本語のナレーション原稿を確認します。'.repeat(20); // 320 Kana/Han chars (punctuation excluded)
  const jaRes = analyzeScript(ja, 'ja', 'standard');
  assert.ok(jaRes.units >= 300 && jaRes.units <= 360);
  assert.ok(jaRes.spokenSeconds >= 55 && jaRes.spokenSeconds <= 68);
});

test('empty input returns zeroed metrics without NaN', () => {
  const res = analyzeScript('   ', 'en', 'calm');
  assert.equal(res.units, 0);
  assert.equal(res.spokenSeconds, 0);
  assert.equal(res.totalSeconds, 0);
  assert.equal(res.shots, 0);
  assert.equal(formatDuration(res.totalSeconds), '0:00');
});
