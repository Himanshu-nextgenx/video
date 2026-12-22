import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { at, ice, ink, paper, amber } from "./film";
import { ease, clamp, type Clock } from "./time";
type A = { a: Clock };
function Bars({ a }: A) {
  const t = a.local / 30;
  return (
    <AbsoluteFill>
      <div style={at(110, 80, 50)}>Delhi, Safdarjung / °C</div>
      <div style={{ ...at(110, 172, 55, ice), fontWeight: 660 }}>
        {t < 17
          ? "Ek station, do tareekhein"
          : t < 21
            ? "MAX +6.9°C   ·   MIN +1.5°C"
            : t < 28
              ? "2026 MIN   ·   normal se −0.7°C"
              : t < 39
                ? "Ek din se poori winter?"
                : "Normal   ·   7.4 + 0.7 = 8.1°C"}
      </div>
      <svg width="1920" height="1080" style={{ position: "absolute" }}>
        {[0, 5, 10, 15, 20, 25].map((n) => (
          <g key={n}>
            <path
              d={`M155 ${850 - n * 19}h1580`}
              stroke={paper}
              strokeWidth={n ? 1 : 3}
              opacity={n ? 0.21 : 1}
            />
            <text x={98} y={862 - n * 19} fontSize={34} fill={paper}>
              {n}
            </text>
          </g>
        ))}
        {[16.7, 5.9, 23.6, 7.4].map((n, i) => {
          const r = ease((t - [2, 10, 6, 13][i]) / 1.43),
            x = [245, 525, 1205, 1485][i],
            c = i > 1 ? amber : ice;
          return (
            <g key={n} opacity={r}>
              <rect
                x={x}
                y={850 - n * 19 * r}
                width={190}
                height={n * 19 * r}
                rx={3}
                fill={c}
                opacity={i % 2 ? 0.74 : 1}
              />
              <text
                x={x + 95}
                y={817 - n * 19 * r}
                textAnchor="middle"
                fill={paper}
                fontWeight={700}
                fontSize={56}
              >
                {n}
              </text>
              <text
                x={x + 95}
                y={834}
                textAnchor="middle"
                fill={ink}
                fontWeight={700}
                fontSize={41}
              >
                {i % 2 ? "MIN" : "MAX"}
              </text>
            </g>
          );
        })}
        {t >= 22 && (
          <g opacity={ease(t - 22)}>
            <path
              d="M1465 696.1h244v-210"
              stroke={paper}
              fill="none"
              strokeDasharray="10 6"
              strokeWidth={4}
            />
            <text x={1720} y={384} fill={paper} textAnchor="end" fontSize={46}>
              8.1°C
            </text>
            <text x={1720} y={430} fill={ice} textAnchor="end" fontSize={35}>
              Normal · derived
            </text>
          </g>
        )}
      </svg>
      {[2025, 2026].map((y, i) => (
        <div
          key={y}
          style={{
            ...at(480 + i * 960, 875, 48, i ? amber : ice),
            transform: "translateX(-50%)",
          }}
        >
          20 Dec {y}
        </div>
      ))}
    </AbsoluteFill>
  );
}
function RegionalTerrain({ a }: A) {
  const k = a.action,
    q = k === "west" ? a.u : 1;
  const lon = 77.21 - 24 * q,
    lat = 28.61 + 4 * q,
    d = 60 - 37 * q;
  const X = (x: number) => 960 + (x - lon) * d,
    Y = (y: number) => 540 - (y - lat) * d;
  const points: [string, number, number][] = [
    ["Mediterranean", 27, 35],
    ["Iran", 53, 32],
    ["Afghanistan", 65, 34.8],
    ["Pakistan", 69, 30],
    ["Delhi", 77.21, 28.61],
    ["India", 78, 21],
  ];
  return (
    <AbsoluteFill>
      <Img
        src={staticFile("relief.jpg")}
        style={{
          position: "absolute",
          width: 360 * d,
          height: 180 * d,
          left: X(-180),
          top: Y(90),
          filter: "brightness(.64) saturate(.76)",
        }}
      />
      <div style={{ ...at(105, 75, 51), textShadow: "0 2px 12px black" }}>
        {k === "west"
          ? "Delhi se pashchim"
          : k === "iran"
            ? "20 Dec 2026   /   Central Iran"
            : k === "forecast"
              ? "FORECAST   /   23 Dec ki raat se"
              : "Western Disturbance"}
      </div>
      <svg width="1920" height="1080" style={{ position: "absolute" }}>
        {k !== "west" && (
          <path
            d={
              k === "iran"
                ? "M910 463 q45 -57 100 0"
                : k === "forecast"
                  ? "M1060 426 Q1240 322 1430 476"
                  : "M370 420 C660 219 922 547 1173 420 S1440 420 1520 507"
            }
            stroke={k === "forecast" ? ice : amber}
            strokeDasharray={k === "forecast" ? "16 14" : undefined}
            strokeWidth={9}
            fill="none"
            pathLength={k === "forecast" ? undefined : 1}
            style={
              k === "flow"
                ? { strokeDasharray: 1, strokeDashoffset: 1 - a.u }
                : undefined
            }
          />
        )}
        {points.map(([name, x, y]) => {
          const l = X(x),
            h = Y(y);
          return l < 160 || l > 1700 || h > 865 ? null : (
            <g key={name}>
              <circle
                cx={l}
                cy={h}
                r={name === "Delhi" ? 13 : 7}
                fill={paper}
              />
              <text
                x={l}
                y={h + (name === "Pakistan" ? 66 : -26)}
                fontSize={44}
                textAnchor="middle"
                stroke={ink}
                strokeWidth="8"
                paintOrder="stroke"
                fill={paper}
              >
                {name}
              </text>
            </g>
          );
        })}
      </svg>
      <div style={{ ...at(100, 844, 35), background: ink, padding: 14 }}>
        Natural Earth ·{" "}
        {k === "forecast"
          ? "Dashed / schematic forecast"
          : k === "iran"
            ? "Reported area · schematic"
            : "Schematic / measured track nahi"}
      </div>
    </AbsoluteFill>
  );
}
function Curve({ a }: A) {
  const t = a.local / 30,
    q = ease((t - 7) / 9),
    m = 863 + 249 * q;
  const path = (mu: number) =>
    Array.from({ length: 301 }, (_, i) => {
      const x = i * 6.4;
      return (
        (i ? "L" : "M") +
        x +
        " " +
        (792 - 448 * Math.exp(-0.5 * ((x - mu) / 206) ** 2))
      );
    }).join(" ");
  return (
    <AbsoluteFill>
      <div style={at(105, 83, 40, ice)}>
        Illustrative / ek hi width, ek hi area
      </div>
      <div style={at(105, 157, 64)}>
        {t < 7
          ? "Thanda, average, garam"
          : t < 21
            ? "Average thoda badha"
            : "Thande din ab bhi mumkin hain"}
      </div>
      <svg width="1920" height="1080" style={{ position: "absolute" }}>
        <clipPath id="tail">
          <rect x={0} y={0} width={704} height={793} />
        </clipPath>
        {[863, m].map((mu, i) => (
          <g key={i} opacity={i ? 1 : 0.54}>
            <path
              d={path(mu) + " L1920 792H0Z"}
              clipPath="url(#tail)"
              fill={i ? amber : ice}
              opacity={0.74}
            />
            <path
              d={path(mu)}
              stroke={i ? amber : ice}
              fill="none"
              strokeWidth={8}
            />
            <path
              d={`M${mu} 795V344`}
              strokeDasharray="8 8"
              stroke={i ? amber : ice}
              strokeWidth="3"
            />
          </g>
        ))}
        <path d="M120 793H1800 M704 790V318" stroke={paper} strokeWidth={4} />
        <text x="667" y="388" fontSize={42} fill={ice} textAnchor="end">
          Fixed threshold
        </text>
        {[370, m, 1550].map((x, i) => (
          <g key={i}>
            <circle cx={x} cy={793} r={14} fill={i ? amber : ice} />
            <text x={x} y={870} fontSize={46} fill={paper} textAnchor="middle">
              {["Thanda", "Average", "Garam"][i]}
            </text>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
}
function Flows({ a }: A) {
  const k = a.action,
    cloud = a.scene === "CloudSection",
    gh = k==="radiation",
    pac = a.scene === "Pacific";
  function arrow(d: string, c: string, n: number) {
    return (
      <g key={n}>
        <path
          d={d}
          fill="none"
          stroke={c}
          strokeWidth={7}
          markerEnd={c === ice ? "url(#blue)" : "url(#gold)"}
        />
        <path
          d={d}
          pathLength={1}
          stroke={paper}
          strokeWidth={7}
          strokeDasharray=".09 .91"
          strokeDashoffset={-(a.sec * 0.45 + n * 0.27) % 1}
          fill="none"
        />
      </g>
    );
  }
  const t = a.local / 30;
  return (
    <svg width="1920" height="1080" style={{ position: "absolute" }}>
      <defs>
        {[ice, amber].map((c, i) => (
          <marker
            id={i ? "gold" : "blue"}
            key={c}
            orient="auto"
            markerWidth={6}
            markerHeight={6}
            refX="5"
            refY="3"
          >
            <path d="M0 0L6 3L0 6Z" fill={c} />
          </marker>
        ))}
      </defs>
      {cloud &&
        t >= 11 && [
          arrow("M522 735V267", amber, 0),
          arrow("M1312 735V403", amber, 1),
          t >= 23 && t < 49 && arrow("M1480 403V726", ice, 2),
        ]}
      {gh && [
        arrow("M761 157L1088 456", amber, 0),
        arrow("M1217 455L1450 202", ice, 1),
        arrow("M1466 217L1376 451", ice, 2),
        arrow("M1450 202L1572 82", ice, 3),
      ]}
      {k === "rise" && arrow("M439 814Q877 799 1210 257", ice, 0)}
      {pac &&
        arrow(`M${420 + 733 * ease((t - 10) / 8)} 612q-45 -145 5 -273`, ice, 0)}
      {k === "tilt" && (
        <g transform="translate(1173 525)">
          <path
            d="M0 -422V427"
            strokeDasharray="12 13"
            strokeWidth={4}
            stroke={paper}
          />
          <path
            d="M0 -245 A245 245 0 0 1 98 -224"
            strokeWidth={6}
            stroke={amber}
            fill="none"
          />
        </g>
      )}
    </svg>
  );
}
const details: Record<string, string[]> = {
  globe: ["December", "Har saal wahi Suraj?"],
  school: ["School ka globe", "Axis tedhi kyun?"],
  tilt: ["Earth ki axis", "23.5°", "Orbital plane ke perpendicular se"],
  winter: ["December", "Chhota din", "Northern Hemisphere"],
  torch: ["Torch · illustration", "Seedhi roshni", "Same power, same distance"],
  ellipse: ["Torch · illustration", "Tirchhi roshni", "Wahi energy, bada area"],
  terminator: ["North India", "Lambi raat", "Dhoop ka waqt kam"],
  orbit: ["Ek saal baad", "Wahi tilt"],
  india: ["North India", "Hawa ka kya role hai?"],
  rise: ["Western Himalayas", "Moist air ↑", "Upar snowfall mumkin"],
  peaks: ["Himalayas", "Pahadon par barf"],
  plain: ["Plains", "Neeche garam raat?"],
  blanket:["Raat ki thand","Kambal jaisa asar?", "Badal bhi infrared emit karte hain"],
  escape: ["Saaf aasman", "Infrared ↑", "Zameen se energy bahar"],
  mist: ["Kohra", "Paani ki droplets"],
  visibility: ["Visibility", "Kitni door dikhta hai?"],
  wave: ["IMD · Cold Wave", "MIN", "Minimum kitna gira?"],
  coldDay: ["IMD · Cold Day", "MIN + MAX", "Din ka maximum bhi zaroori"],
  measures: [
    "Alag measurements",
    "Kohra ≠ Cold Wave",
    "Visibility   /   MIN   /   MAX",
  ],
  outlook: ["FORECAST", "Dec 2026 – Feb 2027", "Northwest India"],
  likely: [
    "FORECAST · Northwest India",
    "Cold-wave days",
    "Normal se kam reh sakte hain",
  ],
  east: ["India se aage", "Pacific Ocean"],
  ocean: ["Equatorial Pacific", "El Niño"],
  neutral: ["Pacific · schematic", "Neutral", "West mein garam paani"],
  convection: [
    "El Niño · schematic",
    "Garam surface",
    "Central aur eastern Pacific",
  ],
  trades: ["Ocean aur hawa", "Circulation badal sakti hai"],
  tele: ["Pacific se aage", "Door tak asar?"],
  enso: [
    "IMD outlook · 30 Nov 2026",
    "Very strong El Niño",
    "Pacific · Dec 2026",
  ],
  attribution: ["Haryana", "Sirf El Niño?"],
  local: ["Local weather", "Hawa, badal, disturbances"],
  horizon: ["Ek thanda hafta", "Aur climate change?"],
  album: ["Ek test", "Achhe marks"],
  tests: ["Poora saal", "Baaki tests ka kya?"],
  record: ["Weather   /   Climate", "Ek din   /   Poora record"],
  country: [
    "HISTORICAL · All India",
    "≈ +0.7°C",
    "Annual mean   /   1901–2018",
  ],
  season: ["HISTORICAL · All India", "+1.17°C", "Jan–Feb 2025 vs 1991–2020"],
  little: ["1901–2018 · India", "0.7°C", "Annual average mein badlaav"],
  mean: ["Average badla", "Aur kya badlega?"],
  greenhouse: ["Greenhouse gases", "CO₂", "Infrared absorb hoti hai"],
  radiation: ["Infrared radiation", "Kuch wapas", "Energy ka flow badalta hai"],
  ray: ["Haryana", "Sardi aur fasal"],
  field: ["Haryana aur Punjab", "Gehun"],
  wind: ["Winter crop", "Temperature kab badha?"],
  crop: ["Growth stages", "Daana banne ka waqt"],
  timing: ["Terminal heat", "Kab aur kitni der?"],
  ridge: ["Himalaya", "Pahadon ki barf"],
  river: ["Snowmelt", "Kheti tak paani"],
  basin: ["Seasonal snow", "Natural water bank"],
  melt: ["Winter → Spring", "Pighalti barf"],
  update: ["ICIMOD · April 2026", "HKH Snow Update", "Hindu Kush Himalaya"],
  snowDays: [
    "Hindu Kush Himalaya",
    "−27.8%",
    "Snow persistence vs long-term mean",
  ],
  storage: [
    "Snow persistence",
    "Kitne din barf tiki?",
    "Volume alag measurement hai",
  ],
  period: ["April 2026 assessment", "Pichhla snow season"],
  recall: ["20 Dec · Safdarjung", "Sardi late hai?"],
  answer: ["OBSERVED · Safdarjung MAX", "+6.9°C", "20 Dec 2026 vs 2025"],
  nw: ["FORECAST · Northwest India", "Cold-wave days", "Normal se kam mumkin"],
  january: ["January", "Thand phir aa sakti hai"],
  long: ["HISTORICAL · India", "≈ +0.7°C", "Annual mean   /   1901–2018"],
  question: ["Tumhare shehar mein", "Subah ki thand", "ya dopahar ki dhoop?"],
};
export function Graphics({ a }: A) {
  const k = a.action,
    t = a.local / 30;
  if (a.scene === "Bars") return <Bars a={a} />;
  if (a.scene === "RegionalTerrain") return <RegionalTerrain a={a} />;
  if (a.scene === "Curve") return <Curve a={a} />;
  const cloud = a.scene === "CloudSection",
    grain = ["grain", "short"].includes(k),
    pac = a.scene === "Pacific";
  const [tag, title, sub] = details[k] || [];
  const center = k==="measures" || cloud || grain || pac || k === "orbit";
  return (
    <>
      {title && (
        <AbsoluteFill
          style={{
            background:
              k === "answer"
                ? "linear-gradient(90deg,#07131ffa,#0c1b29de 31%,transparent 54%)"
                : center
                  ? "linear-gradient(#091521ed,transparent 42%)"
                  : "linear-gradient(90deg,#081523ed,#1323319c 29%,transparent 65%)",
          }}
        >
          <div
            style={{
              ...at(110, center ? 79 : 271, 39, ice),
              letterSpacing: 0.1,
            }}
          >
            {tag}
          </div>
          <div
            style={{
              ...at(
                108,
                center ? 139 : 346,
                title.length > 20 ? 57 : title.length > 12 ? 69 : 91,
                paper,
                680,
              ),
              maxWidth: 895,
            }}
          >
            {title}
          </div>
          {sub && (
            <div
              style={{
                ...at(111, center ? 246 : 568, 43, amber),
                maxWidth: 755,
              }}
            >
              {sub}
            </div>
          )}
        </AbsoluteFill>
      )}
      {cloud && (
        <>
          <div
            style={{
              ...at(0, 74, 53),
              width: "100%",
              textAlign: "center",
              textShadow: "0 3px 14px black",
            }}
          >
            {t < 11
              ? "Ek hi zameen   /   ek hi shuruaat"
              : t < 23
                ? "Infrared ↑   ·   zameen se"
                : t < 31
                  ? "Badal bhi infrared emit karte hain ↓"
                  : t < 41
                    ? "Badal ke neeche net heat loss kam"
                    : t < 47
                      ? "Hawa bhi badal sakti hai"
                      : "Aasman phir saaf"}
          </div>
          {["Saaf aasman", t < 50 ? "Badal" : "Saaf aasman"].map((v, i) => (
            <span
              key={i}
              style={{
                ...at(i ? 1396 : 535, 840, 43),
                transform: "translateX(-50%)",
              }}
            >
              {v}
            </span>
          ))}
        </>
      )}
      <Flows a={a} />
      {["wave", "coldDay"].includes(k) && (
        <svg width="1920" height="1080" style={{ position: "absolute" }}>
          {[ice, amber].map((c, i) => (
            <g
              key={i}
              transform={"translate(" + (1250 + i * 290) + " 265)"}
              opacity={i && k === "wave" ? 0.15 : 1}
            >
              <rect
                x={-96}
                y={-54}
                width={192}
                height={621}
                rx={85}
                fill={ink}
                opacity={0.94}
              />
              <rect
                x={-20}
                y={27}
                width={40}
                height={371}
                rx={20}
                stroke={paper}
                strokeWidth={5}
                fill="none"
              />
              <circle cy={399} r={47} fill={c} />
              <path
                d={"M0 390V" + (i ? 110 : 285)}
                strokeWidth={29}
                stroke={c}
              />
              <text textAnchor="middle" y={516} fill={paper} fontSize={40}>
                {i ? "MAX" : "MIN"}
              </text>
            </g>
          ))}
        </svg>
      )}
      {["likely", "outlook"].includes(k) && (
        <div
          style={{
            ...at(964, 147, 40),
            width: 815,
            height: 724,
            overflow: "hidden",
            background: ink,
          }}
        >
          <Img
            src={staticFile("relief.jpg")}
            style={{
              position: "absolute",
              left: -5865,
              top: -1010,
              width: 9000,
              height: 4500,
              filter: "brightness(.72)",
            }}
          />
          <div style={{ ...at(65, 64, 37), background: ink, padding: 10 }}>
            Northwest India · locator
          </div>
          <div
            style={{
              position: "absolute",
              width: 280,
              height: 185,
              borderRadius: "50%",
              border: "6px dashed #fff",
              left: 362,
              top: 392,
            }}
          />
          <div style={{ ...at(42, 610, 35), background: ink, padding: 10 }}>
            30 Nov 2026 · IMD Fig. 3 / Natural Earth
          </div>
        </div>
      )}
      {k==="storage" && <div style={{...at(110,716,33),display:"flex",gap:18}}>
 {[1,2,3].map((day,i)=><span key={day} style={{borderTop:"4px solid "+ice,paddingTop:12,width:125,opacity:.23+.77*ease((a.p-i/3)*8)}}>Din {day}</span>)}</div>}
 {k==="band" && <div style={{...at(0,64,53),textAlign:"center",width:"100%",textShadow:"0 2px 10px #152027"}}>Ek rubber band, teen nishaan</div>}
 {k === "long" && (
        <div style={at(110, 801, 38)}>Research cut-off · 22 Dec 2026 IST</div>
      )}
      {k === "snowDays" && (
        <div style={at(110, 692, 37)}>Barf kitne din tiki · illustration</div>
      )}
      {k === "scope" && (
        <AbsoluteFill style={{ background: paper }}>
          <div style={at(111, 111, 38, ink)}>
            IMD / All India · January–February · 1971–2024
          </div>
          <div style={at(110, 195, 65, ink)}>Winter MAX aur MIN</div>
          <Img
            src={staticFile("figure9.png")}
            style={{ position: "absolute", left: 100, width: 1720, top: 359 }}
          />
          <div style={at(110, 798, 44, ink)}>Green line / 1991–2020 normal</div>
        </AbsoluteFill>
      )}
      {grain && (
        <>
          <div
            style={{
              ...at(0, 79, 53),
              textAlign: "center",
              width: "100%",
              textShadow: "0 1px 10px black",
            }}
          >
            Grain filling / illustration
          </div>
          {["Suitable", "Excess heat"].map((v, i) => (
            <div
              key={v}
              style={{
                ...at(i ? 1303 : 615, 774, 47),
                transform: "translateX(-50%)",
                background: ink,
                padding: 14,
              }}
            >
              {v}
              <div
                style={{
                  width: 290,
                  height: 9,
                  marginTop: 16,
                  background: "#54636b",
                }}
              >
                <div
                  style={{
                    width:
                      100 * Math.min(i ? 0.55 : 1, ease((t - 20) / 13)) + "%",
                    background: i ? amber : ice,
                    height: 9,
                  }}
                />
              </div>
            </div>
          ))}
        </>
      )}
      {k === "study" && (
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(90deg,#101820f9,#101820af 63%,transparent)",
          }}
        >
          <div style={at(112, 210, 45, amber)}>
            Karnal / ICAR-NDRI &amp; IMD
          </div>
          <div style={{ ...at(110, 310, 72), width: 1190 }}>
            The effect of terminal heat stress on wheat production in Haryana's
            eastern zone
          </div>
          <div style={at(111, 692, 46, ice)}>
            Yogesh Kumar · Shivinder Singh
          </div>
        </AbsoluteFill>
      )}
      {k==="snowDays" && (
        <div style={{ ...at(110, 757, 34), display: "flex", gap: 7 }}>
          {Array.from({ length: 24 }, (_, i) => (
            <div
              key={i}
              style={{
                background: i < 3 || i > 19 ? "#485361" : ice,
                width: 27,
                height: i < 3 || i > 19 ? 17 : 46,
                opacity: ease((t - 19) * 5 - i),
              }}
            />
          ))}
        </div>
      )}
      {k === "dew" && (
        <AbsoluteFill
          style={{
            background: "#d1dce4",
            opacity: 0.81 * ease((a.u - 0.4) / 0.6),
          }}
        />
      )}
    </>
  );
}
