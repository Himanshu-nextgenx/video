import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { Clock } from "./time";
export type P = [number, number, number];
export const v = (p: P) => new T.Vector3(...p);
export const rand = (n: number) => {
  let a = Math.sin(n * 81.139 + 123.45) * 43758.5453;
  return a - Math.floor(a);
};
export type Paint = string | T.Material;
export const mat = (
  color: string,
  opts: T.MeshStandardMaterialParameters = {},
) => new T.MeshStandardMaterial({ color, roughness: 0.82, ...opts });
export function put<O extends T.Object3D>(parent: T.Object3D, o: O, p: P) {
  o.position.set(...p);
  parent.add(o);
  return o;
}
export const group = (g: T.Object3D, p: P) => put(g, new T.Group(), p);
export function mesh(g: T.Object3D, geo: T.BufferGeometry, c: Paint, p: P) {
  const o = put(g, new T.Mesh(geo, typeof c === "string" ? mat(c) : c), p);
  o.receiveShadow = true;
  o.castShadow = true;
  return o;
}
export const box = (g: T.Object3D, p: P, d: P, c: Paint, r = 0) =>
  mesh(
    g,
    r ? new RoundedBoxGeometry(...d, 3, r) : new T.BoxGeometry(...d),
    c,
    p,
  );
export const ball = (g: T.Object3D, p: P, d: P, c: Paint) => {
  const o = mesh(g, new T.SphereGeometry(1, 28, 18), c, p);
  o.scale.set(...d);
  return o;
};
export const cyl = (
  g: T.Object3D,
  p: P,
  r: number,
  h: number,
  c: Paint,
  r2 = r,
) => mesh(g, new T.CylinderGeometry(r, r2, h, 20), c, p);
export function rod(g: T.Object3D, a: P, b: P, r: number, c: Paint) {
  const delta = v(b).sub(v(a));
  const o = cyl(g, v(a).lerp(v(b), 0.5).toArray(), r, delta.length(), c);
  o.quaternion.setFromUnitVectors(v([0, 1, 0]), delta.normalize());
  return o;
}
export const tube = (g: T.Object3D, path: P[], r: number, c: Paint) =>
  mesh(
    g,
    new T.TubeGeometry(new T.CatmullRomCurve3(path.map(v)), 32, r, 10),
    c,
    [0, 0, 0],
  );
export function texture(
  draw: (ctx: CanvasRenderingContext2D, n: number) => void,
  n = 256,
) {
  const el = document.createElement("canvas");
  el.width = el.height = n;
  draw(el.getContext("2d")!, n);
  const tex = new T.CanvasTexture(el);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
export function surface(color: string, mode = "stone", x = 2, y = 2) {
  const map = texture((c, n) => {
    c.fillStyle = "#eee";
    c.fillRect(0, 0, n, n);
    for (let i = 0; i < 6000; i++) {
      c.fillStyle = "rgba(40,21,14," + rand(i) * 0.23 + ")";
      c.fillRect(
        rand(2 * i) * n,
        rand(2 * i + 1) * n,
        mode === "wood" ? 40 * rand(i) : 1.8,
        1,
      );
    }
    if (mode === "knit")
      for (let j = -1; j <= 24; j++)
        for (let i = 0; i <= 16; i++) {
          const a = i * 16,
            b = j * 11;
          c.lineCap = "round";
          for (let d of [-1, 1])
            for (let k = 0; k < 3; k++) {
              c.strokeStyle = ["#655145", "#c39762", "#fff6dc"][k];
              c.lineWidth = [9, 7, 4][k];
              c.beginPath();
              c.moveTo(a + d, b + 7 - k);
              c.lineTo(a + d * 6, b - 2 - k);
              c.stroke();
            }
        }
  });
  map.repeat.set(x, y);
  return mat(color, {
    map,
    bumpMap: map,
    bumpScale: mode === "knit" ? 0.003 : 0.0015,
  });
}
export function haze() {
  return texture((c, n) => {
    const grad = c.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    grad.addColorStop(0, "white");
    grad.addColorStop(0.45, "#ffffff66");
    grad.addColorStop(1, "#ffffff00");
    c.fillStyle = grad;
    c.fillRect(0, 0, n, n);
  }, 128);
}
export function shadow(g: T.Object3D, p: P, w: number, h: number) {
  const o = mesh(
    g,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({
      map: haze(),
      transparent: true,
      color: "#120e09",
      opacity: 0.75,
      depthWrite: false,
    }),
    p,
  );
  o.rotation.x = -Math.PI / 2;
  o.castShadow = false;
}
export function set() {
  const world = new T.Scene(),
    cam = new T.PerspectiveCamera(40, 16 / 9, 0.025, 250);
  const moves: ((a: Clock) => void)[] = [];
  function aim(p: P, target: P, fov: number) {
    cam.position.set(...p);
    cam.lookAt(...target);
    cam.fov = fov;
    cam.updateProjectionMatrix();
  }
  function light(cold = false, pos: P = [4, 5, -3], size = 4) {
    const hemi = put(
      world,
      new T.HemisphereLight(
        cold ? "#c8e3ff" : "#e2ecff",
        cold ? "#607892" : "#d9ad8c",
        cold ? 1.3 : 1.66,
      ),
      [0, 4, 0],
    );
    const sun = put(
      world,
      new T.DirectionalLight(cold ? "#badaff" : "#ffdfaa", cold ? 1.3 : 3),
      pos,
    );
    sun.castShadow = true;
    Object.assign(sun.shadow.camera, {
      left: -size,
      right: size,
      bottom: -size,
      top: size,
      near: 0.1,
      far: 50,
    });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.mapSize.set(768, 768);
    sun.shadow.bias = -0.00025;
    sun.shadow.normalBias = 0.002;
    sun.shadow.radius = 2;
    return { hemi, sun };
  }
  function sky(low: string, high: string, density: number) {
    world.background = new T.Color(low);
    world.fog = new T.FogExp2(low, density);
    const dome = mesh(
      world,
      new T.SphereGeometry(150, 32, 32),
      new T.ShaderMaterial({
        side: T.BackSide,
        uniforms: {
          lo: { value: new T.Color(low) },
          hi: { value: new T.Color(high) },
        },
        vertexShader:
          "varying float y; void main(){y=position.y/150.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: `uniform vec3 lo,hi; varying float y; void main(){gl_FragColor=vec4(mix(lo,hi,smoothstep(-.06,.45,y)),1.);
 #include <colorspace_fragment>
 }`,
      }),
      [0, 0, 0],
    );
    dome.castShadow = false;
  }
  return { world, cam, aim, light, sky, moves };
}
export type Stage = ReturnType<typeof set>;
