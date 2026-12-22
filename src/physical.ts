import * as T from "three";
import {
  box,
  cyl,
  group,
  texture,
  mat,
  tube,
  rod,
  surface,
  mesh,
  ball,
  put,
  type Stage,
  type P,
} from "./stage";
import { type Clock } from "./time";
import heights from "./heights.json";
import { City } from "./city";
export function Physical(s: Stage, a: Clock) {
  const { world: g, light, sky, moves, aim } = s;
  if (a.action === "cycle") {
    return City(s, a);
  }
  if (a.action === "calendar") {
    light();
    sky("#b49572", "#72522c", 0.11);
    box(g, [0, -0.1, 0], [8, 0.17, 5], surface("#744325", "wood"));
    const page = (year: number) => {
      const map = texture((c, n) => {
        c.fillStyle = "#f2efe6";
        c.fillRect(0, 0, n, n);
        c.fillStyle = "#8a3924";
        c.fillRect(0, 0, n, 108);
        c.textAlign = "center";
        c.fillStyle = "white";
        c.font = "bold 56px sans-serif";
        c.fillText("DEC  " + year, 256, 77);
        c.fillStyle = "#172733";
        c.font = "bold 296px sans-serif";
        c.fillText("20", 256, 379);
        c.font = "34px sans-serif";
        c.fillText("SAFDARJUNG", 256, 464);
      }, 512);
      return mat("white", { map, side: T.FrontSide });
    };
    const cal = group(g, [0, 1.267, 0]);
    box(cal, [0, -0.606, -0.051], [1.259, 1.257, 0.1], "#92462d", 0.021);
    mesh(cal, new T.PlaneGeometry(1.21, 1.21), page(2026), [0, -0.606, 0.006]);
    for (let x = -0.51; x < 0.6; x += 0.171)
      mesh(cal, new T.TorusGeometry(0.079, 0.012, 10, 28), "#433f3b", [
        x,
        0,
        0,
      ]).rotation.y = Math.PI / 2;
    const flip = group(cal, [0, 0, 0.014]);
    mesh(flip, new T.PlaneGeometry(1.21, 1.21), page(2025), [0, -0.606, 0]);
    moves.push(({ u }) => {
      flip.rotation.x = -Math.PI * u;
      aim([0.63 - 0.38 * u, 1.12, 2.61], [0, 0.657, 0], 33);
    });
    return;
  }
  sky("#c6d6d6", "#396f90", 0.043);
  light();
  const steel = mat("#babfc4", { roughness: 0.37, metalness: 0.38 });
  box(g, [0, -0.08, 0], [45, 0.16, 44], "#889467");
  cyl(g, [0, 1.89, 0], 0.046, 3.78, steel);
  const rotor = group(g, [0, 3.77, 0]);
  cyl(rotor, [0, 0, 0], 0.093, 0.209, "#222b32");
  for (let i = 0; i < 3; i++) {
    const arm = group(rotor, [0, 0, 0]);
    arm.rotation.y = i * 2.094;
    rod(arm, [0, 0, 0], [0.415, 0, 0], 0.019, steel);
    mesh(
      arm,
      new T.SphereGeometry(0.118, 22, 12, 0, Math.PI),
      mat("#303941", { side: T.FrontSide }),
      [0.429, 0, 0],
    );
  }
  const vane = group(g, [0, 3.16, 0]);
  rod(vane, [-0.57, 0, 0], [0.66, 0, 0], 0.024, steel);
  box(vane, [0.52, 0.042, 0], [0.31, 0.23, 0.016], "#ab4927");
  for (let j = 0; j < 10; j++)
    box(g, [1.33, 1.41 + j * 0.068, -1], [1.13, 0.034, 0.765], "#ebede5");
  for (let x of [0.87, 1.79]) box(g, [x, 0.75, -1], [0.07, 1.5, 0.07], steel);
  moves.push(({ t, u, action }) => {
    rotor.rotation.y = t * 0.089;
    vane.rotation.y = 0.44 + Math.sin(t * 0.036) * 0.35 + u;
    aim(
      [1.43 - u, 3.19, action === "station" ? 4.3 - 1.04 * u : 2.67],
      [0, 3.29, 0],
      34,
    );
  });
}
export function Terrain(s: Stage, a: Clock, map: T.Texture) {
  const { world: g, light, sky, moves, aim } = s;
  sky("#bcced1", "#627e9d", 0.018);
  light(false, [-4, 5, -4], 15);
  const grid = new T.PlaneGeometry(20.5, 15, 192, 120);
  grid.rotateX(-Math.PI / 2);
  const v = grid.attributes.position;
  for (let j = 0; j < v.count; j++) {
    const lon = 65 + (j % 193) / 8,
      lat = 39 - Math.floor(j / 193) / 8;
    v.setY(j, heights[j] * 0.00033);
    grid.attributes.uv.setXY(j, (180 + lon) / 360, (90 + lat) / 180);
  }
  grid.computeVertexNormals();
  mesh(g, grid, mat("white", { map }), [0, 0, 0]);
  if (a.action === "nw") {
    // Landscape only. The narration describes a regional forecast, not a probability field.
    moves.push(({ u }) =>
      aim(
        [-3.94 + 2.2 * u, 5.8 - 1.1 * u, 6.94 - 2.02 * u],
        [-3.1, 1.1, -0.04],
        48,
      ),
    );
    return;
  }
  const point = (lon: number, lat: number): P => [
    ((lon - 77) * 20.5) / 24,
    heights[Math.round((39 - lat) * 8) * 193 + Math.round((lon - 65) * 8)] *
      0.00033 +
      0.093,
    31.5 - lat,
  ];
  const cities = [
    [77.21, 28.61],
    [76.21, 29.55],
    [75.3, 31.1],
    [73.6, 26.69],
  ];
  for (let i = 0; i < cities.length; i++)
    ball(
      g,
      point(cities[i][0], cities[i][1]),
      [0.096, 0.096, 0.096],
      new T.MeshBasicMaterial({ color: i ? "#ffae56" : "#fff" }),
    );
  const flow = tube(
    g,
    [
      [-8, 0.83, 1.1],
      [-5, 0.69, 1],
      [-2, 0.51, 0.5],
      [0, 1.42, -0.41],
      [2, 3.35, -2.6],
      [4, 4, -3],
    ],
    0.045,
    new T.MeshBasicMaterial({ color: "#e4f7ff" }),
  );
  moves.push(({ action, u }) => {
    flow.visible = action === "himalayaDEM";
    flow.geometry.setDrawRange(0, Math.floor(u * 320) * 6);
    if (flow.visible)
      aim([-5 + u * 3, 7.1 - 3.2 * u, 9.9 - 2 * u], [0, 1, -1.5], 41);
    else aim([0, 8.3 + 2.53 * u, 5.7], [-1.37, 0.13, 1.9], 44);
  });
}
export const labels = [
  ["Delhi", 77.21, 28.61],
  ["Haryana", 76.21, 29.55],
  ["Punjab", 75.3, 31.1],
  ["Rajasthan", 73.6, 26.69],
] as const;
export function projected(a: Clock) {
  const cam = new T.PerspectiveCamera(44, 16 / 9, 0.025, 250);
  cam.position.set(0, 8.3 + 2.53 * a.u, 5.7);
  cam.lookAt(-1.37, 0.13, 1.9);
  cam.updateMatrixWorld();
  return labels.map(([name, lon, lat], i) => {
    const p = new T.Vector3(
      ((lon - 77) * 20.5) / 24,
      heights[Math.round((39 - lat) * 8) * 193 + Math.round((lon - 65) * 8)] *
        0.00033 +
        0.093,
      31.5 - lat,
    ).project(cam);
    const x = 960 * (1 + p.x),
      y = 540 * (1 - p.y);
    return { name, x, y, left: x + (i === 0 ? 38 : -241), top: y - 35 };
  });
}
