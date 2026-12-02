/** Pure entrance state; the production supplies frame timing and draws the text. */
export function progress(frame, start, duration) {
  if (![frame, start, duration].every(Number.isInteger) || duration <= 0) {
    throw new RangeError('Use integer frames and a positive entrance duration');
  }
  return Math.max(0, Math.min(1, (frame - start) / duration));
}

export function captionPose(frame, { start, duration, scaleFrom = 1.3, travelY = 0 }) {
  if (!Number.isFinite(scaleFrom) || scaleFrom <= 0 || !Number.isFinite(travelY)) {
    throw new RangeError('Caption scale and travel must be finite; scale must be positive');
  }
  const p = progress(frame, start, duration);
  const remaining = (1 - p) ** 3;
  return {
    visible: frame >= start,
    scale: 1 + (scaleFrom - 1) * remaining,
    offsetY: travelY * remaining,
    highlight: p,
  };
}

/** Draw a headline once in layout space. The colour wipe reveals the same glyphs in dark ink. */
export function drawHeadline(context, layer, profile, pose) {
  const size = layer.size || 100;
  context.textAlign = 'left';
  context.textBaseline = 'alphabetic';
  context.font = `${size}px "${profile.font}"`;
  const text = layer.text;
  const width = context.measureText(text).width;
  if (layer.maxWidth && width > layer.maxWidth) throw Error('Headline needs a shorter phrase');
  context.fillStyle = layer.fill || profile.ink;
  context.fillText(text, 0, 0);
  if (layer.highlight === false || pose.highlight <= 0) return;
  const phrase = layer.emphasis ?? text;
  const start = text.indexOf(phrase);
  if (!phrase || start < 0) throw Error('Headline emphasis must occur in the displayed text');
  const left = context.measureText(text.slice(0, start)).width;
  const right = context.measureText(text.slice(0, start + phrase.length)).width;
  const pad = Math.min(12, size * .12);
  const band = [left - pad, -size, (right - left + 2 * pad) * pose.highlight, size * 1.2];
  context.fillStyle = layer.highlight || profile.accent;
  context.fillRect(...band);
  context.save();
  context.beginPath();
  context.rect(...band);
  context.clip();
  context.fillStyle = layer.highlightInk || '#151515';
  context.fillText(text, 0, 0);
  context.restore();
}
