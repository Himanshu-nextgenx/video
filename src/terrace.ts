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
  texture,
  put,
  shadow,
  haze,
  type Stage,
  type P,
} from "./stage";
import { ease, type Clock } from "./time";

export function Terrace(s: Stage, a: Clock) {
  const { world: g, sky, light, moves, aim } = s;
  const cold = ["prior", "dew", "fog"].includes(a.action) || a.chapter === 12;
  sky(
    a.action === "end" ? "#e2b6a0" : cold ? "#adc4da" : "#ffdbad",
    cold ? "#4d6f9b" : "#87acc0",
    cold ? 0.105 : 0.073,
  );
  const { sun } = light(cold, [4, 2.8, -4], 2.3);
  const stone = surface(cold ? "#8b9ba8" : "#c59d7b"),
    wood = surface("#865339", "wood", 2, 4),
    cane = surface("#c08950", "wood"),
    iron = mat("#2e3133");
  box(g, [0, -0.08, 0], [10, 0.16, 10], stone);
  box(g, [0, 0.36, -3], [12, 0.72, 0.18], stone);
  box(g, [0, 0.735, -3], [12, 0.05, 0.23], wood);
  for (let i = 0; i < 36; i++) {
    const x = rand(i + 32) * 34 - 17,
      z = -6 - rand(i + 98) * 17,
      y = rand(i + 182) * 3 - 1;
    const house = group(g, [x, y, z]);
    box(
      house,
      [0, -2, 0],
      [2.6, 4, 2.4],
      ["#a16a4c", "#d8bd91", "#ae9183", "#7e939a"][i % 4],
    );
    for (let j = -1; j <= 1; j++)
      box(
        house,
        [j * 0.84, -0.86, 1.21],
        [0.46, 0.78, 0.03],
        a.action === "end" && rand(i * 3 + j) > 0.55
          ? new T.MeshBasicMaterial({ color: "#ffc586" })
          : iron,
      );
    if (i % 3 === 0) cyl(house, [0.65, 0.36, 0], 0.39, 0.72, iron);
    if (i % 4 === 0) rod(house, [-0.8, 0, 0], [-0.8, 2, 0], 0.016, iron);
  }
  if (a.chapter === 12) box(g, [4.6, 0.36, 0], [0.2, 0.72, 6], stone);
  const tank = group(g, [a.chapter === 12 ? -3.24 : -1.62, 0, -2.1]);
  tank.visible = a.action !== "pour" && a.action !== "dew";
  cyl(tank, [0, 0.8, 0], 0.56, 1.48, iron);
  cyl(tank, [0, 1.59, 0], 0.32, 0.1, iron, 0.56);
  for (let i = 0; i < 7; i++)
    cyl(tank, [0, 0.22 + i * 0.192, 0], 0.58, 0.045, iron);
  tube(
    tank,
    [
      [-0.67, 0, 0],
      [-0.67, 1.5, 0],
      [-0.57, 1.74, 0],
      [0, 1.74, 0],
      [0, 1.6, 0],
    ],
    0.035,
    "#d5d1b4",
  );
  for (let x of [-2.4, 2.4]) rod(g, [x, 0, -2.7], [x, 1.87, -2.7], 0.024, iron);
  tube(
    g,
    [
      [-2.4, 1.81, -2.7],
      [0, 1.68, -2.7],
      [2.4, 1.81, -2.7],
    ],
    0.006,
    iron,
  );
  for (let i = 0; i < 6; i++)
    box(
      g,
      [i * 0.39 - 1, 1.69 + (0.025 * (i - 3) ** 2) / 3, -2.7],
      [0.03, 0.087, 0.025],
      wood,
    ).rotation.z = rand(i) - 0.5;
  const wool = surface("#e9981b", "knit", 5, 8),
    rib = surface("#bb6b0e", "knit", 4, 1);
  // The chair belongs only to the opening and the silent end-screen callback.
  if (["cup", "maximum", "end"].includes(a.action)) {
    const ch = group(g, [0.27, 0, -0.22]);
    ch.rotation.y = -0.24;
    for (const x of [-0.27, 0.27]) {
      rod(ch, [x, 0, 0.25], [x, 0.66, 0.23], 0.026, wood);
      rod(ch, [x, 0, -0.23], [x, 1.04, -0.34], 0.028, wood);
      rod(ch, [x, 0.64, 0.26], [x, 0.64, -0.32], 0.032, cane);
      rod(ch, [x, 0.43, 0.26], [x, 0.43, -0.28], 0.03, wood);
    }
    for (let i = 0; i < 34; i++) {
      const x = i * 0.015 - 0.25;
      rod(ch, [x, 0.44, 0.23], [x, 0.44, -0.285], 0.006, cane);
      rod(ch, [x, 0.43, -0.277], [x, 1, -0.34], 0.006, cane);
      rod(ch, [-0.26, 0.445, x], [0.26, 0.445, x], 0.004, wood);
      rod(
        ch,
        [-0.26, 0.47 + i * 0.015, -0.275 - i * 0.0018],
        [0.26, 0.47 + i * 0.015, -0.275 - i * 0.0018],
        0.004,
        wood,
      );
    }
    rod(ch, [-0.28, 1, -0.34], [0.28, 1, -0.34], 0.034, wood);
    shadow(ch, [0, 0.002, 0], 1.25, 0.97);

    if (a.chapter !== 12) {
      // Cloth passes over the back rail, with asymmetric folds.
      const geo = new T.PlaneGeometry(1, 1, 56, 74),
        pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const u = pos.getX(i),
          q = 0.5 - pos.getY(i),
          d = (q - 0.33) * 0.91;
        pos.setXYZ(
          i,
          u * 0.427 + 0.02 + 0.055 * q,
          1.07 -
            Math.sqrt(0.002 + d * d) +
            0.037 +
            0.015 * Math.cos(u * 13) * q,
          -0.312 +
            0.081 * Math.tanh(d * 28) +
            0.063 * d +
            0.016 * Math.sin(u * 31 + q * 4) +
            0.018 * Math.cos(u * 11),
        );
      }
      geo.computeVertexNormals();
      wool.side = T.DoubleSide;
      mesh(ch, geo, wool, [0, 0, 0]);
      const sleeve = group(ch, [-0.16, 1.03, -0.297]);
      const yarn = surface("#ef9e22", "knit", 4, 8);
      tube(
        sleeve,
        [
          [0.1, 0, -0.025],
          [0, 0.005, 0],
          [-0.066, -0.067, 0.081],
          [-0.229, -0.268, 0.207],
          [-0.255, -0.387, 0.34],
          [-0.262, -0.54, 0.397],
        ],
        0.078,
        yarn,
      );
      cyl(sleeve, [-0.262, -0.57, 0.404], 0.071, 0.094, rib, 0.062).rotation.x =
        -0.15;
      tube(
        ch,
        [
          [0.18, 1.016, -0.36],
          [0.233, 0.91, -0.24],
          [0.236, 0.722, -0.12],
          [0.175, 0.551, 0.035],
          [0.085, 0.514, 0.093],
        ],
        0.066,
        yarn,
      );
      moves.push(
        ({ sec }) =>
          (sleeve.rotation.z =
            0.029 * Math.sin(sec * 1.8) + 0.018 * Math.sin(sec * 3)),
      );
    }
  }
  const table = group(g, [0, 0.53, 0.49]);
  for (let i = -2; i <= 2; i++)
    box(table, [0, -0.024, 0.138 * i], [1.36, 0.048, 0.135], wood, 0.006);
  for (const x of [-0.58, 0.58])
    for (const z of [-0.26, 0.26])
      box(table, [x, -0.275, z], [0.066, 0.51, 0.066], wood);
  if (a.chapter === 12) {
    const knit = group(table, [0.405, 0.001, -0.061]);
    knit.rotation.y = -0.13;
    shadow(knit, [0, 0.002, 0], 0.81, 0.69);
    const cloth = surface("#ffb438", "knit", 2.42, 2.8);
    const cuff = surface("#cc771a", "knit", 1.82, 0.73);
    for (let j = 0; j < 3; j++) {
      const w = 0.42 + 0.012 * Math.sin(j * 3),
        d = 0.37 + j * 0.009;
      const layer = box(
        knit,
        [0.006 * j, 0.036 + 0.059 * j, 0],
        [w, 0.076, d],
        j === 2 ? cloth : wool,
        0.036,
      );
      layer.rotation.y = -0.014 * j;
      const pos = layer.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i),
          z = pos.getZ(i);
        pos.setY(
          i,
          pos.getY(i) +
            0.009 * Math.sin(x * 22 + z * 13) +
            0.005 * Math.sin(z * 25),
        );
      }
      layer.geometry.computeVertexNormals();
    }
    // The neckline, ribbing and folded sleeve break up the three layers.
    ball(knit, [0, 0.2, -0.128], [0.087, 0.011, 0.047], "#763811");
    const neck = mesh(
      knit,
      new T.TorusGeometry(0.083, 0.018, 12, 60),
      cuff,
      [0, 0.198, -0.135],
    );
    neck.position.set(0, 0.21, -0.128);
    neck.rotation.x = Math.PI / 2;
    neck.scale.y = 0.62;
    const arm = group(knit, [0.015, 0.232, 0.067]);
    arm.rotation.y = -0.21;
    box(arm, [0.043, 0, 0], [0.305, 0.084, 0.138], cloth, 0.039);
    box(arm, [-0.129, 0, 0], [0.092, 0.074, 0.136], cuff, 0.024);
    for (let i = -6; i <= 6; i++)
      rod(
        arm,
        [-0.17, 0.035, i * 0.008],
        [-0.091, 0.035, i * 0.008],
        0.0025,
        wool,
      );
    for (let i = -2; i <= 2; i++) {
      const line: P[] = [];
      for (let j = 0; j <= 25; j++)
        line.push([
          -0.09 + j * 0.0106,
          0.041 + 0.002 * Math.sin(j * 0.96),
          i * 0.017 + 0.004 * Math.sin(j * 1.31),
        ]);
      tube(arm, line, 0.0034, i % 2 ? wool : cuff);
    }
    const fill = put(
      g,
      new T.PointLight("#ffb762", 0.98, 2.4),
      [0.79, 1.43, 0.87],
    );
    fill.castShadow = false;
  }
  const cup = group(table, [0.075, 0, 0.055]);
  const env = texture((c, n) => {
    const gr = c.createLinearGradient(0, 0, 0, n);
    ["#465368", "#fffbe0", "#fce3c6", "#443123", "#bd8856", "#4c3422"].forEach(
      (color, i) => gr.addColorStop([0, 0.39, 0.46, 0.48, 0.77, 1][i], color),
    );
    c.fillStyle = gr;
    c.fillRect(0, 0, n, n);
    for (let i = 0; i < 45; i++) {
      c.fillStyle = ["#21191199", "#ffffff88", "#ffc56a88"][i % 3];
      c.fillRect(rand(i) * n, 80 + rand(i + 41) * 39, rand(i + 15) * 18, 84);
    }
  });
  env.mapping = T.EquirectangularReflectionMapping;
  const steel = new T.MeshPhongMaterial({
    color: "#dbd1be",
    specular: "#fff",
    shininess: 65,
    envMap: env,
    combine: T.MixOperation,
    reflectivity: 0.87,
  });
  mesh(
    cup,
    new T.LatheGeometry(
      [
        [0, 0.003],
        [0.049, 0.003],
        [0.052, 0.007],
        [0.063, 0.144],
        [0.065, 0.149],
        [0.062, 0.152],
        [0.059, 0.148],
        [0.057, 0.13],
        [0.046, 0.011],
        [0, 0.011],
      ].map(([x, y]) => new T.Vector2(x, y)),
      96,
    ),
    steel,
    [0, 0, 0],
  );
  const ring = (h: number, r: number, w: number, c: T.Material = steel) => {
    mesh(cup, new T.TorusGeometry(r, w, 10, 88), c, [0, h, 0]).rotation.x =
      Math.PI / 2;
  };
  ring(0.15, 0.063, 0.003);
  ring(0.012, 0.052, 0.001);
  ring(0.034, 0.054, 0.001);
  ring(0.04, 0.0545, 0.001);
  const tea = group(cup, [0, 0.135, 0]);
  cyl(tea, [0, -0.002, 0], 0.057, 0.004, mat("#b5662b", { roughness: 0.24 }));
  mesh(
    tea,
    new T.TorusGeometry(0.055, 0.0016, 10, 88),
    "#eeb569",
    [0, 0, 0],
  ).rotation.x = Math.PI / 2;
  shadow(cup, [0, 0.001, 0], 0.216, 0.21);
  const mist = haze();
  if (a.action !== "dew")
    for (let i = 0; i < 21; i++) {
      const o = put(
        cup,
        new T.Sprite(
          new T.SpriteMaterial({
            map: mist,
            transparent: true,
            depthWrite: false,
          }),
        ),
        [0, 0, 0],
      );
      moves.push(({ sec }) => {
        const q = (i / 21 + sec * 0.33) % 1;
        o.position.set(
          Math.sin(sec * 2 - q * 9) * 0.014 + q * q * 0.069,
          0.148 + q * 0.259,
          0.009 * Math.sin(i),
        );
        o.scale.set(0.023 + q * 0.078, 0.082, 1);
        o.material.opacity = 0.29 * Math.sin(q * 3.14) * (1 - q);
      });
    }
  if (a.action === "dew" || a.action === "pour") {
    // Distant amber practicals fall outside the focal plane.
    for (let i = 0; i < 49; i++) {
      const disc = put(
        g,
        new T.Sprite(
          new T.SpriteMaterial({
            map: mist,
            color: i % 3 ? "#ffbb70" : "#fff6d5",
            opacity: 0.68 * rand(i + 18),
            transparent: true,
            depthWrite: false,
            blending: T.AdditiveBlending,
          }),
        ),
        [rand(i + 17) * 5 - 2.5, 0.74 + rand(i + 42) * 1.09, -1.95],
      );
      disc.scale.setScalar(0.08 + 0.4 * rand(i));
    }
  }
  if (a.action === "dew")
    for (let i = 0; i < 132; i++) {
      const b = i * 23,
        r = 0.00043 + Math.pow(rand(i), 3) * 0.00184;
      ball(
        cup,
        [
          0.062 * Math.sin(b),
          0.119 + 0.028 * rand(i + 65),
          0.062 * Math.cos(b),
        ],
        [r, r * 1.29, r],
        steel,
      );
    }
  if (a.action === "pour") {
    // The lip stays pinned to the start of the stream as the kettle tilts.
    const spout = group(cup, [-0.041, 0.324, 0]);
    const path = new T.CatmullRomCurve3(
      [
        [-0.23, 0.13, 0],
        [-0.14, 0.055, 0],
        [-0.06, 0.032, 0],
        [0, 0, 0],
      ].map((p) => new T.Vector3(...p)),
    );
    mesh(spout, new T.TubeGeometry(path, 48, 0.024, 32), steel, [0, 0, 0]);
    const lip = group(spout, [0, 0, 0]);
    lip.rotation.z = -2.05;
    cyl(lip, [0, 0.004, 0], 0.028, 0.014, steel);
    cyl(lip, [0, 0.012, 0], 0.023, 0.003, "#412011");
    const liquid = new T.MeshPhongMaterial({
      color: "#cf7127",
      specular: "#ffd095",
      shininess: 48,
    });
    tube(
      cup,
      [
        [-0.029, 0.317, 0],
        [-0.01, 0.28, 0],
        [0.003, 0.222, 0],
        [0.01, 0.164, 0],
        [0.012, 0.077, 0],
      ],
      0.008,
      liquid,
    );
    const foam = Array.from({ length: 34 }, (_, i) =>
      ball(
        tea,
        [0, 0, 0],
        [0.002, 0.002, 0.002],
        i % 3 ? "#f5b962" : "#e99341",
      ),
    );
    moves.push(({ local, sec }) => {
      const p = ease((local - 1470) / 120);
      spout.rotation.z = -0.14 * p;
      tea.position.y = 0.082 + 0.055 * p;
      tea.scale.setScalar(0.92 + 0.08 * p);
      foam.forEach((o, i) => {
        const q = (sec * 1.3 + i * 0.077) % 1;
        o.position.set(
          0.009 + q * 0.039 * Math.sin(i * 7),
          0.001 + 0.006 * Math.sin(Math.PI * q) * (1 - q),
          q * 0.038 * Math.cos(i * 7),
        );
        o.scale.setScalar(0.00064 + 0.0028 * Math.sin(Math.PI * q));
      });
    });
  }
  moves.push(({ action, u, local }) => {
    const pan = 0.09 * ease((local - 65) / 74);
    aim([-0.08 + pan, 0.827, 1.433], [-0.033, 0.689, 0.48], 33);
    if (action === "pour")
      aim(
        [0.235 - 0.16 * ease((local - 1470) / 120), 0.864, 0.998],
        [0.046, 0.716, 0.548],
        39,
      );
    if (action === "dew")
      aim(
        [0.015 + 0.104 * u, 0.697, 0.811 - 0.046 * u],
        [0.075, 0.666, 0.577],
        23,
      );
    if (action === "fold")
      aim(
        [0.21 + 0.118 * u, 1.81 - 0.113 * u, 0.76],
        [0.271, 0.642, 0.454],
        36,
      );
    if (action === "end")
      aim([-0.13, 0.937, 1.99 - 0.048 * u], [-0.117, 0.747, 0.24], 34);
    sun.intensity = cold ? 1.23 : 3.4;
  });
}
