import { ticket, grain, boardTexture } from "./lib/paper.mjs";
let texture;
export async function prepare() {
  texture = grain();
}
export function draw(c) {
  c.fillStyle = "#c4cfb0";
  c.fillRect(0, 0, 960, 540);
  ticket(c, 30, 24, "", "");
  boardTexture(c, texture);
}
