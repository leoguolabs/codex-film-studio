// Draw raised, opaque surfaces into the stone albedo and a matching height mask.
// Coordinates in a top contour are [X,Z]. A front contour contains [X,H].
// Additional contours cut holes using the even-odd rule.
export function drawReceivers(surface, mask, project, paint, overhead) {
  function face(contours, color, height, horizontal, position) {
    const path = new Path2D();
    for (const contour of contours) {
      contour.forEach(([x, v], index) => {
        const [u, y] = project(x, horizontal ? height : v, horizontal ? v : position);
        if (index) path.lineTo(u, y);
        else path.moveTo(u, y);
      });
      path.closePath();
    }
    surface.fillStyle = color;
    surface.fill(path, 'evenodd');
    const value = Math.max(0, Math.min(65535, Math.round(height * 8) + 32768));
    mask.fillStyle = `rgb(${horizontal ? 64 : 192},${value >> 8},${value & 255})`;
    mask.fill(path, 'evenodd');
  }
  paint({
    top(height, contours, color) { face(contours, color, height, true, 0); },
    front(depth, contours, color) { if (!overhead) face(contours, color, 0, false, depth); },
  });
}
