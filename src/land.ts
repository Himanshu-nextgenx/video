import * as T from "three";
import {
  box,
  group,
  ball,
  cyl,
  rod,
  tube,
  mesh,
  rand,
  mat,
  surface,
  put,
  shadow,
  haze,
  type Stage,
  type P,
} from "./stage";
import { ease, type Clock } from "./time";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
export function WheatField(s: Stage, a: Clock) {
  const { world: g, light, sky, moves, aim } = s;
  sky("#ffe09e", "#4885a1", 0.15);
  light(false, [-4, 3, 1]);
  box(g, [0, -0.1, 0], [40, 0.2, 40], "#635222");
  const stem = new T.CylinderGeometry(0.004, 0.009, 0.92, 5).translate(
    0,
    0.46,
    0,
  );
  const parts: T.BufferGeometry[] = [stem];
  for (let i = 0; i < 10; i++) {
    const d = i % 2 ? 1 : -1;
    parts.push(
      new T.SphereGeometry(1, 5, 4)
        .scale(0.014, 0.028, 0.013)
        .rotateZ(-d * 0.44)
        .translate(d * 0.011, 0.865 + i * 0.016, 0),
    );
    parts.push(
      new T.CylinderGeometry(0.0004, 0.0016, 0.089, 3)
        .rotateZ(-d * 0.31)
        .translate(0.034 * d, 0.924 + i * 0.016, 0),
    );
  }
  for (const d of [-1, 1])
    parts.push(
      new T.SphereGeometry(1, 5, 4)
        .scale(0.017, 0.176, 0.005)
        .rotateZ(d * 0.53)
        .translate(-d * 0.091, 0.64 + d * 0.075, 0),
    );
  const n = process.env.REMOTION_DPR ? 530 : 1700;
  const wheat = put(
    g,
    new T.InstancedMesh(mergeGeometries(parts), mat("#ffffff"), n),
    [0, 0, 0],
  );
  const obj = new T.Object3D();
  const positions = Array.from({ length: n }, (_, i) => [
    i ? rand(i + 183) * 9 - 4.5 : 0.119,
    i ? -rand(i + 643) * 8 : 0,
    1.08 - rand(i) * 0.34,
  ]);
  positions.forEach((p, i) =>
    wheat.setColorAt(
      i,
      new T.Color("#81762c").lerp(new T.Color("#f5bf65"), rand(i + 132)),
    ),
  );
  const macro = ["grain", "short"].includes(a.action);
  if (macro) {
    const grains = [-1, 1].map((d) => {
      const body = group(g, [0.26 + d * 0.22, 1, 0.26]);
      ball(body, [0, 0, 0], [0.123, 0.204, 0.081], "#995122");
      const inner = ball(body, [0, 0, 0.028], [0.108, 0.181, 0.071], "#edbd74");
      ball(body, [-0.025, -0.116, 0.078], [0.046, 0.052, 0.019], "#bb782c");
      return inner;
    });
    moves.push(({ local }) =>
      grains.forEach((o, i) => {
        const q = ease((local / 30 - 20) / 13);
        o.scale.y = 0.06 + 0.12 * (i ? Math.min(0.5, q) : q);
      }),
    );
  }
  moves.push(({ action, sec, u }) => {
    positions.forEach(([x, z, h], i) => {
      obj.position.set(x, 0, z);
      obj.rotation.set(
        0.055 * Math.sin(x + sec * 1.72),
        i * 0.5,
        0.114 * Math.sin(sec * 1.45 + x * 0.91 + z * 0.5) +
          0.05 * Math.cos(i + sec * 2.2),
      );
      obj.scale.setScalar(i ? h : 1.08);
      obj.updateMatrix();
      wheat.setMatrixAt(i, obj.matrix);
    });
    wheat.instanceMatrix.needsUpdate = true;
    aim([-0.29 + 0.34 * u, 1.113, 1.55 - 0.72 * u], [0.03, 0.91, -1], 39);
    if (["awn", "crop"].includes(action))
      aim([0.04 + 0.08 * u, 1.08, 0.57 - 0.128 * u], [0.084, 1.024, 0], 29);
    if (macro) aim([0.25, 1.01, 1.52 - 0.084 * u], [0.26, 1, 0.26], 31);
    if (action === "ray" || action === "wind")
      aim([-0.5 + u, 1.66, 1.52], [0.11, 0.75, -2], 44);
  });
}
export function SnowBasin(s: Stage) {
  const { world: g, light, sky, moves, aim } = s;
  sky("#bfd3dc", "#456c91", 0.039);
  light(true, [-5, 4, 1], 15);
  const n = 136,
    geo = new T.PlaneGeometry(38, 34, n, n);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const color = new T.BufferAttribute(new Float32Array(pos.count * 3), 3);
  const centre = (z: number) => 1.31 * Math.sin(z * 0.52);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      d = Math.abs(x - centre(z));
    const ridge =
      2 +
      Math.abs(2.34 * Math.sin(x * 0.7 + z * 0.43)) +
      Math.sin(z * 1.24) * 0.91 +
      rand(i) * 0.56 +
      0.17 * Math.sin(x * 4 - z * 2);
    pos.setY(
      i,
      (1 - ease((z + 14) / 6)) * ridge +
        ease((d - 0.4) / 8) * ridge * (1 - z * 0.031) +
        0.17 * rand(i) -
        0.142 +
        0.035 * (1 - z),
    );
  }
  geo.setAttribute("color", color);
  geo.computeVertexNormals();
  mesh(
    g,
    geo,
    mat("#ffffff", { flatShading: true, vertexColors: true }),
    [0, 0, 0],
  );
  const river = Array.from(
    { length: 38 },
    (_, i): P => [centre(i - 17), -0.19 + 0.035 * (18 - i), i - 17],
  );
  const stream = tube(g, river, 0.46, mat("#4598ac", { roughness: 0.21 }));
  stream.scale.y = 0.71;
  const snow = Array.from({ length: 130 }, (_, i) =>
    ball(
      g,
      [rand(i + 3) * 16 - 8, rand(i + 1) * 6, -rand(i + 19) * 12],
      [0.024, 0.024, 0.024],
      "#ffffff",
    ),
  );
  const white = new T.Color("#f7ffff"),
    base = new T.Color("#60594c"),
    c = new T.Color();
  moves.push(({ action, local, sec, u, chapter }) => {
    const q =
      chapter === 11
        ? ease(local / 180) - ease((local - 195) / 248) * 0.9
        : 0.62;
    const level = 3.76 - 2.92 * q;
    for (let i = 0; i < pos.count; i++) {
      const h = pos.getY(i) + geo.attributes.normal.getY(i) * 0.94;
      c.copy(base)
        .multiplyScalar(0.76 + 0.37 * rand(i))
        .lerp(white, ease((h - level) / 0.68));
      color.setXYZ(i, c.r, c.g, c.b);
    }
    color.needsUpdate = true;
    snow.forEach((o, i) => {
      o.visible = action === "rise" || action === "basin" || action === "peaks";
      o.position.y = 7 - ((rand(i) * 7 + sec * 0.7) % 7);
    });
    aim([1.8 - 2.4 * u, 6.72, 12.2 - 2.1 * u], [0, 1.31, -4], 43);
    if (["storage", "plain", "river", "melt"].includes(action))
      aim([-0.38 + u, 1.66, 5.33 - 1.72 * u], [0, 0.73, -3.69], 42);
    if (["ridge", "peaks", "rise"].includes(action))
      aim([-1.4 + u, 5.6, 7.5], [4.7, 4.5, -6], 42);
  });
}
