const { bundle } = require("@remotion/bundler"),
  { selectComposition, renderFrames } = require("@remotion/renderer"),
  fs = require("fs");
(async () => {
  const [dir, range, scale = "1", jobs = "2"] = process.argv.slice(2);
  fs.mkdirSync(dir, { recursive: true });
  const frames = range.split(",").flatMap((s) => {
    let [i, e = i, d = 1] = s.split(":").map(Number);
    return Array.from(
      { length: 1 + Math.floor((e - i) / d) },
      (_, j) => i + j * d,
    );
  });
  const serveUrl = await bundle({
    entryPoint: require.resolve("../src/index.ts"),
    webpackOverride: require("./fiber-config.cjs")(require("node:path").dirname(__dirname)),
  });
  const chromiumOptions = { gl: "swangle" };
  const composition = await selectComposition({
    serveUrl,
    id: "WinterDocumentary",
    chromiumOptions,
  });
  const start = Date.now();
  await renderFrames({
    composition,
    serveUrl,
    chromiumOptions,
    envVariables: process.env.FULL ? {} : { REMOTION_DPR: scale },
    timeoutInMilliseconds: 120000,
    frames,
    concurrency: +jobs,
    scale: +scale,
    imageFormat: "jpeg",
    jpegQuality: 95,
    muted: true,
    inputProps: {},
    outputDir: null,
    onStart: () => {},
    onFrameUpdate: (n, f, t) => {
      if (n % 5 === 0 || frames.length < 30)
        console.log(n, f, t, Date.now() - start);
    },
    onFrameBuffer: (buf, f) => {
      fs.writeFileSync(dir + "/" + f + ".jpg", buf);
    },
  });
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
