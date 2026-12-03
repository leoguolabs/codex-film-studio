// Lightweight compositor for browsers without WebGL. Reuse the same figure masks and scroll time.
export function dusk(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  return (p, [front, mirror, spray]) => {
    const w = canvas.width,
      h = canvas.height,
      y = p.hor;
    const sunX = w / 2 + p.sun[0] * p.fpx,
      sunY = y - p.sun[1] * p.fpx,
      radius = p.sunR * p.fpx;
    const sky = ctx.createLinearGradient(0, 0, 0, y);
    sky.addColorStop(0, '#672546');
    sky.addColorStop(0.42, '#c94a58');
    sky.addColorStop(0.78, '#fb9254');
    sky.addColorStop(1, '#ffc273');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, y + 1);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, w, y);
    ctx.clip();
    for (let i = 0; i < 46; i++) {
      const a = (Math.sin(i * 19.41) + 1) * 0.5,
        b = (Math.sin(i * 7.72 + 0.8) + 1) * 0.5;
      ctx.fillStyle = i % 3 ? 'rgba(121,40,63,.095)' : 'rgba(255,194,144,.12)';
      ctx.beginPath();
      ctx.ellipse(
        w * (a + 0.025 * Math.sin(p.T * 0.3 + i)),
        y * b,
        w * (0.045 + 0.24 * b),
        h * (0.0012 + 0.004 * a),
        -0.018,
        0,
        2 * Math.PI,
      );
      ctx.fill();
    }
    ctx.fillStyle = '#fff3d0';
    ctx.beginPath();
    ctx.arc(sunX, sunY, radius, 0, 2 * Math.PI);
    ctx.fill();
    ctx.restore();
    const water = ctx.createLinearGradient(0, y, 0, h);
    water.addColorStop(0, '#f6a85c');
    water.addColorStop(0.42, '#d77b66');
    water.addColorStop(1, '#75384d');
    ctx.fillStyle = water;
    ctx.fillRect(0, y, w, h - y);
    for (let i = 0; i < 115; i++) {
      const depth = (i + 0.3) / 115,
        yy = y + (h - y) * depth;
      const phase = Math.sin(i * 2.31 + p.T * 1.6);
      const span =
        radius * (0.24 + 0.75 * depth) * (0.5 + 0.45 * Math.sin(i * 6.5 + 0.1));
      ctx.fillStyle = 'rgba(255,226,160,' + (0.62 - 0.29 * depth) + ')';
      ctx.fillRect(
        sunX + phase * radius * depth * 0.67 - span,
        yy,
        span * 2,
        Math.max(1, depth * h * 0.0035),
      );
    }
    ctx.save();
    ctx.globalAlpha = 0.66;
    for (let yy = Math.floor(y); yy < h; yy += 4) {
      const dx = 2.8 * Math.sin(yy * 0.24 + p.T * 2) * (yy / h);
      ctx.drawImage(mirror, 0, yy, w, 4, dx, yy, w, 4);
    }
    ctx.restore();
    ctx.drawImage(front, 0, 0);
    ctx.globalAlpha = 0.8;
    ctx.drawImage(spray, 0, 0);
    ctx.globalAlpha = 1;
  };
}
