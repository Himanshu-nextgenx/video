import {ArchiveCut} from "./ArchiveCut";
import windows from "./windows.json";
import edit from "./edit.json";
import { projected } from "./physical";
import React from "react";
import {
  Img,
  AbsoluteFill,
  OffthreadVideo,
  staticFile,
  Sequence,
  useCurrentFrame,
} from "remotion";
import { ease, clamp, type Clock } from "./time";
import scenes from "./inserts.json";
import { at, ink, paper, amber, ice } from "./film";
export function insertFor(a: Clock) {
  const frame = (a.chapter - 1) * 1800 + a.local;
  const cut = scenes.find((c) => +c[0] <= frame && frame < +c[1]);
  if (!cut || (edit.proofCleared && cut[2] === "snow")) return null;
  const [start, end, action, scene, title, credit] = cut;
  const t = frame - +start,
    p = t / (+end - +start);
  return {
    ...a,
    action: String(action),
    scene: String(scene),
    id: "insert" + start,
    t,
    p,
    u: ease(p),
    title: String(title),
    credit: String(credit),
    insertStart: +start,
  };
}
export type Insert = NonNullable<ReturnType<typeof insertFor>>;
const src = (name: string) => staticFile("archive/" + name);
export function RealFootage({ a }: { a: Insert }) {
  const f = useCurrentFrame();
  if (a.action in windows) return <ArchiveCut a={a}/>;
  const k = a.action,
    side = ["epic", "chai1", "snow1", "snow2"].includes(k);
  const css: React.CSSProperties = {
    position: "absolute",
    top: 0,
    left: side ? 845 : 0,
    width: side ? 1075 : 1920,
    height: 1080,
    objectFit: k === "epic" ? "contain" : "cover",
  };
  return (
    <AbsoluteFill style={{ background: "#0d1821" }}>
      {a.scene === "Footage" ? (
        <Sequence from={f - Math.round(a.t)} layout="none">
          <OffthreadVideo muted src={src(k + ".mp4")} style={css} />
        </Sequence>
      ) : (
        <Img
          style={{
            ...css,
            objectPosition: k === "fog1" ? "center 64%" : "center center",
          }}
          src={src(k + ".jpg")}
        />
      )}
      {!side && (
        <AbsoluteFill
          style={{
            background: "linear-gradient(transparent 56%,rgba(5,14,20,.92))",
          }}
        />
      )}
      <div style={{ ...at(103, side ? 317 : 734, 34, ice), letterSpacing: 3 }}>
        {a.scene === "Archive" ? "ARCHIVE" : "FOOTAGE"}
      </div>
      <div
        style={{
          ...at(100, side ? 392 : 795, side ? 58 : 66),
          width: side ? 700 : 1600,
        }}
      >
        {a.title}
      </div>
      <div
        style={{
          ...at(102, side ? 708 : 919, 36, amber),
          width: side ? 690 : 1600,
        }}
      >
        {a.credit}
      </div>
    </AbsoluteFill>
  );
}
type Page = {
  ratio: number;
  x: number;
  y: number;
  w: number;
  h: number;
  zoom: number;
  stat: string;
  note: string;
};
const pages: Record<string, Page> = {
  delhi: {
    ratio: 1910 / 2700,
    x: 0.643,
    y: 0.166,
    w: 0.032,
    h: 0.255,
    zoom: 1910,
    stat: "16.7°C",
    note: "Safdarjung   /   MAX",
  },
  cold: {
    ratio: 2087 / 2700,
    x: 0.115,
    y: 0.409,
    w: 0.774,
    h: 0.046,
    zoom: 1320,
    stat: "MIN",
    note: "Cold Wave · criteria",
  },
  annual: {
    ratio: 2087 / 2700,
    x: 0.117,
    y: 0.437,
    w: 0.83,
    h: 0.02,
    zoom: 1190,
    stat: "+1.17°C",
    note: "1991–2020 normal",
  },
  karnal: {
    ratio: 1910 / 2700,
    x: 0.295,
    y: 0.606,
    w: 0.571,
    h: 0.026,
    zoom: 1620,
    stat: "Terminal heat",
    note: "Y. Kumar & S. Singh",
  },
  snow: {
    ratio: 2700 / 2026,
    x: 0.515,
    y: 0.501,
    w: 0.164,
    h: 0.026,
    zoom: 1930,
    stat: "−27.8%",
    note: "Nov–Mar · long-term mean",
  },
};
export function ArticleHighlight({ q }: { q: number }) {
  return (
    <div
      style={{
        height: "100%",
        width: 100 * ease(q) + "%",
        background: "#ffdc3ca8",
        transform: "rotate(-.4deg)",
        mixBlendMode: "multiply",
      }}
    />
  );
}
export function EvidenceReveal({ a }: { a: Insert }) {
  const k = a.action,
    p = a.p,
    z = ease((p - 0.105) / 0.22),
    dim = ease((p - 0.445) / 0.175),
    reveal = ease((p - 0.625) / 0.13);
  const d = pages[k],
    web = k === "country";
  const width = d ? Math.round(d.ratio * 875 * (1 - z) + d.zoom * z) : 1050,
    height = width / (d?.ratio || 1.35);
  const x = d ? 694 - width * (0.5 + (d.x + d.w / 2 - 0.5) * z) : 154;
  const y = d ? 508 - height * (0.5 + (d.y + d.h / 2 - 0.5) * z) : 114;
  return (
    <AbsoluteFill
      style={{
        background:
          "repeating-linear-gradient(93deg,#ffffff02 0 1px,transparent 2px 5px),radial-gradient(ellipse at 15% 10%,#674c38,#271f1c 50%,#101820)",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 108,
          top: 67,
          width: 1108,
          height: 837,
          overflow: "hidden",
          borderRadius: 6,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: x - 108,
            top: y - 67 + 72 * (1 - ease(p / 0.1)),
            width,
            height,
            background: paper,
            transform: "rotate(" + -2.3 * (1 - z) + "deg)",
            boxShadow:
              "1px 6px 0 #b6a388, 2px 10px 0 #81705e,0 30px 52px #080b0f80",
          }}
        >
          {web ? (
            <div
              style={{
                color: ink,
                padding: 90,
                fontSize: 50,
                lineHeight: 1.32,
              }}
            >
              <div style={{ fontSize: 32, marginBottom: 64 }}>
                PIB · PRID 2238774 / Text extract
              </div>
              <b>Temperature trends over India with regional changes:</b>
              <div
                style={{
                  marginTop: 38,
                  background:
                    "linear-gradient(to right,#ffda61 " +
                    ease((p - 0.24) / 0.23) * 100 +
                    "%,transparent 0)",
                }}
              >
                India’s average temperature has risen by around 0.7°C during
                1901–2018.
              </div>
            </div>
          ) : (
            <>
              <Img src={src(k + ".png")} style={{ width, display: "block" }} />
              <div
                style={{
                  position: "absolute",
                  left: d.x * width,
                  top: d.y * height,
                  width: d.w * width,
                  height: d.h * height,
                  boxShadow: "0 0 0 4000px rgba(8,18,24," + 0.33 * dim + ")",
                  mixBlendMode: "multiply",
                }}
              >
                <ArticleHighlight q={(p - 0.25) / 0.2} />
              </div>
            </>
          )}
        </div>
      </div>
      <div style={{ ...at(1284, 208, 36, ice), width: 515, lineHeight: 1.4 }}>
        {a.title}
      </div>
      <div style={{ ...at(1284, 396, 47), width: 522 }}>{a.credit}</div>
      <div
        style={{
          ...at(
            1280,
            545 + 30 * (1 - reveal),
            k === "karnal" ? 65 : 99,
            amber,
            710,
          ),
          opacity: reveal,
        }}
      >
        {web ? "≈ +0.7°C" : d.stat}
      </div>
      <div style={{ ...at(1283, 715, 38), width: 503, opacity: reveal }}>
        {web ? "All India · annual average" : d.note}
      </div>
      <div style={at(108, 950, 32)}>
        {web
          ? "Press Information Bureau · Ministry of Earth Sciences"
          : a.title + "   /   Original PDF"}
      </div>
    </AbsoluteFill>
  );
}
export function Labels({ a }: { a: Insert }) {
  const k = a.action;
  if (a.scene === "Drama")
    return (
      <>
        {k === "handoff" || k === "phone" ? (
          <div
            style={{
              ...at(105, 92, 48),
              background: "#101820ed",
              padding: "20px 29px",
            }}
          >
            {a.credit}
          </div>
        ) : null}
        <div
          style={{
            ...at(101, 957, 32),
            background: "#101820eb",
            padding: "8px 16px",
          }}
        >
          Reconstruction · Characters / vinish.dev · CC BY 4.0
        </div>
      </>
    );
  if (a.scene === "Terrain")
    return (
      <>
        {k === "indiaDEM" &&
          projected(a).map((p) => (
            <span
              key={p.name}
              style={{
                ...at(p.left, p.top, 37),
                textAlign: "center",
                width: 205,
                background: "#101820df",
                padding: "6px 0",
              }}
            >
              {p.name}
            </span>
          ))}
        <div
          style={{ ...at(110, 86, 52), background: "#101820e6", padding: 15 }}
        >
          {a.title}
        </div>
        <div
          style={{
            ...at(k === "indiaDEM" ? 1280 : 105, 847, 40),
            background: "#101820dc",
            padding: 16,
          }}
        >
          {k === "indiaDEM" ? "State markers" : "Moist air ↑    ·    schematic"}
        </div>
        <div
          style={{ ...at(105, 945, 32), background: "#101820dc", padding: 12 }}
        >
          Natural Earth · Mapzen terrain tiles / vertical exaggeration
        </div>
      </>
    );
  return (
    <>
      <div
        style={{
          ...at(106, 94, 47),
          opacity:
            k === "cycle"
              ? 1 - ease((a.p - 0.33) / 0.12) + ease((a.p - 0.6) / 0.12)
              : 1,
          background: "#101820da",
          padding: 18,
        }}
      >
        {k === "cycle"
          ? a.u < 0.5
            ? "MAX  ·  23.6°C"
            : "MIN  ·  7.4°C"
          : a.title}
      </div>
      <div
        style={{ ...at(105, 949, 34), background: "#101820dc", padding: 12 }}
      >
        Illustration ·{" "}
        {k === "cycle"
          ? "Safdarjung 20 Dec 2026  /  IMD" +
            (edit.proofCleared ? "" : " · review")
          : a.credit || "Anemometer"}
      </div>
    </>
  );
}
