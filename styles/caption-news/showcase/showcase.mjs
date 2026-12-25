import { captionPose } from '../starter/lib/caption.mjs';
const $ = (selector) => document.querySelector(selector);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let animation = 0;
function paint(frame) {
  for (const [index, id] of ['line-one', 'line-two'].entries()) {
    const pose = captionPose(frame, { start: index * 7, duration: 18, scaleFrom: 1.22, travelY: 22 });
    const node = document.getElementById(id);
    node.style.opacity = pose.visible ? '1' : '0';
    node.style.transform = `translateY(${pose.offsetY}px) scale(${pose.scale})`;
    if (index === 1) node.style.clipPath = `inset(0 ${(1 - pose.highlight) * 100}% 0 0)`;
  }
}
function replay() {
  cancelAnimationFrame(animation);
  if (reducedMotion.matches) {
    paint(90);
    return;
  }
  const start = performance.now();
  const tick = (now) => {
    const frame = Math.min(90, Math.floor(((now - start) * 30) / 1000));
    paint(frame);
    if (frame < 90) animation = requestAnimationFrame(tick);
  };
  animation = requestAnimationFrame(tick);
}
$('#replay').addEventListener('click', replay);
reducedMotion.addEventListener('change', replay);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    cancelAnimationFrame(animation);
    paint(90);
  }
});

replay();
