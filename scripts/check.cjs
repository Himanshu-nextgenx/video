const fs = require("fs"),
  es = require("esbuild");
fs.mkdirSync("out", { recursive: true });
const { durationInFrames: duration } = require("../src/edit.json");
es.buildSync({
  entryPoints: ["src/time.ts"],
  bundle: true,
  platform: "node",
  outfile: "out/timing.cjs",
});
const { clock, shots } = require("../out/timing.cjs");
for (let f = 0; f < duration; f++) {
  const a = clock(f);
  if (
    shots.filter((s) => s.startFrame <= f && s.endFrameExclusive > f).length !==
      1 ||
    !a.spokenCue ||
    a.t < 0 ||
    a.p >= 1
  )
    throw Error("Invalid frame " + f);
}
if (shots.at(-1).endFrameExclusive !== duration) throw Error("end");
fs.writeFileSync("shots.json", JSON.stringify(shots, null, 2));
console.log(shots.length, "shots;", duration, "continuous frames");

require("./audit.cjs");
