import {
  atomVertex,
  atomFragment,
  chainVertex,
  chainFragment,
} from "./pigments.mjs";

// Geometry is pinned to the original exhibition so later edits cannot change its layout.
const geometryRoot = "https://raw.githubusercontent.com/leoguolabs/codex-film-studio/75563cb17bdfbf72d00acf02e5d90f66e5c919ec/styles/molecular-stage/showcase/";

async function readBuffer(name) {
  const result = await fetch(new URL(name, geometryRoot));
  if (!result.ok) throw Error(name + " " + result.status);
  return result.arrayBuffer();
}

function unpack(buffer) {
  const stride = 22;
  if (buffer.byteLength % stride) throw Error("Incomplete coordinate file");
  const source = new DataView(buffer),
    count = buffer.byteLength / stride;
  const points = new Float32Array(count * 16);
  for (let i = 0; i < count; i++) {
    const pos = i * stride,
      out = i * 16;
    for (let j = 0; j < 6; j++)
      points[out + j] = source.getInt16(pos + j * 2, true) / 100;
    for (let j = 0; j < 3; j++) {
      points[out + 8 + j] = source.getInt8(pos + 12 + j) / 127;
      points[out + 12 + j] = source.getInt8(pos + 15 + j) / 127;
    }
    points[out + 6] = source.getUint8(pos + 20);
    points[out + 7] = source.getUint8(pos + 21) / 100;
    points[out + 11] = source.getUint8(pos + 18) / 255;
    points[out + 15] = source.getUint8(pos + 19) / 255;
  }
  return points;
}

function ramp(x, start, end) {
  const t = Math.min(1, Math.max(0, (x - start) / (end - start)));
  return t * t * (3 - 2 * t);
}
export async function createMicroscope(canvas) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    depth: true,
    powerPreference: "low-power",
  });
  if (!gl) throw Error("WebGL 2 unavailable");
  const [structure, chain] = await Promise.all([
    readBuffer("assembly.bin"),
    readBuffer("client.bin"),
  ]);
  const atoms = unpack(structure);
  const [n, indices] = new Uint32Array(chain, 0, 2);
  function program(vertex, fragment) {
    const prog = gl.createProgram();
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(prog, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(prog));
    const uniforms = {};
    for (let i = 0; i < gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(prog, i);
      uniforms[name] = gl.getUniformLocation(prog, name);
    }
    return { prog, uniforms };
  }
  function mesh(program, vertices, fields, index) {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    const stride = fields.reduce((sum, [, size]) => sum + size * 4, 0);
    let offset = 0;
    for (const [name, size] of fields) {
      const at = gl.getAttribLocation(program.prog, name);
      if (at >= 0) {
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at, size, gl.FLOAT, false, stride, offset);
      }
      offset += size * 4;
    }
    if (index) {
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    }
    return vao;
  }
  const shell = program(atomVertex, atomFragment),
    client = program(chainVertex, chainFragment);
  const shellVAO = mesh(shell, atoms, [
    ["pt", 3],
    ["op", 3],
    ["part", 1],
    ["rad", 1],
    ["macroN", 3],
    ["ambient", 1],
    ["openN", 3],
    ["openA", 1],
  ]);
  const chainVAO = mesh(
    client,
    new Float32Array(chain, 8, n * 14),
    [
      ["pt", 3],
      ["normal", 3],
      ["openpt", 3],
      ["openn", 3],
      ["ambient", 1],
      ["part", 1],
    ],
    new Uint16Array(chain, 8 + n * 56, indices),
  );
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);
  return function draw(t) {
    const size = Math.max(
      1,
      Math.round(
        Math.min(1450, canvas.clientWidth * Math.min(devicePixelRatio, 2)),
      ),
    );
    if (canvas.width !== size || canvas.height !== size) {
      canvas.width = size;
      canvas.height = size;
      gl.viewport(0, 0, size, size);
    }
    const close = ramp(t, 0.23, 0.53),
      section = ramp(t, 0.51, 0.71),
      leave = ramp(t, 0.78, 0.98);
    const yaw = ((-34 + 103 * t) * Math.PI) / 180,
      elev = ((48 - 38 * ramp(t, 0, 0.42) + 12 * leave) * Math.PI) / 180;
    const span = 207 + 53 * ramp(t, 0.12, 0.4) - 17 * section + 14 * leave;
    const c = Math.cos(yaw),
      s = Math.sin(yaw),
      a = Math.cos(elev),
      b = Math.sin(elev);
    const camera = [c, -s * b, a * s, 0, a, b, -s, -c * b, a * c];
    const k = 2 / span,
      z = -1 / 300;
    const vp = [
      k * c,
      -k * s * b,
      z * a * s,
      0,
      0,
      k * a,
      z * b,
      0,
      -k * s,
      -k * c * b,
      z * a * c,
      0,
      0,
      0,
      0,
      1,
    ];
    const closed = close * (1 - leave),
      cut = section * (1 - ramp(t, 0.78, 0.91)),
      lift = 145 * (1 - close + leave),
      cap = t > 0.205 && t < 0.999 ? 1 : 0;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const [pass, vao] of [
      [shell, shellVAO],
      [client, chainVAO],
    ]) {
      gl.useProgram(pass.prog);
      gl.bindVertexArray(vao);
      const u = pass.uniforms;
      gl.uniformMatrix4fv(u.vp, false, vp);
      gl.uniformMatrix3fv(u.camera, false, camera);
      gl.uniform1f(u.closed, closed);
      gl.uniform1f(u.cut, cut);
      gl.uniform1f(u.lift, lift);
      gl.uniform1f(u.capvis, cap);
      if (pass === shell) {
        gl.uniform1f(u.pixels, size / span);
        gl.drawArrays(gl.POINTS, 0, atoms.length / 16);
      } else {
        gl.uniform1f(u.fold, ramp(t, 0.63, 0.84));
        gl.uniform1f(u.subscale, 0.85);
        gl.uniform3f(
          u.sub,
          -11 * (1 - close) + 61 * leave,
          59 - 19 * close + 63 * leave,
          5,
        );
        gl.uniform1i(u.shot, 4);
        gl.drawElements(gl.TRIANGLES, indices, gl.UNSIGNED_SHORT, 0);
      }
    }
  };
}
