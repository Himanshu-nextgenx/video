import nominal from "./nominal.json";
import edit from "./edit.json";
import starts from "./timing.json";
import lines from "./lines.json";
export type Shot = {
  chapter: number;
  id: string;
  startFrame: number;
  endFrameExclusive: number;
  spokenCue: string;
  scene: string;
  camera: string;
  action: string;
  evidenceStatus: string;
  source: string;
  soundCue: string;
  transition: string;
};
const plans = [
  [
    "Terrace|rim to knit|cup|2|spoon",
    "Terrace|lateral settle|maximum|2|warm pad",
    "Terrace|match|prior|1|silence",
    "Dials|paired push|difference|1,2|click",
    "Terrace|detail|sleeve||cloth",
    "Record|track|station|2|paper",
    "Record|hold|minimum|2|room",
    "City|day to dawn match|dawn|2|street",
    "Terrace|push|memory||cloth",
    "Bars|locked|dates|1,2|wind",
  ], // CHAPTERS
  [
    "Bars|locked|maxBars|1,2|pad|0|cut",
    "Bars|locked|minBars|1,2|pad|1|cut",
    "Bars|locked|compare|1,2|pad|2|cut",
    "Bars|locked|normal|2|pad|3|cut",
    "Bars|locked|calendar|1,2|pad|4|cut",
    "Bars|locked|benchmark|2|pad|5|cut",
    "Bars|locked|derived|2|pad|6|cut",
    "EarthLab|dolly / hold|globe||pad|7|match",
  ],
  [
    "EarthLab|dolly / hold|school||pad|0|cut",
    "EarthLab|dolly / hold|tilt|5|pad|1|cut",
    "EarthLab|dolly / hold|winter|5|pad|2|cut",
    "EarthLab|dolly / hold|torch||pad|3|cut",
    "EarthLab|dolly / hold|ellipse||pad|4|cut",
    "EarthLab|dolly / hold|terminator|5|pad|5|match",
    "EarthLab|orbit|orbit|5|pad|6|cut",
    "EarthLab|orbit|india||pad|7|cut",
  ],
  [
    "RegionalTerrain|track west|west|6|pad|0|cut",
    "RegionalTerrain|dolly / hold|flow|7|pad|1|cut",
    "RegionalTerrain|dolly / hold|system|6|pad|2|cut",
    "SnowBasin|dolly / hold|rise|7|water / wind|3|cut",
    "RegionalTerrain|dolly / hold|iran|4|pad|4|cut",
    "RegionalTerrain|dolly / hold|forecast|4|pad|4|cut",
    "SnowBasin|dolly / hold|peaks||water / wind|5|cut",
    "SnowBasin|dolly / hold|plain||water / wind|6|cut",
  ],
  [
    "CloudSection|dolly / hold|sunset|8|pad|0|cut",
    "CloudSection|dolly / hold|night|8|pad|1|cut",
    "SkyStudy|field to night sky|escape|8|pad|2|cut",
    "CloudSection|dolly / hold|returnIR|8|pad|3|cut",
    "CloudSection|dolly / hold|net|8|pad|4|cut",
    "Bedroom|night push|blanket|8|pad|5|cut",
    "CloudSection|dolly / hold|winds|7|pad|6|cut",
    "CloudSection|dolly / hold|clear|7|pad|7|cut",
    "Terrace|macro|dew||street|8|cut",
  ],
  [
    "Road|dolly / hold|mist||street|0|cut",
    "Road|dolly / hold|visibility||street|1|cut",
    "Road|dolly / hold|wave|9|street|2|cut",
    "Road|dolly / hold|coldDay|9|street|2|cut",
    "Commute|rider POV|measures|9|street|3|cut",
    "Road|dolly / hold|outlook|3|street|4|cut",
    "Road|dolly / hold|likely|3|street|5|cut",
    "EarthLab|orbit|east||pad|6|cut",
  ],
  [
    "EarthLab|orbit|ocean|10|pad|0|match",
    "Pacific|dolly / hold|neutral|10|pad|1|cut",
    "Pacific|dolly / hold|convection|10|pad|2|cut",
    "Buoy|water-level drift|trades|10|pad|3|cut",
    "EarthLab|orbit|tele|10|pad|4|cut",
    "Pacific|dolly / hold|enso|3|pad|5|cut",
    "Pacific|dolly / hold|attribution|10|pad|6|cut",
    "SkyStudy|windsock track|local|10|pad|7|cut",
    "Pacific|dolly / hold|horizon|10|pad|8|cut",
  ],
  [
    "Album|dolly / hold|album||paper|0|cut",
    "Album|dolly / hold|tests||paper|1|cut",
    "Album|dolly / hold|record||paper|2|cut",
    "Album|dolly / hold|country|11|paper|3|cut",
    "Album|dolly / hold|season|12|paper|4|cut",
    "Album|dolly / hold|scope|13|paper|5|cut",
    "Album|dolly / hold|little|11|paper|6|cut",
    "Album|dolly / hold|mean||paper|7|cut",
  ],
  [
    "Elastic|overhead track|band||pad|0|cut",
    "Curve|locked|shift||pad|1|cut",
    "Curve|locked|overlap||pad|2|cut",
    "Curve|locked|tail||pad|3|cut",
    "Carbon|molecular close-up|greenhouse||pad|4|cut",
    "EarthLab|dolly / hold|radiation||pad|5|cut",
    "WheatField|dolly / hold|ray||wind|6|cut",
    "WheatField|macro|awn||wind|7|cut",
  ],
  [
    "WheatField|dolly / hold|field||wind|0|cut",
    "WheatField|dolly / hold|wind||wind|1|cut",
    "WheatField|dolly / hold|crop||wind|2|cut",
    "WheatField|macro|grain|14|wind|3|cut",
    "WheatField|macro|short|14|wind|3|cut",
    "WheatField|dolly / hold|study|14|wind|4|cut",
    "WheatField|dolly / hold|timing|14|wind|5|cut",
    "SnowBasin|dolly / hold|ridge||water / wind|6|match",
    "SnowBasin|dolly / hold|river||water / wind|7|cut",
  ],
  [
    "SnowBasin|dolly / hold|basin||water / wind|0|cut",
    "SnowBasin|dolly / hold|melt||water / wind|1|cut",
    "SnowBasin|dolly / hold|update|15|water / wind|2|cut",
    "SnowBasin|dolly / hold|snowDays|15|water / wind|3|cut",
    "SnowClock|time-lapse arc|storage|15|water / wind|4|cut",
    "SnowBasin|dolly / hold|period|15|water / wind|5|cut",
    "Terrace|kettle close-up|pour||water|6|match",
    "City|clock push|recall|1,2|street|7|cut",
  ],
  [
    "Notebook|desk reveal|wide|1,2|street|0|cut",
    "Notebook|push to readings|answer|1,2|street|1|cut",
    "Terrain|plains to mountains|nw|3|street|1|cut",
    "FogLane|low track|january||street|2|cut",
    "OrbitIndia|orbital approach|long|11|street|3|cut",
    "Terrace|overhead|fold||street|4|cut",
    "City|balcony sunrise|question||street|5|cut",
    "Terrace|dolly / hold|end||street|6|cut",
  ],
];
export const shots: Shot[] = plans.flatMap((list, i) =>
  list.map((desc, j) => {
    const [
      scene,
      camera,
      action,
      source,
      soundCue = "wind",
      cue,
      transition = "cut",
    ] = desc.split("|");
    const startFrame = starts[i][j],
      endFrameExclusive =
        starts[i][j + 1] ?? starts[i + 1]?.[0] ?? edit.durationInFrames;
    return {
      chapter: i + 1,
      id: "C" + (i + 1) + "-" + action,
      startFrame,
      endFrameExclusive,
      spokenCue:
        lines[i][+(cue ?? (i ? j : [0, 0, 1, 2, 4, 5, 6, 7, 8, 9][j]))],
      scene,
      camera,
      action,
      evidenceStatus: source.split(",").some((n) => ["2", "3", "4"].includes(n))
        ? "REVIEW"
        : source
          ? "SOURCED"
          : "ILLUSTRATION",
      source,
      soundCue,
      transition,
    };
  }),
);
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
export function clock(f: number) {
  const shot = shots.find((s) => f >= s.startFrame && f < s.endFrameExclusive)!;
  const t = f - shot.startFrame,
    p = t / (shot.endFrameExclusive - shot.startFrame);
  const chapter = nominal[shot.chapter - 1],
    j = starts[shot.chapter - 1].indexOf(shot.startFrame);
  const base = chapter[j],
    span = (chapter[j + 1] ?? chapter[0] + 1800) - base;
  // Map the real shot interval onto its approved choreography without touching audio.
  const phase = (t * span) / (shot.endFrameExclusive - shot.startFrame);
  return {
    ...shot,
    t: phase,
    shotFrame: t,
    p,
    u: ease(p),
    f,
    sec: f / 30,
    local: base - chapter[0] + phase,
  };
}
export type Clock = ReturnType<typeof clock>;
