import * as T from "three";
import {
  ball,
  box,
  cyl,
  group,
  mat,
  mesh,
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

const plain = (color: string) => new T.MeshBasicMaterial({ color });
const pi = Math.PI;
export function Dials(s: Stage) {
  const { world: g, light, aim, moves } = s;
  g.background = new T.Color("#102332");
  light(false, [-3, 5, 6]);
  box(g, [0, 0, -0.46], [12, 6, 0.36], surface("#1c3742", "stone", 8, 4));
  const brass = new T.MeshPhongMaterial({
    color: "#ac7642",
    specular: "#efc98b",
    shininess: 38,
  });
  const edge = mat("#101c24");
  const tick = (v: number) => ((v - 15) * pi) / 34;
  for (const side of [-1, 1]) {
    const dial = group(g, [side * 1.56, -0.28, 0]);
    dial.scale.setScalar(0.94);
    dial.rotation.y = -0.11 * side;
    const face = texture((c, n) => {
      c.translate(n / 2, n / 2);
      const grad = c.createRadialGradient(0, -90, 20, 0, 0, 512);
      grad.addColorStop(0, "#fff7dc");
      grad.addColorStop(0.85, "#e1d7bd");
      grad.addColorStop(1, "#847462");
      c.fillStyle = grad;
      c.fillRect(-512, -512, n, n);
      c.textAlign = "center";
      c.textBaseline = "middle";
      for (let j = -10; j <= 40; j++) {
        c.save();
        c.rotate(tick(j));
        c.fillStyle = j < 15 ? "#215168" : "#b04b21";
        c.fillRect(-5, -459, 10, j % 5 ? 29 : 62);
        if (j % 5 === 0) {
          c.translate(0, -330);
          c.rotate(-tick(j));
          c.font = "bold 66px Arial";
          c.fillText(String(j), 0, 0);
        }
        c.restore();
      }
      c.fillStyle = "#354444";
      c.font = "bold 74px Arial";
      c.fillText("°C", 0, 183);
      c.font = "bold 49px Arial";
      c.fillText("20 DEC", 0, 295);
      c.font = "bold 73px Arial";
      c.fillText(side < 0 ? "2025" : "2026", 0, 366);
    }, 1024);
    cyl(dial, [0, 0, 0], 1.02, 0.48, edge).rotation.x = pi / 2;
    for (const [r, z, w] of [
      [1, 0.18, 0.058],
      [0.944, 0.25, 0.026],
      [0.899, 0.27, 0.009],
    ])
      mesh(dial, new T.TorusGeometry(r, w, 12, 112), brass, [0, 0, z]);
    mesh(
      dial,
      new T.CircleGeometry(0.924, 120),
      mat("#fff", { map: face }),
      [0, 0, 0.245],
    );
    const needle = group(dial, [0, 0, 0.292]);
    cyl(
      needle,
      [0, 0.31, 0],
      0.007,
      0.93,
      plain(side < 0 ? "#007697" : "#df4612"),
      0.045,
    );
    for (const [r, z] of [
      [0.103, 0.31],
      [0.063, 0.337],
    ])
      cyl(dial, [0, 0, z], r, 0.033, r > 0.1 ? edge : brass).rotation.x =
        pi / 2;
    for (let i = 0; i < 4; i++) {
      const pos: P = [Math.sign(i - 1.5) * 1.12, i % 2 ? 1.07 : -1.07, -0.237];
      cyl(dial, pos, 0.045, 0.06, brass).rotation.x = pi / 2;
    }
    moves.push(({ t }) => {
      dial.visible = side < 0 || t >= 18;
      needle.rotation.z = -tick(
        side < 0 ? 16.7 : 16.7 + 6.9 * ease((t - 18) / 34),
      );
    });
  }
  moves.push(({ u }) =>
    aim([-0.08 + 0.16 * u, 0.49, 6.95 - 0.25 * u], [0, 0.17, 0], 30),
  );
}

// A skyline shared by the matched city views. All animation comes from the film clock.
export function City(s: Stage, a: Clock) {
  const { world: g, light, aim, moves } = s;
  const cycle = a.action === "cycle",
    close = a.action === "recall",
    window = a.action === "question";
  const { sun, hemi } = light(false, [8, 6, -13], 21);
  sun.castShadow = false;
  const fog = (g.fog = new T.FogExp2("#f6bf8e", 0.041));
  const uniforms = {
    night: { value: 0 },
    clock: { value: 0 },
    sx: { value: cycle ? 0.14 : 0.376 },
  };
  const sky = mesh(
    g,
    new T.SphereGeometry(115, 32, 22),
    new T.ShaderMaterial({
      side: T.BackSide,
      uniforms,
      vertexShader: `varying vec3 dir;
  void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 dir;
  uniform float night,clock,sx;
  float hash(vec2 p){return fract(sin(dot(p,vec2(41.41,75.7)))*413.76);}
  float noise(vec2 p){
   vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
   return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
  }
  void main(){
   vec3 d=normalize(dir);
   float h=smoothstep(-.08,.42,d.y);
   vec3 horizon=mix(vec3(1.,.56,.29),vec3(.29,.39,.57),night);
   vec3 top=mix(vec3(.12,.32,.47),vec3(.012,.032,.1),night);
   vec3 c=mix(horizon,top,h);
   vec2 p=d.xy*vec2(6.,43.)+vec2(clock*.01,3.);
   float clouds=noise(p)*.57+noise(p*2.1)*.29+noise(p*4.1)*.14;
   c=mix(c,horizon,smoothstep(.37,.82,clouds)*.56*h);
   float r=distance(d,normalize(vec3(sx,.183-.31*night,-1.)));
   c+=vec3(1.,.51,.21)*exp(-9.*r)*(1.-night);
   c=mix(c,vec3(1.,.99,.84),1.-smoothstep(.035,.037,r));
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`,
    }),
    [0, 0, 0],
  );
  sky.castShadow = false;
  const iron = mat("#192327"),
    glass = plain("#203039"),
    lit = plain("#ffe2a6"),
    plaster = mat("#ecd2a5");
  const terracotta = surface("#b55933"),
    rail = mat("#39434a");
  const buildings = [
    "#844031",
    "#958474",
    "#a56940",
    "#d49c66",
    "#6c8584",
    "#bd7554",
  ].map((c) => mat(c));
  for (let row = 0; row < 4; row++) {
    const z = -6 - row * 9;
    for (let j = -5; j <= 5; j++) {
      const id = 78 * row + 13 * j;
      const x = 5.1 * j + (row % 2) * 2.54,
        y = rand(id + 3) * 3.5 - 3.6 + row * 0.25;
      const b = group(g, [x, y, z]);
      const paint = buildings[Math.floor(rand(56 + id) * 6)];
      box(b, [0, -5, 0], [5, 10, 4], paint);
      box(b, [0, 0, 1.88], [5, 0.45, 0.27], paint);
      box(b, [0, 0.245, 1.88], [5, 0.06, 0.35], plaster);
      if (rand(id) > 0.4) {
        cyl(b, [-1.24, 0.62, 0], 0.48, 1.24, iron);
        for (let d = 0; d < 4; d++)
          cyl(b, [-1.24, 0.24 + d * 0.32, 0], 0.51, 0.058, iron);
        cyl(b, [-1.24, 1.3, 0], 0.25, 0.12, iron, 0.47);
      }
      if (row > 1) continue;
      if (j % 2 === 0) {
        rod(b, [1.2, 0, 0.6], [1.2, 2.8, 0.6], 0.023, iron);
        for (const y of [2.42, 2.73])
          box(b, [1.2, y, 0.6], [1.26, 0.026, 0.04], iron);
      }
      for (let level = 0; level < 2; level++) {
        const h = -1.35 - level * 2.52;
        box(b, [0, h + 0.95, 2.15], [5.05, 0.125, 0.74], plaster);
        for (let w = -1; w <= 1; w++) {
          box(b, [1.5 * w, h, 2.035], [1.06, 1.55, 0.09], rail);
          box(
            b,
            [1.5 * w, h, 2.09],
            [0.91, 1.36, 0.04],
            rand(id + level + 9 * w) > 0.6 ? lit : glass,
          );
          box(b, [1.5 * w, h, 2.13], [0.05, 1.4, 0.045], iron);
        }
        if (row === 0) {
          box(b, [0, h - 0.98, 2.48], [5, 0.14, 1.06], paint);
          box(b, [0, h - 0.17, 2.99], [5, 0.055, 0.058], rail);
          for (let k = -8; k <= 8; k++)
            box(b, [0.29 * k, h - 0.57, 2.99], [0.028, 0.84, 0.04], iron);
        }
      }
    }
  }
  // Sandstone clock tower with a pierced lantern, cornices and ribbed cupola.
  const tower = group(g, [3.18, -0.1, -10]);
  tower.rotation.y = -0.32;
  box(tower, [0, -1.4, 0], [2.55, 8, 2.55], terracotta);
  for (let side = 0; side < 4; side++) {
    const wall = group(tower, [0, 0, 0]);
    wall.rotation.y = (side * pi) / 2;
    for (const x of [-1.13, 1.13])
      box(wall, [x, 0.67, 1.29], [0.145, 4, 0.11], plaster);
    for (const x of [-0.61, 0, 0.61]) {
      box(wall, [x, -0.79, 1.288], [0.32, 1.28, 0.035], iron);
      cyl(wall, [x, -0.15, 1.288], 0.16, 0.036, iron).rotation.x = pi / 2;
    }
    const face = group(wall, [0, 1.39, 1.34]);
    cyl(face, [0, 0, 0], 0.94, 0.135, iron).rotation.x = pi / 2;
    cyl(face, [0, 0, 0.08], 0.831, 0.04, plain("#ffe5b0")).rotation.x = pi / 2;
    for (let j = 0; j < 12; j++) {
      const mark = group(face, [0, 0, 0.118]);
      mark.rotation.z = (j * pi) / 6;
      box(mark, [0, 0.709, 0], [0.043, 0.14, 0.024], iron);
    }
    for (const h of [0, 1]) {
      const hand = group(face, [0, 0, 0.14 + h * 0.023]);
      box(
        hand,
        [0, h ? 0.29 : 0.19, 0],
        [h ? 0.043 : 0.067, h ? 0.64 : 0.46, 0.03],
        iron,
      );
      moves.push(({ local, u }) => {
        const hours = cycle
          ? 14 + 15 * u
          : window
            ? 6 + 8 * u
            : close
              ? 5.75 + u / 12
              : local < 1275
                ? 14.25
                : 6.25;
        hand.rotation.z = (-2 * pi * hours) / (h ? 1 : 12);
      });
    }
  }
  for (const y of [0.21, 2.49, 2.66, 3.98, 4.1]) {
    box(tower, [0, y, 0], [2.94, 0.125, 2.94], plaster);
    box(tower, [0, y - 0.088, 0], [2.77, 0.093, 2.77], terracotta);
  }
  for (let j = 0; j < 8; j++) {
    const x = 1.13 * Math.cos((j * pi) / 4),
      z = 1.13 * Math.sin((j * pi) / 4);
    cyl(tower, [x, 3.32, z], 0.093, 1.31, plaster, 0.13);
    cyl(tower, [x, 3.87, z], 0.19, 0.21, plaster, 0.11);
  }
  mesh(
    tower,
    new T.LatheGeometry(
      [
        [1.32, 4.14],
        [1.22, 4.27],
        [1.23, 4.55],
        [1.15, 4.88],
        [0.95, 5.19],
        [0.61, 5.43],
        [0.18, 5.65],
        [0, 5.82],
      ].map((p) => new T.Vector2(...p)),
      40,
    ),
    terracotta,
    [0, 0, 0],
  );
  ball(tower, [0, 5.82, 0], [0.13, 0.18, 0.13], plaster);
  cyl(tower, [0, 6.08, 0], 0.008, 0.64, iron, 0.044);
  for (const z of [-1.6, -1.55]) {
    const h = z === -1.6 ? 0 : 0.17;
    tube(
      g,
      [
        [-10, 3.6 + h, z],
        [0.4, 0.17 + h, z],
        [11, 1.56 + h, z],
      ],
      0.014,
      iron,
    );
  }
  const birds = group(g, [0, 0, -16]);
  for (let i = 0; i < 8; i++) {
    const b = group(birds, [rand(i) * 7, rand(i + 2) * 1.9, rand(i + 1) * 3]);
    for (const d of [-1, 1]) {
      const wing = group(b, [0, 0, 0]);
      ball(wing, [0.174 * d, 0, 0], [0.21, 0.026, 0.076], iron);
      moves.push(({ sec }) => {
        wing.rotation.z = d * (0.21 + 0.34 * Math.sin(sec * 6.9 + i));
      });
    }
  }
  if (window) balcony(s);
  if (cycle) {
    tower.visible = false;
    for (let i = 0; i < 8; i++) {
      const block = group(g, [(i - 3.5) * 5, rand(i + 50) * 4.2, -20]);
      box(block, [0, -5, 0], [4.4, 10, 4], buildings[i % 6]);
      box(block, [0, 0.39, 0], [2.4, 0.83, 2.6], rail);
      for (let k = 0; k < 5; k++)
        for (let j = -2; j <= 2; j++) {
          box(
            block,
            [j * 0.78, -0.8 - k * 1.6, 2.04],
            [0.49, 0.88, 0.07],
            rand(j + 57 * k + 7 * i) > 0.57 ? lit : glass,
          );
        }
    }
    const moon = plain("#d6e5ff");
    moon.fog = false;
    const orb = ball(g, [15, 7.6, -42], [1.14, 1.14, 1.14], moon);
    moves.push(({ u }) => {
      orb.position.y = -6 + 16 * ease((u - 0.47) / 0.53);
    });
  }
  moves.push(({ u, local, sec, p }) => {
    const night = cycle
      ? ease((p - 0.21) / 0.58)
      : window
        ? 1 - ease((p - 0.27) / 0.55)
        : close
          ? 0.84
          : local >= 1275
            ? 1
            : 0;
    uniforms.night.value = night;
    uniforms.clock.value = sec;
    fog.color.set("#f5c496").lerp(new T.Color("#8398bb"), night);
    fog.density = (close ? 0.027 : 0.039) + night * 0.008;
    lit.color.set("#473d37").lerp(new T.Color("#ffc06e"), night);
    hemi.color.set("#cfdeee").lerp(new T.Color("#7ea0d0"), night);
    sun.color.set("#ffd497").lerp(new T.Color("#a8bfff"), night);
    hemi.intensity = 1.61 - night * 0.91;
    sun.intensity = 3.6 - night * 3.25;
    birds.position.set(-9 + p * 13, 4.7 + 0.3 * Math.sin(sec * 0.8), -17);
    if (close)
      aim([0.71 + u, 1.06 + u * 0.55, -3.3 - 0.41 * u], [2.02, 1.45, -9], 36);
    else if (cycle) aim([1 + u * 2.2, 1.3 + u * 1.1, 4.51], [0, 1.92, -13], 36);
    else if (window)
      aim(
        [-0.73 + 1.13 * u, 0.67 + 0.24 * u, 6.48 - 0.6 * u],
        [0.12, 1.24, -2],
        40,
      );
    else
      aim([-0.65 + u * 1.3, 1.15 + 0.23 * u, 7.9 - 0.8 * u], [0, 1.4, -9], 32);
  });
}

function balcony(s: Stage) {
  const g = group(s.world, [0, 0, 2.62]),
    wood = surface("#422c1f", "wood"),
    iron = mat("#212b32");
  box(g, [0, -0.38, 0], [9, 0.22, 0.72], wood);
  for (const x of [-2.72, 2.72]) box(g, [x, 1.9, 0], [0.18, 5, 0.24], wood);
  for (const y of [0.23, 0.34]) box(g, [0, y, -0.24], [6, 0.035, 0.036], iron);
  for (let j = -10; j <= 10; j++)
    box(g, [j * 0.28, 0, -0.24], [0.023, 0.65, 0.023], iron);
  for (let i = 0; i < 3; i++) {
    const plant = group(g, [i ? 2.01 - i * 0.44 : -2.09, -0.27, 0.02]);
    plant.scale.setScalar([1.19, 0.92, 0.61][i]);
    shadow(plant, [0, 0.006, 0.02], 0.75, 0.47);
    cyl(plant, [0, 0.225, 0], 0.25, 0.45, "#a44525", 0.163);
    cyl(plant, [0, 0.412, 0], 0.27, 0.078, "#b25431");
    cyl(plant, [0, 0.461, 0], 0.221, 0.012, "#33211b");
    if (i === 1)
      for (let j = 0; j < 4; j++) {
        const flower = group(plant, [0, 0.46, 0]);
        const h = 1.32 + 0.28 * rand(j * 4);
        rod(flower, [0, 0, 0], [0, h, 0], 0.014, "#476630");
        for (let r = 0; r < 17; r++) {
          const a = r * 2.4,
            t = Math.sqrt(r / 17) * 0.107;
          ball(
            flower,
            [t * Math.cos(a), h + 0.035 * Math.cos(r * 3), t * Math.sin(a)],
            [0.061, 0.077, 0.055],
            r % 2 ? "#ff9811" : "#ffc22a",
          );
        }
        s.moves.push(({ sec }) => {
          flower.rotation.z = (j - 1.5) * 0.211 + 0.035 * Math.sin(sec * 2 + j);
        });
      }
    for (let k = 0; k < 19; k++) {
      const stem = group(plant, [0, 0.46, 0]);
      const h = 0.32 + rand(k + 21) * 0.64;
      const leaf = ball(
        stem,
        [0, h * 0.52, 0],
        [0.081, 0.53 * h, 0.022],
        k % 2 ? "#587132" : "#2e5c37",
      );
      leaf.rotation.y = rand(k) * pi;
      stem.rotation.y = k * 2.4;
      s.moves.push(({ sec }) => {
        stem.rotation.z = rand(37 + k) * 1.3 + 0.05 * Math.sin(sec * 2 + k);
      });
    }
  }
}
