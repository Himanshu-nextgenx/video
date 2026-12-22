import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import * as three from "three";

buildSync({
  entryPoints: ["src/fiber-three.ts"],
  bundle: true,
  platform: "node",
  format: "esm",
  external: ["three"],
  outfile: "out/fiber-three.mjs",
});
const fiber = await import("../out/fiber-three.mjs");
assert.equal(fiber.Mesh, three.Mesh);
assert.notEqual(fiber.Clock, three.Clock);

const originalNow = performance.now;
let time = 1000;
try {
  performance.now = () => time;
  const clock = new fiber.Clock();
  assert.equal(clock.getDelta(), 0);
  time += 250;
  assert.equal(clock.getDelta(), 0.25);
  assert.equal(clock.getElapsedTime(), 0.25);
  clock.stop();
  // Fiber's manual frame loop assigns elapsedTime directly, even on a backwards seek.
  clock.elapsedTime = 4;
  time += 750;
  assert.equal(clock.getDelta(), 0);
  assert.equal(clock.getElapsedTime(), 4);
  clock.elapsedTime = 1;
  assert.equal(clock.getElapsedTime(), 1);
  clock.start();
  time += 125;
  assert.equal(clock.getElapsedTime(), 0.125);
} finally {
  performance.now = originalNow;
}
console.log("Fiber timer passed start, stop, seek and restart checks");
