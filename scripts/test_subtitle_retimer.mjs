import assert from 'node:assert/strict';
import test from 'node:test';
import { parseTrack, readOffset, scaleTrack, shiftTrack, TrackError } from '../catalog/subtitle-retimer.mjs';

const sample = '1\n00:00:00,467 --> 00:00:03,533\nFirst\nline\n\n2\n00:00:03,733 --> 00:00:06,000\nNext\n';

test('subtracting a 400 ms trim keeps a multiline cue and the original 200 ms gap', () => {
  const track = parseTrack(sample);
  const result = shiftTrack(track, readOffset('0.400', 'earlier'));
  assert.equal(result.text, '1\n00:00:00,067 --> 00:00:03,133\nFirst\nline\n\n2\n00:00:03,333 --> 00:00:05,600\nNext\n');
  assert.equal(result.last.start - result.first.end, 200);
  assert.equal(shiftTrack(track, 0).text, sample);
  assert.equal(shiftTrack(parseTrack(result.text), 400).text, sample);
});

test('drop a fully trimmed cue, clip a crossing one, keep the BOM and CRLF', () => {
  const track = parseTrack('\uFEFF' + sample.replaceAll('\n', '\r\n'));
  const edge = shiftTrack(track, -3533);
  assert.equal(edge.removed, 1);
  assert.equal(edge.clipped, 0);
  const result = shiftTrack(track, -4000);
  assert.equal(result.removed, 1);
  assert.equal(result.clipped, 1);
  assert.equal(result.text, '\uFEFF1\r\n00:00:00,000 --> 00:00:02,000\r\nNext\r\n');
  assert.throws(() => shiftTrack(track, -6000), /gone/);
});

test('WebVTT notes, style, region, IDs and alignment survive an hour rollover', () => {
  const header = 'WEBVTT test\nKind: captions\n\nSTYLE\n::cue { color: lime }\n\nREGION\nid:r\n\nNOTE Example\nMore notes\n\n';
  const cue = 'intro\n59:59.950 --> 01:00:04.000 region:r align:start\n<i>字幕</i>\n';
  const track = parseTrack(header + cue);
  const output = shiftTrack(track, readOffset('0,1', 'later'));
  assert.equal(output.text, header + 'intro\n01:00:00.050 --> 01:00:04.100 region:r align:start\n<i>字幕</i>\n');
  assert.equal(parseTrack(output.text).count, 1);
  assert.equal(readOffset('.001', 'earlier'), -1);
});

test('never export a partly understood or corrupted track', () => {
  for (const text of ['-1', '2.3456', '', '1e2', '.', '1 2']) {
    assert.throws(() => readOffset(text, 'later'), /offset/);
  }
  for (const text of [
    'WEBVTT\n\nNOTE No captions\n', '00:99:00,000 --> 01:00:00,000\nX',
    '00:01:00,000 --> 00:01:00,000\nX', 'invalid\n' + sample,
    'WEBVTT\nX-TIMESTAMP-MAP=LOCAL:00:00:00.000,MPEGTS:0\n\n00:00.000 --> 00:01.000\nX',
    'WEBVTT\n\n00:00.000 --> 00:01.000\n<00:00.200>X',
    sample.replace('\n\n2\n', '\n2\n'), sample + '\n3\n00:00:07,000 --> 00:00:08,000\n',
  ]) {
    assert.throws(() => parseTrack(text), TrackError);
  }
});

test('scaleTrack handles FPS drift conversion cleanly alongside optional offset', () => {
  const track = parseTrack('1\n00:01:00,000 --> 00:01:02,000\nMinute mark\n');
  const pal = scaleTrack(track, 0, 25 / 23.976);
  assert.equal(pal.first.start, Math.round(60000 * (25 / 23.976)));
  assert.equal(pal.first.end, Math.round(62000 * (25 / 23.976)));
  const combined = scaleTrack(track, -1000, 1.001);
  assert.equal(combined.first.start, 59060);
  assert.equal(combined.first.end, 61062);
  assert.throws(() => scaleTrack(track, 0, 0), /offset/);
  assert.throws(() => scaleTrack(track, 0, -1), /offset/);
});
