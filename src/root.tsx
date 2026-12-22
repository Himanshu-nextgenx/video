import edit from "./edit.json";
import { Composition } from "remotion";
import { Film } from "./film";
import starts from "./timing.json";
export const Root = () => (
  <>
    {[0, -1, ...starts.map((_, i) => i + 1)].map((c) => (
      <Composition
        key={c}
        id={
          c === 0
            ? "WinterDocumentary"
            : c === -1
              ? "Opening"
              : "Chapter" + String(c).padStart(2, "0")
        }
        component={Film}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={
          c === 0
            ? edit.durationInFrames
            : c === -1
              ? 1800
              : (starts[c]?.[0] ?? edit.durationInFrames) - starts[c - 1][0]
        }
        defaultProps={{ offset: starts[c - 1]?.[0] ?? 0, vo: edit.voiceover }}
      />
    ))}
  </>
);
