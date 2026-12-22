import {
  insertFor,
  RealFootage,
  EvidenceReveal,
  Labels,
} from "./Investigation";
import { cast } from "./actors";
import { Physical, Terrain } from "./physical";
import {
  GLTFLoader,
  type GLTF,
} from "three/examples/jsm/loaders/GLTFLoader.js";
import edit from "./edit.json";
import { Focus } from "./focus";
import React, { useMemo, useLayoutEffect } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree, useLoader } from "@react-three/fiber";
import {
  AbsoluteFill,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Audio,
} from "remotion";
import * as T from "three";
import { set } from "./stage";
import { Terrace } from "./terrace";
import { clock, ease, type Clock } from "./time";
import { Graphics, sets } from "./rest";
export const ice = "#91D3EF",
  paper = "#F2EFE6",
  amber = "#F2A452",
  ink = "#101820";
function Mapped({ a }: { a: Clock }) {
  const map = useLoader(T.TextureLoader, staticFile("relief.jpg"));
  map.colorSpace = T.SRGBColorSpace;
  return <Model a={a} map={map} />;
}
function Actors({ a }: { a: Clock }) {
  const names: Record<string, string[]> = {
    handoff: ["casual-woman", "casual-man"],
    cupboard: ["casual-woman"],
    analyst: ["business-woman"],
    farmer: ["casual-man"],
    phone: ["casual-man"],
    carry: ["casual-man"],
  };
  const models = useLoader(
    GLTFLoader,
    names[a.action].map((n) => staticFile("archive/" + n + ".glb")),
  );
  return <Model a={a} models={models} />;
}
function Model({
  a,
  map,
  models,
}: {
  a: Clock;
  map?: T.Texture;
  models?: GLTF[];
}) {
  const state = useThree();
  const proxy = !!process.env.REMOTION_DPR;
  // Only the opening rack focus shares the chair between consecutive cues.
  const key =
    a.scene === "Terrace" && ["cup", "maximum"].includes(a.action)
      ? "opening-terrace"
      : [
            "Notebook",
            "CloudSection",
            "Pacific",
            "Road",
            "SnowBasin",
            "Album",
          ].includes(a.scene)
        ? a.scene
        : a.id;
  const s = useMemo(() => {
    const b = set();
    if (a.scene === "Terrace") Terrace(b, a);
    else if (a.scene === "Drama") cast(b, a, models!);
    else if (a.scene === "Terrain") Terrain(b, a, map!);
    else if (a.scene === "Physical") Physical(b, a);
    else sets[a.scene](b, a, map!);
    if (proxy)
      b.world.traverse((o: any) => {
        if (o.material?.isMeshStandardMaterial) {
          const m = o.material;
          o.material = new T.MeshLambertMaterial({
            color: m.color,
            map: m.map,
            side: m.side,
            transparent: m.transparent,
            opacity: m.opacity,
            vertexColors: m.vertexColors,
          });
          o.material.color = m.color;
        }
      });
    return b;
  }, [key]);
  useLayoutEffect(() => {
    s.moves.forEach((move) => move(a));
    const c = state.camera as T.PerspectiveCamera;
    c.copy(s.cam);
    c.updateProjectionMatrix();
    state.scene.background = s.world.background;
    state.scene.fog = s.world.fog;
    state.gl.shadowMap.enabled = !proxy;
    state.gl.shadowMap.type = T.PCFShadowMap;
  }, [a, s, state]);
  useLayoutEffect(
    () => () => {
      s.world.traverse((o: any) => {
        if (o.isSkinnedMesh) {
          o.skeleton.dispose();
          o.material.dispose();
          return;
        }
        o.geometry?.dispose();
        o.shadow?.dispose();
        if (o.material) {
          for (const x of Object.values(o.material))
            if (x instanceof T.Texture && x !== map) x.dispose();
          o.material.dispose();
        }
      });
    },
    [s],
  );
  return (
    <>
      <primitive object={s.world} />
      {!proxy && a.chapter === 1 && a.scene === "Terrace" && <Focus a={a} />}
    </>
  );
}
export const at = (
  x: number,
  y: number,
  size = 48,
  color = paper,
  w = 580,
): React.CSSProperties => ({
  position: "absolute",
  left: x,
  top: y,
  fontSize: size,
  color,
  fontWeight: w,
  lineHeight: 1.16,
  letterSpacing: "-.035em",
});
const gradient =
  "linear-gradient(90deg,rgba(9,18,26,.91),rgba(13,20,28,.62) 29%,transparent 63%)";
function Open({ a }: { a: Clock }) {
  const { action: k, local: f, t } = a;
  if (a.scene === "Record")
    return (
      <AbsoluteFill style={{ background: "#18303c" }}>
        <div
          style={{
            ...at(212, 198 - 208 * ease((f - 857) / 100), 48, ink),
            width: 1496,
            height: 1300,
            background: paper,
            boxShadow: "0 22px 60px #030e15",
            padding: 94,
            boxSizing: "border-box",
          }}
        >
          <div style={{ fontSize: 36, letterSpacing: 3 }}>
            DELHI / SAFDARJUNG &nbsp; · &nbsp; 20 DEC 2026
          </div>
          <div style={{ fontSize: 75, margin: "28px 0 70px" }}>
            Station temperature
          </div>
          {["MAX", "MIN"].map((key, i) => (
            <div
              key={key}
              style={{
                borderTop: "3px solid #56727e",
                display: "flex",
                alignItems: "center",
                gap: 96,
                padding: "60px 0",
                opacity: i ? ease((f - 960) / 16) : 1,
              }}
            >
              <div style={{ width: 150 }}>{key}</div>
              <b style={{ fontSize: 100, width: 440 }}>
                {i ? "7.4" : "23.6"}°C
              </b>
              {i === 1 && (
                <div
                  style={{ color: "#126589", opacity: ease((f - 1010) / 20) }}
                >
                  −0.7°C
                  <br />
                  normal se neeche
                </div>
              )}
            </div>
          ))}
        </div>
      </AbsoluteFill>
    );
  if (k === "dates")
    return (
      <>
        {[2025, 2026].map((y, i) => (
          <div
            key={y}
            style={{
              ...at(480 + i * 960, 455 + 400 * a.u, 48),
              transform: "translateX(-50%)",
              borderTop: "3px solid",
              padding: "22px 90px",
              color: i ? amber : ice,
            }}
          >
            20 Dec {y}
          </div>
        ))}
      </>
    );
  if (k === "sleeve" || k === "memory") return null;
  if (k === "difference")
    return (
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(#0a1824f0,#0c1d2ebe 39%,transparent 75%)",
        }}
      >
        {[2025, 2026].map((y, i) => (
          <div
            key={y}
            style={{
              ...at(125 + i * 1230, 168, 48),
              opacity: i ? ease((t - 18) / 14) : 1,
            }}
          >
            20 Dec {y} · MAX
            <div
              style={{ fontSize: 114, fontWeight: 730, color: i ? amber : ice }}
            >
              {i ? "23.6" : "16.7"}°C
            </div>
          </div>
        ))}
        <div style={{ ...at(0, 169, 42), textAlign: "center", width: "100%" }}>
          Safdarjung
        </div>
        <div
          style={{
            ...at(0, 242, 92),
            textAlign: "center",
            width: "100%",
            opacity: ease((t - 52) / 14),
          }}
        >
          +6.9°C
        </div>
      </AbsoluteFill>
    );
  const prior = k === "prior",
    dawn = k === "dawn" && f >= 1275;
  return (
    <AbsoluteFill style={{ background: gradient }}>
      <div style={at(110, 320, 45)}>
        20 Dec {prior ? "2025" : "2026"}
        <br />
        Delhi, Safdarjung
      </div>
      {k !== "cup" && (
        <div style={at(110, 482, 46, prior || dawn ? ice : amber)}>
          {dawn ? "MIN" : "MAX"}
          <div
            style={{
              fontSize: 119,
              fontWeight: 740,
              opacity: prior
                ? 0
                : k === "day" || k === "dawn"
                  ? 1
                  : ease(t / 12),
            }}
          >
            {dawn ? "7.4" : "23.6"}°C
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
}
export const Film = ({
  offset = 0,
  vo = "",
}: {
  offset?: number;
  vo?: string;
}) => {
  const { width, height, fps } = useVideoConfig(),
    base = clock(offset + Math.round((useCurrentFrame() * 30) / fps)),
    insert = insertFor(base),
    a = insert || base;
  const has3D =
    ["Drama", "Terrain", "Physical", "Terrace"].includes(a.scene) ||
    !!sets[a.scene];
  const review = !edit.proofCleared && a.evidenceStatus === "REVIEW";
  const refs: Record<string, string> = {
    "1,2": "IMD · Safdarjung / 20 Dec 2025–26",
    "2": "IMD · Safdarjung / 20 Dec 2026",
    "3": "IMD · DJF 2026–27 / forecast",
    "4": "IMD · 20 Dec 2026 / bulletin",
    "5": "NASA Earth Observatory · Seasons",
    "6": "IIRS / ISRO · Feb 2026",
    "7": "Hunt et al. · WCD, 2025",
    "8": "NOAA / NWS · Nighttime Temperature",
    "9": "IMD · FAQ on Cold Wave",
    "10": "NOAA · ENSO FAQ",
    "11": "MoES / PIB · 12 Mar 2026",
    "12": "IMD · Climate Statement 2025",
    "13":
      "IMD · Annual Report 2024 / Fig. 9a–b" +
      (edit.proofCleared ? "" : " · rights review"),
    "14": "Y. Kumar & S. Singh · IMSP / p. 10",
    "15": "ICIMOD · HKH Snow Update / Apr 2026",
  };
  const credit =
    a.chapter === 1
      ? a.source
        ? "IMD · " + (a.scene === "Record" ? "20 Dec 2026 · Redraw" : "20 Dec")
        : ""
      : (refs[a.source] || "") +
        (a.action === "nw"
          ? " · Natural Earth / Mapzen · relief exaggerated"
          : a.action === "long"
            ? " · Natural Earth"
            : "");
  return (
    <AbsoluteFill
      style={{
        background: ink,
        fontFamily: "Inter",
        color: paper,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      <style>{`@font-face{font-family:Inter;src:url("${staticFile("inter.woff2")}") format("woff2");font-weight:100 900}`}</style>
      {has3D && (
        <ThreeCanvas
          width={width}
          height={height}
          dpr={Number(process.env.REMOTION_DPR || 1)}
          gl={{
            antialias: !process.env.REMOTION_DPR,
            preserveDrawingBuffer: true,
          }}
          flat
        >
          {a.scene === "Drama" ? (
            <Actors a={a} />
          ) : ["Pacific", "EarthLab", "Terrain", "OrbitIndia"].includes(
              a.scene,
            ) ? (
            <Mapped a={a} />
          ) : (
            <Model a={a} />
          )}
        </ThreeCanvas>
      )}
      {has3D && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse at 55% 40%,transparent 38%,#09142442 100%),linear-gradient(transparent 80%,#08131edd)",
          }}
        />
      )}
      {insert ? (
        insert.scene === "Archive" || insert.scene === "Footage" ? (
          <RealFootage a={insert} />
        ) : insert.scene === "Evidence" ? (
          <EvidenceReveal a={insert} />
        ) : (
          <Labels a={insert} />
        )
      ) : a.chapter === 1 ? (
        <Open a={a} />
      ) : (
        <Graphics a={a} />
      )}
      {!insert && a.action !== "end" && (has3D || credit) && (
        <div
          style={{
            ...at(100, 955, 32),
            background: "#0e1c29ee",
            padding: "8px 17px",
            borderRadius: 4,
            letterSpacing: 0,
          }}
        >
          {has3D ? "Illustration" + (credit ? "  ·  " : "") : ""}
          {credit}
          {review && (
            <span style={{ color: amber }}> &nbsp;REVIEW · IMD 2026</span>
          )}
        </div>
      )}
      <Audio src={staticFile("soundscape.wav")} trimBefore={offset} />
      {vo && <Audio src={staticFile(vo)} trimBefore={offset} />}
    </AbsoluteFill>
  );
};
