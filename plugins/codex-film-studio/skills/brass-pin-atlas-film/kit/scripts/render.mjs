import { createCanvas } from "@napi-rs/canvas";
import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  existsSync,
  mkdtempSync,
  rmSync,
} from "node:fs";
import { spawnSync } from "node:child_process";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { draw, prepare } from "../scene.mjs";
process.chdir(fileURLToPath(new URL("..", import.meta.url)));
const args = process.argv.slice(2);
const timing = existsSync("content/cues.json")
  ? JSON.parse(readFileSync("content/cues.json"))
  : { frames: 1, cues: [] };
const script = fileURLToPath(import.meta.url);
function run(bin, args) {
  const r = spawnSync(bin, args, { stdio: "inherit" });
  if (r.status !== 0) throw Error(bin + " failed " + r.status);
}
async function raster() {
  const cv = createCanvas(1920, 1080),
    ctx = cv.getContext("2d");
  await prepare(timing);
  return async (i) => {
    ctx.save();
    ctx.scale(2, 2);
    await draw(ctx, i, timing);
    ctx.restore();
    return cv;
  };
}
if (args[0] === "still") {
  const render = await raster();
  mkdirSync("media", { recursive: true });
  writeFileSync(
    args[2] || "media/proof.png",
    (await render(Number(args[1] || 0))).toBuffer("image/png"),
  );
} else if (args[0] === "chunk") {
  const render = await raster();
  for (let i = +args[2]; i < +args[3]; i++) {
    const cv = await render(i);
    writeFileSync(
      join(args[1], String(i).padStart(5, "0") + ".jpg"),
      cv.toBuffer("image/jpeg", 96),
    );
  }
} else {
  if (!timing.cues.length || !existsSync("audio/mix.wav"))
    throw Error("Record and score the production first.");
  mkdirSync("media", { recursive: true });
  const folder = mkdtempSync(join(tmpdir(), "atlas-frames-"));
  const output = resolve(args[0] || "media/film.mp4");
  console.log("Picture cache", folder);
  for (let i = 0; i < timing.frames; i += 144) {
    run(process.execPath, [
      script,
      "chunk",
      folder,
      String(i),
      String(Math.min(timing.frames, i + 144)),
    ]);
    console.log("Painted through", Math.min(timing.frames, i + 144));
  }
  run("python3", [
    "scripts/ffmpeg_serial.py",
    "--",
    "-nostdin",
    "-v",
    "error",
    "-y",
    "-framerate",
    "24",
    "-i",
    join(folder, "%05d.jpg"),
    "-i",
    "audio/mix.wav",
    "-map",
    "0:v",
    "-map",
    "1:a",
    "-c:v",
    "libx264",
    "-threads",
    "4",
    "-preset",
    "fast",
    "-crf",
    "17",
    "-pix_fmt",
    "yuv420p",
    "-color_primaries",
    "bt709",
    "-colorspace",
    "bt709",
    "-color_trc",
    "bt709",
    "-c:a",
    "aac",
    "-b:a",
    "192k",
    "-movflags",
    "+faststart",
    output,
  ]);
  rmSync(folder, { recursive: true, force: true });
}
