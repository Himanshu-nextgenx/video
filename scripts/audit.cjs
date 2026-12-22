const fs = require("fs");
require("esbuild").buildSync({
  entryPoints: ["src/time.ts"],
  bundle: true,
  platform: "node",
  outfile: "out/timing.cjs",
});
const { shots, clock } = require("../out/timing.cjs"),
  inserts = require("../src/inserts.json"),
  { durationInFrames } = require("../src/edit.json");
const matrix = [];
for (let f = 0; f < durationInFrames; f++) {
  const a = clock(f),
    nominal = (a.chapter - 1) * 1800 + a.local;
  const extra = inserts.filter(([i, j]) => i <= nominal && nominal < j);
  if (extra.length > 1) throw Error("Double insert");
  const [i, j, k, scene, title, credit] = extra[0] || [];
  const id = k
    ? "insert" + i
    : a.id + (a.action === "dawn" && a.local >= 1275 ? "-blue" : "");
  let previous = matrix.at(-1);
  if (previous?.id === id) {
    previous.endFrameExclusive = f + 1;
    if (!previous.cues.includes(a.spokenCue)) previous.cues.push(a.spokenCue);
    continue;
  }
  matrix.push({
    id,
    chapter: a.chapter,
    scene: scene || a.scene,
    action: k || a.action,
    startFrame: f,
    endFrameExclusive: f + 1,
    cues: [a.spokenCue],
    credit: credit || a.source,
    title: title || "",
    camera: scene
      ? {
          Archive: "archive hold",
          Drama: "tracked pose",
          Evidence: "desk push and highlight",
          Terrain: "terrain dolly",
          Physical: k === "cycle" ? "skyline time-lapse" : "orbit",
          Footage: "archive clip",
        }[scene]
      : a.camera,
    transition: k ? "cut" : a.transition,
    soundCue: k === "delhi" || scene === "Evidence" ? "paper" : a.soundCue,
    evidenceStatus: scene
      ? {
          Archive: "ARCHIVE",
          Drama: "RECONSTRUCTION",
          Evidence: "RIGHTS REVIEW",
          Terrain: "ILLUSTRATION",
          Physical: "ILLUSTRATION",
          Footage: "FOOTAGE",
        }[scene]
      : a.evidenceStatus,
  });
}
fs.writeFileSync("edit-list.json", JSON.stringify(matrix, null, 2));
console.log(
  matrix.length,
  "visible intervals, longest",
  Math.max(...matrix.map((x) => x.endFrameExclusive - x.startFrame)) / 30,
);
