import * as T from "three";
import {
  ball,
  box,
  cyl,
  group,
  haze,
  mat,
  mesh,
  put,
  rand,
  rod,
  shadow,
  surface,
  texture,
  tube,
  type Stage,
  type P,
} from "./stage";
import { ease, type Clock } from "./time";

const pi = Math.PI;
const unlit = (color: string) => new T.MeshBasicMaterial({ color });

// The final comparison is a field notebook, clearly marked as an illustration.
export function Notebook(s: Stage) {
  const { world: g, light, aim, moves } = s;
  light(false, [-3, 6, 3]);
  const dark = mat("#112832");
  const wood = surface("#754026", "wood", 3, 1);
  for (let j = -5; j <= 5; j++)
    box(g, [0, -0.108, j * 0.63], [10, 0.215, 0.625], wood, 0.012);
  const book = group(g, [0.54, 0, 0]);
  book.rotation.y = -0.114;
  shadow(book, [0.06, 0.008, 0.05], 4.1, 3.44);
  box(book, [0, 0.042, 0], [2.67, 0.062, 2.24], dark, 0.027);
  const steel = new T.MeshPhongMaterial({ color: "#938b79", shininess: 37 });
  for (const x of [-0.645, 0.645]) {
    box(book, [x, 0.127, 0], [1.228, 0.13, 2.115], "#c6b388", 0.014);
    for (let j = 0; j < 4; j++)
      box(
        book,
        [x, 0.145 + 0.017 * j, 0.012 * rand(j)],
        [1.24, 0.012, 2.119],
        "#e8d6b0",
      );
    const page = texture((c, n) => {
      c.fillStyle = "#fffae8";
      c.fillRect(0, 0, n, n);
      c.fillStyle = "#b8c7c5";
      for (let j = 0; j < 27; j++) c.fillRect(0, j * 64 + 23, n, 2);
      c.fillStyle = "#ba6048";
      c.fillRect(103, 0, 2, n);

      const write = (label: string, x: number, y: number, size: number) => {
        c.save();
        c.translate(x, y);
        c.scale(1, 0.64);
        c.font = "bold " + size + "px sans-serif";
        c.fillText(label, 0, 0);
        c.restore();
      };
      c.fillStyle = "#223b41";
      write(x > 0 ? "SAFDARJUNG" : "DELHI", 146, 120, 96);
      write(x > 0 ? "20 DEC    /    MAX" : "20 DECEMBER", 146, 195, 70);
      if (x > 0) {
        for (const [j, v] of [16.7, 23.6].entries()) {
          const y = 344 + j * 285;
          c.fillStyle = "#203745";
          write(String(2025 + j), 148, y, 107);
          c.fillStyle = j ? "#b5401a" : "#14688b";
          write(v + "°C", 476, y, 119);
          c.fillRect(152, y + 47, v * 29, 61);
        }
      } else {
        c.strokeStyle = "#3b545a";
        c.lineWidth = 6;
        c.beginPath();
        for (let j = 0; j < 13; j++) {
          const y = 758 - rand(j + 5) * 128,
            x = 130 + j * 61;
          c.lineTo(x, y);
          c.lineTo(x + 61, y);
        }
        c.stroke();
        c.beginPath();
        c.arc(507, 455, 104, 0, 2 * pi);
        c.stroke();
        for (let j = 0; j < 16; j++) {
          const a = (j * pi) / 8;
          c.beginPath();
          c.moveTo(507 + 135 * Math.cos(a), 455 + 135 * Math.sin(a));
          c.lineTo(507 + 164 * Math.cos(a), 455 + 164 * Math.sin(a));
          c.stroke();
        }
      }
      const grad = c.createLinearGradient(0, 0, n, 0);
      grad.addColorStop(x > 0 ? 0 : 1, "#2a180b65");
      grad.addColorStop(x > 0 ? 0.17 : 0.83, "#7e5d3200");
      c.fillStyle = grad;
      c.fillRect(0, 0, n, n);
    }, 1024);
    mesh(book, new T.PlaneGeometry(1.24, 2.127), mat("#fff", { map: page }), [
      x,
      0.21,
      0,
    ]).rotation.x = -pi / 2;
  }
  for (let j = -8; j <= 8; j++) {
    mesh(book, new T.TorusGeometry(0.085, 0.012, 8, 32), steel, [
      0,
      0.19,
      j * 0.119,
    ]);
    for (const x of [-0.082, 0.082])
      cyl(book, [x, 0.211, j * 0.119], 0.022, 0.008, dark);
  }
  const pencil = group(book, [1.545, 0.048, 0]);
  pencil.rotation.y = 0.092;
  shadow(pencil, [0, -0.039, 0], 0.23, 2.22);
  mesh(
    pencil,
    new T.CylinderGeometry(0.042, 0.042, 1.55, 6),
    mat("#e9a02b"),
    [0, 0, 0],
  ).rotation.x = pi / 2;
  for (const [z, r, r2, len, m] of [
    [-0.85, 0.042, 0.009, 0.15, "#dba96f"],
    [-0.94, 0.009, 0.001, 0.03, "#262422"],
    [0.79, 0.044, 0.044, 0.1, "#bbb9a9"],
    [0.88, 0.042, 0.042, 0.09, "#c45237"],
  ] as const)
    cyl(pencil, [0, 0, z], r, len, m, r2).rotation.x = pi / 2;
  const pencilCase = group(g, [-1.96, 0, 0.23]);
  pencilCase.rotation.y = 0.25;
  for (let i = 0; i < 3; i++) {
    const ledger = group(pencilCase, [0, 0.09 + 0.18 * i, 0]);
    ledger.rotation.y = i * 0.09;
    box(ledger, [0, 0, 0], [1.53, 0.149, 2.25], "#c5ac88");
    for (const side of [-1, 1])
      box(
        ledger,
        [0, 0.081 * side, 0],
        [1.58, 0.023, 2.32],
        ["#37453c", "#623227", "#23525a"][i],
        0.008,
      );
  }
  // Continue the push through the chapter's first two cues without a jump.
  moves.push(({ local }) => {
    const q = ease(local / 222);
    aim(
      [-0.45 + 0.88 * q, 4.72 - 0.45 * q, 2.38 - 1.19 * q],
      [0.24 - 0.066 * q, 0, 0.016],
      36,
    );
  });
}

export function OrbitIndia(s: Stage, a: Clock, map: T.Texture) {
  const { world: g, aim, moves } = s;
  g.background = new T.Color("#091723");
  const { hemi, sun } = s.light(false, [-4, 5, 3]);
  hemi.intensity = 0.57;
  sun.intensity = 3.15;
  sun.castShadow = false;
  const globe = group(g, [1.32, 0, 0]);
  mesh(
    globe,
    new T.SphereGeometry(2.55, 128, 96),
    mat("white", { map }),
    [0, 0, 0],
  );
  mesh(
    globe,
    new T.SphereGeometry(2.6, 128, 96),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `varying float rim;
  void main(){vec4 p=modelViewMatrix*vec4(position,1.);rim=1.-max(0.,dot(normalize(-p.xyz),normalize(normalMatrix*normal)));gl_Position=projectionMatrix*p;}`,
      fragmentShader: `varying float rim;
  void main(){gl_FragColor=vec4(.22,.59,.98,pow(rim,3.)*.92);}`,
    }),
    [0, 0, 0],
  );
  moves.push(({ u }) => {
    // Three's UV seam is at 180° longitude. Aim the Indian subcontinent at the lens.
    globe.rotation.set(
      ((20 + 6 * u) * pi) / 180,
      ((-156 - 13 * u) * pi) / 180,
      0,
      "XYZ",
    );
    aim([1.32, 0, 8.7 - 3.25 * u], [-0.54 + 0.73 * u, 0, 0], 43 - 6 * u);
  });
}

export function FogLane(s: Stage) {
  const { world: g, light, sky, aim, moves } = s;
  sky("#a6bac5", "#456588", 0.069);
  const { sun, hemi } = light(true, [-4, 6, -10]);
  sun.castShadow = false;
  hemi.intensity = 0.83;
  const road = surface("#3d505f", "stone", 5, 12);
  box(g, [0, -0.09, -22], [52, 0.16, 90], road);
  const iron = mat("#222e38"),
    bark = mat("#302d2e"),
    fog = haze();
  const glow = (p: P, size: number, color: string, opacity: number) => {
    const b = put(
      g,
      new T.Sprite(
        new T.SpriteMaterial({
          map: fog,
          color,
          transparent: true,
          opacity,
          depthWrite: false,
          fog: false,
          blending: T.AdditiveBlending,
        }),
      ),
      p,
    );
    b.scale.set(size, size, 1);
  };
  for (let i = 0; i < 11; i++) {
    const z = 4 - i * 5;
    box(g, [0, 0.006, z], [0.1, 0.008, 2.5], "#d1cebc");
    for (const side of [-1, 1]) {
      box(g, [side * 5, 0.1, z], [1.9, 0.22, 5], "#66645f");
      for (let j = 0; j < 5; j++)
        box(
          g,
          [side * 4, 0.13, z + j - 2],
          [0.2, 0.27, 1],
          (i + j) % 2 ? "#d4c5a5" : "#253035",
        );
      const tree = group(g, [side * (5.1 + rand(i) * 1.2), 0, z]);
      cyl(tree, [0, 2.1, 0], 0.117, 4.2, bark, 0.29);
      for (let j = 0; j < 9; j++) {
        const k = i * 51 + j * 2,
          branch: P = [
            (rand(k + 2) - 0.5) * 5,
            4 + rand(k) * 3,
            3 * rand(k + 4) - 1.5,
          ];
        rod(tree, [0, 2 + rand(k + 3) * 2, 0], branch, 0.071, bark);
        const leaves = new T.IcosahedronGeometry(1, 3);
        const pos = leaves.attributes.position;
        for (let m = 0; m < pos.count; m++) {
          const x = pos.getX(m),
            y = pos.getY(m),
            z = pos.getZ(m);
          const r =
            0.94 +
            0.17 * rand(x * 12 + y * 250 + z * 150 + k) +
            0.12 * Math.cos(x * 9 + z * 8 + k) * Math.sin(y * 8);
          pos.setXYZ(m, x * r, y * r, z * r);
        }
        leaves.computeVertexNormals();
        mesh(tree, leaves, j % 2 ? "#2a3f3e" : "#213335", branch).scale.set(
          1.29,
          0.94,
          1.16,
        );
      }
    }
    if (i % 2 === 0) {
      const x = 4.32;
      cyl(g, [x, 2.39, z], 0.042, 4.78, iron, 0.104);
      tube(
        g,
        [
          [x, 4.57, z],
          [4.2, 4.95, z],
          [3.9, 5.09, z],
          [3.35, 5.1, z],
        ],
        0.054,
        iron,
      );
      box(g, [3.24, 5.08, z], [0.76, 0.16, 0.28], iron, 0.064);
      box(g, [3.24, 4.995, z], [0.58, 0.05, 0.24], unlit("#fff4b4"));
      glow([3.24, 4.94, z + 0.1], 4.7, "#ff9835", 0.68 * Math.exp(-i * 0.49));
      glow([3.24, 4.94, z + 0.1], 1.33, "#ffde9c", 0.72 * Math.exp(-i * 0.45));
      const pool = mesh(
        g,
        new T.PlaneGeometry(5, 9),
        new T.MeshBasicMaterial({
          map: fog,
          color: "#ffbd70",
          transparent: true,
          opacity: 0.34,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
        [3.1, 0.015, z],
      );
      pool.rotation.x = -pi / 2;
    }
  }
  // A commuter bicycle under the first pool of light.
  const bike = group(g, [3.71, 0.02, 3.62]);
  bike.rotation.y = 0.77;
  bike.rotation.x = -0.14;
  const rim = mat("#b8b6a2");
  for (const x of [-0.56, 0.56]) {
    for (const r of [0.342, 0.319])
      mesh(
        bike,
        new T.TorusGeometry(r, r > 0.33 ? 0.025 : 0.009, 8, 64),
        r > 0.33 ? iron : rim,
        [x, 0.355, 0],
      );
    for (let j = 0; j < 16; j++)
      rod(
        bike,
        [x, 0.355, 0],
        [
          x + 0.316 * Math.cos((j * pi) / 8),
          0.355 + 0.316 * Math.sin((j * pi) / 8),
          0,
        ],
        0.0024,
        rim,
      );
  }
  const A: P = [-0.56, 0.355, 0],
    B: P = [-0.08, 0.318, 0],
    C: P = [-0.21, 0.823, 0],
    D: P = [0.405, 0.798, 0];
  for (const [a, b] of [
    [A, B],
    [A, C],
    [C, B],
    [C, D],
    [B, D],
    [D, [0.56, 0.355, 0]],
    [C, [-0.24, 0.91, 0]],
    [D, [0.36, 1, 0]],
  ] as [P, P][])
    rod(bike, a, b, 0.025, iron);
  rod(bike, [0.36, 1, -0.25], [0.36, 1, 0.25], 0.018, rim);
  ball(bike, [-0.24, 0.918, 0], [0.15, 0.036, 0.093], "#50342a");
  mesh(
    bike,
    new T.TorusGeometry(0.098, 0.012, 8, 44),
    rim,
    [-0.08, 0.318, 0.045],
  );
  shadow(bike, [0, 0.02, 0], 2.21, 0.48);
  moves.push(({ u }) => {
    (g.fog as T.FogExp2).density = 0.082 + 0.025 * u;
    aim(
      [0.09 + 1.36 * u, 1.28 - 0.48 * u, 10.5 - 2.47 * u],
      [1.87 + 0.46 * u, 2.13 - 1.14 * u, 3.36],
      44,
    );
  });
}
