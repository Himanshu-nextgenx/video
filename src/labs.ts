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
export function EarthLab(s: Stage, a: Clock, map: T.Texture) {
  const { world: g, sky, aim, moves, light } = s;
  const k = a.action,
    torch = ["torch", "ellipse"].includes(k),
    desk = ["globe", "school", "tilt"].includes(k);
  const { sun, hemi } = light(false, [-5, 2, 3]);
  if (desk || torch) {
    sky("#66513c", "#413a34", 0.11);
    box(g, [0, -0.1, 0], [12, 0.18, 9], surface("#945328", "wood", 4, 12));
    for (let i = 0; i < 30; i++)
      box(
        g,
        [rand(i) * 6 - 3, 0, rand(i + 50) * 2],
        [rand(2 * i) * 0.3, 0.001, 0.006],
        "#49261a",
      ).rotation.y = rand(i + 88);
    box(g, [0, 2, -1.6], [11, 6, 0.12], surface("#91856b"));
    for (let i = 0; i < 3; i++)
      box(
        g,
        [-1, 0.1 + 0.2 * i, -0.71],
        [1.32, 0.19, 0.92],
        ["#38524d", "#7a4228", "#a47c3c"][i],
        0.04,
      ).rotation.y = i * 0.124;
    rod(g, [0.32, 0.04, 0.91], [1.79, 0.04, 0.51], 0.04, "#f5ae3d");
    if (torch) {
      hemi.intensity = 0.32;
      sun.intensity = 0.22;
      const pivot = group(g, [0.66, 1.22, -1.52]);
      cyl(pivot, [0, 0, 2.51], 0.121, 0.76, "#20252a").rotation.x = Math.PI / 2;
      cyl(pivot, [0, 0, 2.1], 0.226, 0.26, "#577072", 0.134).rotation.x =
        -Math.PI / 2;
      cyl(
        pivot,
        [0, 0, 1.958],
        0.21,
        0.028,
        new T.MeshBasicMaterial({ color: "#fff4bc" }),
      ).rotation.x = Math.PI / 2;
      const lamp = put(
        pivot,
        new T.SpotLight("#ffebb4", 49, 5, 0.283, 0.17, 2),
        [0, 0, 1.91],
      );
      lamp.target = pivot;
      const cone = mesh(
        pivot,
        new T.CylinderGeometry(0.19, 0.53, 1.88, 36, 1, true),
        new T.MeshBasicMaterial({
          color: "#ffefaf",
          transparent: true,
          opacity: 0.072,
          depthWrite: false,
          side: T.DoubleSide,
        }),
        [0, 0, 0.958],
      );
      cone.rotation.x = Math.PI / 2;
      moves.push(({ u, action }) => {
        pivot.rotation.y = action === "torch" ? 0 : -0.93 * u;
        aim([2.33, 1.79, 3.72], [0.24, 1.22, -0.7], 34);
      });
      return;
    }
  } else {
    g.background = new T.Color("#0a1522");
    hemi.intensity = 0.24;
    sun.intensity = 4.6;
    sun.position.set(-7, 0, 3);
    sun.castShadow = false;
  }
  const root = group(g, [0, 1.42, 0]),
    axis = group(root, [0, 0, 0]);
  axis.rotation.z = (-23.5 * Math.PI) / 180;
  const globe = mesh(
    axis,
    new T.SphereGeometry(1, 84, 60),
    mat("#ffffff", { map }),
    [0, 0, 0],
  );
  if (desk || ["winter", "orbit", "terminator"].includes(k)) {
    rod(axis, [0, -1.28, 0], [0, 1.32, 0], 0.017, "#e8aa52");
    if (desk) {
      mesh(
        axis,
        new T.TorusGeometry(1.12, 0.026, 10, 90),
        mat("#c8984a", { metalness: 0.33 }),
        [0, 0, 0],
      );
      cyl(g, [0, 0.088, 0], 0.56, 0.17, "#42291b", 0.65);
      cyl(g, [0, 0.231, 0], 0.131, 0.24, "#d09449");
      rod(g, [0, 0.31, 0], [-0.471, 0.353, 0], 0.046, "#b0874f");
      shadow(g, [0, 0.002, 0], 2, 1.63);
    }
  }
  const atm = mesh(
    axis,
    new T.SphereGeometry(1.019, 64, 48),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `varying float r;void main(){vec4 p=modelViewMatrix*vec4(position,1.);r=pow(1.-max(0.,dot(normalize(normalMatrix*normal),normalize(-p.xyz))),3.);gl_Position=projectionMatrix*p;}`,
      fragmentShader:
        "varying float r;void main(){gl_FragColor=vec4(.39,.75,1.,r*.84);}",
    }),
    [0, 0, 0],
  );
  atm.castShadow = false;
  moves.push(({ u, action, local, sec }) => {
    let lon = 77;
    if (action === "east") lon += 104 * u;
    if (action === "ocean") lon = 181 + 28 * u;
    if (action === "tele") lon = 209 - 125 * u;
    globe.rotation.y =
      -Math.PI / 2 -
      (lon * Math.PI) / 180 +
      (desk ? 0.24 * Math.sin(sec * 0.7) : 0);
    aim(
      [
        desk ? -0.82 + 0.65 * u : 0,
        desk ? 1.99 : 1.65,
        action === "india" ? 4.15 - 2.33 * u : desk ? 4.7 - 0.54 * u : 4.18,
      ],
      [-0.62, 1.43, 0],
      desk ? 37 : 36,
    );
    if (action === "india")
      aim([-0.02, 1.8, 4.15 - 2.29 * u], [0, 1.79, 0.2], 35);
    if (action === "orbit") {
      const r = u * 2 * Math.PI;
      root.position.set(1.52 * Math.cos(r), 1.42, 1.52 * Math.sin(r));
      root.scale.setScalar(0.52);
      sun.position.set(0, 1.42, 0);
      sun.target = root;
      aim([0, 3.7, 5.66], [0, 1.42, 0], 35);
    }
  });
  if (k === "orbit") {
    ball(
      g,
      [0, 1.42, 0],
      [0.33, 0.33, 0.33],
      new T.MeshBasicMaterial({ color: "#ffcd75" }),
    );
    mesh(
      g,
      new T.TorusGeometry(1.52, 0.004, 8, 128),
      new T.MeshBasicMaterial({ color: "#687686" }),
      [0, 1.42, 0],
    ).rotation.x = Math.PI / 2;
  }
}
function cumulus(g: T.Object3D, p: P) {
  const cl = group(g, p);
  for (let i = 0; i < 13; i++)
    ball(
      cl,
      [rand(i) * 2.8 - 1.4, rand(i + 8) * 0.38, rand(i + 31) - 0.5],
      [0.58, 0.22 + rand(i + 82) * 0.31, 0.51],
      "#b3c1cb",
    );
  return cl;
}
export function CloudSection(s: Stage, a: Clock) {
  const { world: g, sky, aim, light, moves } = s;
  sky("#5a6980", "#09172d", 0.035);
  const { sun } = light(true);
  const cloud = cumulus(g, [2.31, 3.42, 0.2]);
  const soil = surface("#994f30"),
    layer = surface("#553422");
  const grass = [0, 1].map((i) => {
    const b = group(g, [i ? 2.23 : -2.23, 0, 0]);
    box(b, [0, -0.14, 0], [3.84, 0.82, 2.5], layer, 0.056);
    box(b, [0, 0.4, 0], [3.84, 0.31, 2.52], soil, 0.05);
    const turf = mat("#9c8139");
    box(b, [0, 0.6, 0], [3.85, 0.12, 2.53], turf, 0.04);
    for (let j = 0; j < 45; j++)
      box(
        b,
        [rand(j) * 3.7 - 1.85, 0.72, rand(j + 55) * 2.41 - 1.2],
        [0.026, 0.156, 0.019],
        turf,
      ).rotation.z = 0.41;
    return turf;
  });
  moves.push(({ sec, local }) => {
    const t = local / 30,
      day = 1 - ease(t / 9),
      cool = ease((t - 10) / 27);
    sun.color.set("#ffad62");
    sun.intensity = day * 3 + 0.46;
    cloud.position.x =
      2.31 + 0.12 * Math.sin(sec * 0.66) + 5 * ease((t - 47) / 5);
    cloud.scale.setScalar(0.001 + ease(t / 4));
    grass.forEach((m, i) =>
      m.color
        .set("#d19e57")
        .lerp(new T.Color("#4386b8"), cool * (i ? 0.48 : 1)),
    );
    aim([0, 3.56, 8.1 - 0.29 * ease(t / 52)], [0, 1.91, 0], 38);
  });
}
export function Road(s: Stage) {
  const { world: g, light, sky, aim, moves } = s;
  sky("#c6cfd4", "#80959c", 0.077);
  light(true);
  box(g, [0, -0.13, -34], [120, 0.21, 130], "#606e5e");
  box(g, [0, -0.053, -33], [7, 0.1, 104], "#44494a");
  for (let i = 0; i < 20; i++) {
    box(g, [0, 0.004, 5 - i * 4], [0.115, 0.01, 1.75], "#d5ccb4");
    const z = 1 - i * 5.5;
    cyl(g, [3.84, 2.74, z], 0.096, 5.5, "#535252", 0.143);
    box(g, [3.84, 5.17, z], [1.78, 0.089, 0.11], "#262e30");
    for (const x of [3.17, 4.51])
      tube(
        g,
        [
          [x, 5.25, z],
          [x, 4.94, z - 2.75],
          [x, 5.25, z - 5.5],
        ],
        0.018,
        "#2a3032",
      );
    rod(g, [-4.8, 0, z], [-4.8, 3, z], 0.127, "#4b4335");
    ball(g, [-4.8, 3.36, z], [1.37, 1.85, 1.36], "#37473a");
  }
  moves.push(({ local }) => {
    const t = local / 30;
    (g.fog as T.FogExp2).density = 0.145 - 0.106 * ease((t - 6) / 12);
    aim([1.01, 1.53, 6 - t * 0.59], [1.81, 2, -8 - t * 0.59], 46);
  });
}
export function Pacific(s: Stage, a: Clock, map: T.Texture) {
  const { world: g, light, sky, aim, moves } = s;
  sky("#638ca1", "#142d44", 0.029);
  light();
  const tex = map.clone();
  tex.wrapS = T.RepeatWrapping;
  tex.offset.set(0.82, 0.34);
  tex.repeat.set(0.45, 0.32);
  tex.needsUpdate = true;
  const water = mesh(
    g,
    new T.PlaneGeometry(14, 6.2),
    mat("#bce8f6", { map: tex }),
    [0, 0, 0],
  );
  water.rotation.x = -Math.PI / 2;
  const warm = mesh(
    g,
    new T.PlaneGeometry(8.2, 2.8),
    new T.MeshBasicMaterial({
      map: haze(),
      color: "#ff642c",
      transparent: true,
      depthWrite: false,
    }),
    [0, 0.05, 0],
  );
  warm.rotation.x = -Math.PI / 2;
  const cl = cumulus(g, [-4, 1.72, 0]);
  const lines = group(g, [0, 0, 0]);
  for (let i = -1; i <= 1; i++)
    tube(
      lines,
      [
        [0, 0.12, i * 0.34],
        [-0.52, 1, i * 0.34],
        [0, 2.35, i * 0.34],
        [3.42, 2.59, i * 0.34],
        [5, 1.69, i * 0.34],
        [5.3, 0.16, i * 0.34],
      ],
      0.014,
      "#d1eafb",
    );
  moves.push(({ local, sec }) => {
    const t = local / 30,
      q = ease((t - 10) / 8);
    warm.position.x = -4.11 + 5.6 * q;
    warm.scale.x = 0.64 + 0.57 * q;
    warm.material.opacity = 0.92;
    cl.position.x = warm.position.x + 0.07 * Math.sin(sec);
    lines.position.x = cl.position.x;
    lines.scale.x = 1.6 - 0.81 * q;
    aim([0, 5.62, 8.56], [0, 0.74, 0], 43);
  });
}
export function Album(s: Stage) {
  const { world: g, sky, light, aim, moves } = s;
  sky("#97795d", "#423328", 0.07);
  light(false, [-4, 4, 1]);
  box(g, [0, -0.12, 0], [13, 0.21, 10], surface("#78412b", "wood", 3, 7));
  const book = group(g, [0, 0, 0]);
  book.rotation.y = 0.08;
  box(book, [0, 0.06, 0], [4.3, 0.11, 2.93], "#472824", 0.06);
  for (const x of [-1.04, 1.04])
    box(book, [x, 0.19, 0], [2.03, 0.18, 2.82], surface("#eac89b"), 0.04);
  const page = group(book, [0, 0.31, 0]);
  box(page,[1,0,0],[1.99,.023,2.76],"#f3e2c1",.012);
  function sheet(kind:"test"|"record"|"climate"){
    const map=texture((ctx,n)=>{
      ctx.fillStyle="#fff3d5";ctx.fillRect(0,0,n,n);
      for(let j=0;j<22;j++){
        ctx.fillStyle="#6a8e994f";ctx.fillRect(0,56+44*j,n,2)
      }
      ctx.fillStyle="#bd665f";ctx.fillRect(93,0,2,n);
      ctx.translate(142,0);
      ctx.scale(1,.77);ctx.fillStyle="#1a364a";ctx.font="bold 84px Arial";
      ctx.fillText(kind==="test"?"MATHS":kind==="record"?"REPORT CARD":"INDIA",0,168);
      ctx.font="bold 48px Arial";ctx.fillStyle="#8b4523";
      ctx.fillText(kind==="test"?"CLASS TEST":kind==="record"?"MATHS   /   FULL YEAR":"ANNUAL MEAN",0,264);
      if(kind==="test"){
        ctx.font="58px Arial";ctx.fillStyle="#25435b";
        ["15 + 8 = 23","12 × 4 = 48","42 ÷ 7 = 6"].forEach((q,j)=>{
          ctx.fillText(q,8,454+j*136);ctx.beginPath();ctx.moveTo(535,423+j*136);ctx.lineTo(565,455+j*136);ctx.lineTo(626,383+j*136);
          ctx.lineWidth=9;ctx.strokeStyle="#a32e20";ctx.stroke();
        });
        ctx.translate(415,976);ctx.rotate(-.13);ctx.strokeStyle="#b63418";ctx.lineWidth=9;
        ctx.beginPath();ctx.ellipse(0,0,229,145,0,0,2*Math.PI);ctx.stroke();
        ctx.font="bold 131px Arial";ctx.fillStyle="#b63418";ctx.textAlign="center";ctx.fillText("9/10",0,44)
      }else if(kind==="record"){
        for(let j=0;j<5;j++){
          ctx.font="bold 55px Arial";ctx.fillStyle="#2b4751";
          ctx.fillText("Test "+(j+1),15,444+j*146);
          ctx.fillStyle=j?"#356184":"#b63418";ctx.fillText([9,6,7,8,7][j]+" / 10",525,444+j*146)
        }
      }else{
        ctx.font="bold 85px Arial";ctx.fillStyle="#2a4650";ctx.fillText("1901 – 2018",0,487);
        ctx.rotate(-.046);ctx.font="bold 143px Arial";ctx.fillStyle="#ab3e24";ctx.fillText("≈ +0.7°C",-15,839);
        ctx.fillRect(-12,887,674,10);ctx.font="bold 41px Arial";ctx.fillStyle="#2a4650";ctx.fillText("MoES    /    PIB",0,1111);
      }
      const grad=ctx.createLinearGradient(-110,0,730,0);grad.addColorStop(0,"#76442152");grad.addColorStop(.14,"#64341100");
      ctx.fillStyle=grad;ctx.fillRect(-147,-50,n+50,n*1.6)
    },1024);
    return new T.MeshBasicMaterial({map})
  }
  mesh(page,new T.PlaneGeometry(1.97,2.74),sheet("test"),[1,.014,0]).rotation.x=-Math.PI/2;
  const notes=mesh(book,new T.PlaneGeometry(1.98,2.73),sheet("record"),[1.04,.282,0]);
  notes.rotation.x=-Math.PI/2;
  const climate=mesh(book,new T.PlaneGeometry(1.98,2.73),sheet("climate"),[1.04,.283,0]);
  climate.rotation.x=-Math.PI/2;
  const pencil=group(book,[2.39,.066,.13]);pencil.rotation.y=-.084;
  mesh(pencil,new T.CylinderGeometry(.061,.061,2.06,6),"#ff9f26",[0,0,0]).rotation.x=Math.PI/2;
  cyl(pencil,[0,0,-1.157],.06,.255,"#dfae83",.005).rotation.x=Math.PI/2;
  cyl(pencil,[0,0,1.11],.064,.145,"#86929b").rotation.x=Math.PI/2;
  for(let i=0;i<8;i++)
    mesh(book,new T.TorusGeometry(.134,.019,9,32),"#6b481b",[0,.25,-1.12+i*.32]);
  moves.push(({local})=>{
    const t=local/30,q=ease((t-1)/7);
    page.rotation.z=3.125*ease((t-3.2)/4.4);
    climate.visible=t>=48;
    notes.visible=t<48;
    const focus=t<48?q:ease((t-48)/11);
    aim([-.72+1.39*focus,4.96-.46*focus,2.44-.72*focus],[.11,.1,.03],36);
  });
}
