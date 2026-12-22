import * as T from "three";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  type Stage,
  type P,
  v,
  group,
  put,
  box,
  cyl,
  rod,
  ball,
  shadow,
  mat,
  surface,
  texture,
  mesh,
  tube,
} from "./stage";
import { type Clock, ease } from "./time";
import { WheatField } from "./land";

function rig(s: Stage, data: GLTF, pos: P, turn: number, walk = false) {
  const root = put(s.world, clone(data.scene), pos);
  root.rotation.y = turn;
  const mixer = new T.AnimationMixer(root);
  const clip = data.animations.find(
    (c) => c.name === (walk ? "Walk" : "Idle"),
  )!;
  mixer.clipAction(clip).play();
  root.traverse((o: any) => {
    if (o.isMesh) {
      o.castShadow = o.receiveShadow = true;
      o.material = o.material.clone();
      if (o.material.name.includes("Hair")) o.material.color.set("#241409");
      if (o.material.name.includes("Navy")) o.material.color.set("#485567");
    }
  });
  const bone = (n: string) => root.getObjectByName(n)!;
  const ground = shadow(s.world, [pos[0], 0.005, pos[2]], 0.92, 0.63);
  const pose = (time: number, look: number) => {
    mixer.setTime(time);
    bone("Head").rotation.x += look;
    root.updateMatrixWorld(true);
  };
  // Analytic two-link arm in world space. Keep the elbow below and outside the wrist.
  const reach = (side: string, target: P) => {
    const upper = bone("UpperArm_" + side),
      lower = bone("LowerArm_" + side),
      hand = bone("Hand_" + side);
    const start = upper.getWorldPosition(new T.Vector3()),
      end = v(target);
    const axis = end.clone().sub(start),
      d = Math.max(
        0.06,
        Math.min(
          axis.length(),
          lower.position.length() + hand.position.length() - 0.001,
        ),
      );
    axis.normalize();
    const dist =
      (lower.position.lengthSq() - hand.position.lengthSq() + d * d) / (2 * d);
    const down = new T.Vector3(
      side === "L" ? 0.43 : -0.43,
      -1,
      0,
    ).applyQuaternion(root.quaternion);
    const elbow = start
      .clone()
      .addScaledVector(axis, dist)
      .addScaledVector(
        down.addScaledVector(axis, -down.dot(axis)).normalize(),
        Math.sqrt(Math.max(0, lower.position.lengthSq() - dist * dist)),
      );
    function align(parent: T.Object3D, child: T.Object3D, to: T.Vector3) {
      const aim = parent
        .parent!.worldToLocal(to.clone())
        .sub(parent.position)
        .normalize();
      parent.quaternion.setFromUnitVectors(
        child.position.clone().normalize(),
        aim,
      );
      parent.updateMatrixWorld(true);
    }
    align(upper, lower, elbow);
    align(lower, hand, end);
  };
  return { root, pose, reach, bone };
}
function bundle(parent: T.Object3D) {
  const knit = surface("#efaa39", "knit", 4, 2),
    g = group(parent, [0, 0, 0]);
  for (let i = 0; i < 2; i++)
    box(g, [0, 0.054 * i, 0], [0.362, 0.068, 0.243], knit, 0.031).rotation.y =
      0.046 * i;
  box(g, [-0.026, 0.109, 0.038], [0.292, 0.063, 0.091], knit, 0.03).rotation.y =
    -0.24;
  return g;
}
function room(s: Stage) {
  s.sky("#dabfa3", "#638aa2", 0.048);
  s.light(false, [-3.45, 4.5, -1.7]);
  const g = s.world,
    wood = surface("#70452c", "wood", 2, 6);
  box(g, [0, -0.06, 0], [10, 0.112, 10], wood);
  box(g, [1.72, 1.5, -1.86], [4.5, 3, 0.16], surface("#b8a88e"));
  for (const x of [-2.6, -1.6, -0.59])
    box(g, [x, 1.5, -1.82], [0.062, 3, 0.08], wood);
  for (const y of [0.74, 2.25])
    box(g, [-1.6, y, -1.82], [2, 0.061, 0.08], wood);
  box(g, [-1.6, 0.35, -1.83], [2, 0.7, 0.18], "#8d7257");
  for (let j = 0; j < 8; j++)
    box(
      g,
      [-4 + j * 0.57, 0.13, -4],
      [0.5, 0.98 + (j % 3) * 0.32, 0.6],
      "#aa7c5c",
    );
  const cupboard = group(g, [0.69, 0, -1.54]);
  box(cupboard, [0, 1, 0], [1.45, 2.05, 0.48], wood, 0.021);
  for (let x of [-0.355, 0.355]) {
    box(cupboard, [x, 1, 0.256], [0.684, 1.98, 0.045], wood, 0.009);
    rod(
      cupboard,
      [0.15 * x, 0.92, 0.316],
      [0.15 * x, 1.18, 0.316],
      0.013,
      "#c59154",
    );
  }
}
export function cast(s: Stage, a: Clock, data: GLTF[]) {
  const g = s.world,
    k = a.action;
  if (k === "farmer") {
    WheatField(s, a);
    const man = rig(s, data[0], [0.075, 0, -0.35], -0.28);
    const wrap = group(man.bone("Head"), [0, 0.16, 0]);
    for (let i = 0; i < 4; i++)
      ball(
        wrap,
        [0, 0.021 * i, 0],
        [0.121 - i * 0.005, 0.054, 0.142 - i * 0.005],
        "#e7dcc5",
      ).rotation.z = i % 2 ? 0.19 : -0.15;
    s.moves.push(({ t, u }) => {
      man.pose(t / 30, 0.5 - 0.52 * u);
      man.reach("L", [0.184, 1.042 + 0.09 * u, 0.035]);
      s.aim([0.84 - 0.23 * u, 1.31, 2.146], [0.085, 1.306, -0.2], 33);
    });
    return;
  }
  room(s);
  if (k === "analyst") {
    const worker = rig(s, data[0], [0, 0, -0.48], 0.12);
    const desk = group(g, [0, 1, 0]);
    box(
      desk,
      [0, 0, 0.3],
      [2.46, 0.095, 0.78],
      surface("#88542f", "wood"),
      0.02,
    );
    for (let x of [-1, 1])
      box(desk, [x, -0.52, 0.26], [0.081, 1, 0.623], "#463428");
    for (let j = 0; j < 7; j++)
      box(
        desk,
        [0.1, 0.05 + j * 0.003, 0.274],
        [0.42, 0.003, 0.28],
        "#f4ecd4",
      ).rotation.y = j * 0.03;
    const screen = group(desk, [-0.464, 0.363, 0.32]);
    screen.rotation.y = 0.32;
    box(screen, [0, 0, 0], [0.67, 0.42, 0.05], "#242833", 0.023);
    rod(screen, [0, -0.36, 0], [0, -0.163, 0], 0.024, "#383e47");
    const pencil = group(g, [0, 0, 0]);
    rod(pencil, [0, 0, 0], [0.067, 0.167, 0], 0.006, "#ebaf20");
    s.moves.push(({ t, u }) => {
      worker.pose(t / 30, 0.38);
      const x = 0.08 + 0.122 * u;
      pencil.position.set(x, 1.074, 0.215 + 0.008 * Math.sin(t * 0.23));
      worker.reach("L", [x + 0.047, 1.18, 0.068]);
      s.aim([0.84 - 0.36 * u, 1.59, 1.95], [0, 1.32, -0.16], 32);
    });
    return;
  }
  if (k === "carry") {
    const man = rig(s, data[0], [-0.9, 0, 0.21], Math.PI * 0.5, true),
      wool = bundle(g);
    s.moves.push(({ t, p }) => {
      man.root.position.x = -1.3 + 2.6 * p;
      man.pose(t / 30, 0.125);
      wool.position.copy(man.bone("Hand_R").getWorldPosition(new T.Vector3()));
      wool.position.y -= 0.156;
      wool.rotation.set(0.3, 0.22, 1.19 + 0.13 * Math.sin(t * 0.16));
      s.aim(
        [man.root.position.x + 0.78, 1.042, 2.55],
        [man.root.position.x, 0.946, 0.1],
        39,
      );
    });
    return;
  }
  if (k === "phone") {
    const man = rig(s, data[0], [0, 0, 0], 0);
    const phone = group(g, [-0.157, 1.34, 0.399]);
    box(phone, [0, 0, 0], [0.084, 0.168, 0.011], "#151719", 0.005);
    const map = texture((c, n) => {
      c.fillStyle = "#13283a";
      c.fillRect(0, 0, n, n);
      c.scale(1, 0.5);
      c.fillStyle = "#92d2eb";
      c.font = "bold 32px sans-serif";
      c.fillText("Delhi", 24, 93);
      c.fillStyle = "#fff";
      c.font = "22px sans-serif";
      c.fillText("20 Dec 2026", 24, 152);
      c.fillText("MAX", 24, 253);
      c.font = "bold 64px sans-serif";
      c.fillText("23.6°", 23, 332);
      c.font = "19px sans-serif";
      c.fillText("Safdarjung", 24, 431);
    }, 256);
    const screen = box(
      phone,
      [0, 0, -0.006],
      [0.078, 0.157, 0.001],
      new T.MeshBasicMaterial({ map }),
    );
    phone.rotation.x = 0.18;
    s.moves.push(({ t, u }) => {
      man.pose(t / 30, 0.39);
      phone.position.y = 1.318 + 0.067 * u;
      screen.visible = t > 8;
      man.reach("R", [-0.219, phone.position.y - 0.076, 0.429]);
      s.aim(
        [-0.364, 1.567, -0.346 + 0.254 * u],
        [-0.16, phone.position.y, 0.387],
        29 - 5 * u,
      );
    });
    return;
  }
  const give = k === "handoff";
  const mother = rig(s, data[0], [-0.502, 0, 0], 1.23),
    son = give ? rig(s, data[1], [0.516, 0, 0], -1.234) : null;
  const cloth = bundle(g);
  s.moves.push(({ t, u }) => {
    mother.pose(t / 30, 0.21);
    son?.pose(t / 30, 0.28);
    const x = give ? -0.131 + 0.26 * u : -0.236 + 0.053 * u,
      y = 1.156 + 0.048 * Math.sin(Math.PI * u);
    cloth.position.set(x, y, 0.136);
    for (const side of ["R", "L"]) {
      const z = side === "R" ? 0.226 : 0.049;
      mother.reach(side, [
        x - 0.154 - 0.175 * ease((u - 0.68) / 0.32),
        y - 0.051,
        z,
      ]);
      son?.reach(side, [
        x + 0.158 + 0.143 * (1 - ease(u / 0.35)),
        y - 0.056,
        0.27 - z,
      ]);
    }
    s.aim(
      [-0.39 + 0.46 * u, 1.421, 2.47 - 0.51 * u],
      [give ? 0 : -0.36, 1.338, 0.033],
      32,
    );
  });
}
