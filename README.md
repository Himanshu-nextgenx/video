# Is Baar Sardi Kahan Gayab Ho Gayi?

**Internal review cut, 22 December 2026 IST.** There is no recorded narration or timed transcript in the supplied media. The approved 1,814-word Hinglish narration is in [voiceover.txt](voiceover.txt). The edit uses twelve provisional 60-second chapters. There is no synthetic voice. The audio is an original mono effects and music bed.

## Review files

- [Opening minute](out/opening.mp4) and [closing minute](out/closing.mp4)
- [Revised shots from the exported film](out/revised-shots.jpg)
- [Full provisional edit](out/WinterDocumentary-animatic.mp4)
- [Twelve-chapter contact sheet](out/contact.jpg) and [every sequence](out/sequences.jpg)
- [Full-resolution sample frames](out/full/) and [render log](RENDER.md)
- [Asset and licence records](assets.json), [open proof and pickup checks](PROOF.md), [shot manifest](shots.json) and [visible edit intervals](edit-list.json)

The three MP4s are 960×540, H.264, 30 fps with AAC audio. Review rendering uses reduced shading and temporal sampling. Most motion between sampled frames is blended, so fast gestures and camera moves can ghost. The four live-action excerpts are decoded at 30 fps. The full Remotion path renders each frame independently at 1920×1080 and includes rack focus in the opening. A native 1080p movie has not been exported.

## Run

Run in this folder with Node 24 and npm. A working local installation is already present. On a fresh checkout use `npm ci` and `npx remotion browser ensure`. Remotion packages are pinned to 4.0.543. The production commands use Chromium SwiftShader with a 180-second timeout.

```sh
npm run check
npm run render:check
npm run studio
npm run still
npx remotion still src/index.ts WinterDocumentary out/terrain.png --frame=5461 --gl=swangle --timeout=180000
npm run preview
npx remotion render src/index.ts Chapter10 out/wheat.mp4 --codec=h264 --audio-codec=aac --gl=swangle --concurrency=1 --timeout=180000
npm run render
```

Studio exposes WinterDocumentary, Opening, and Chapter01 through Chapter12. The render scripts write out/Opening-1080.mp4 and out/WinterDocumentary-1080.mp4. On a CPU-only computer these can take many hours. For the optional sampled proof workflow, install Python 3, Pillow, NumPy, g++ and FFmpeg with libx264, then run `bash scripts/review.sh`. Use a clean output directory when changing the sampling plan. The review encoder is tied to the nominal cut. Use the Remotion commands for a retimed cut.

## Checking render startup

`npm run render:check` exercises frames 0–49 of WinterDocumentary at 1080p, including the transition from archive footage to the first 3D scene at frame 46. It writes [a short test](out/startup-check.mp4) separately from the full export. The first 3D frames can take considerably longer on software WebGL.

React Three Fiber 9.8.2 creates a deprecated Three.js clock internally. The CLI and programmatic renderer both use `scripts/fiber-config.cjs` to give only Fiber a Timer-backed implementation of the clock interface. The film still uses absolute Remotion frames for motion. The adapter can be removed once Fiber switches away from Clock. Restart Studio after changing bundler settings. Existing render jobs keep their original bundle.

## Timing and sound

1. Place the approved recording under public and put its relative filename in src/edit.json under voiceover. Set durationInFrames to the full recording length rounded up at 30 fps, including the end hold. Do not shorten the recording.
2. Replace the absolute shot starts in src/timing.json using the real cues, indexed by chapter and shot. Keep src/nominal.json as the reference choreography. The clock maps the measured interval onto each original shot. src/inserts.json uses absolute nominal frames for the additional coverage. Adjust insert boundaries against the recording where needed.
3. The single voice track runs throughout the master. Individual previews trim both tracks by the chapter offset. The current bed ends at 720 s. Rebuild or extend it for a longer recording. scripts/score.py and scripts/layers.py generate the original bed and Foley with NumPy. Check voice intelligibility, final words, cue placement, mono compatibility and true peaks on the actual mix.
4. Run the checks and review the stills before clearing evidence. proofCleared in src/edit.json controls the review labels. It does not grant rights. Confirm every item in PROOF.md and replace any uncleared image first.

## Editorial and technical notes

The sweater hangs on the chair only in the opening. The closing shot returns to an empty chair with the sweater folded on the table. The temperature dials, changing city light and balcony are built in src/city.ts. The final notebook, foggy street and globe are in src/recap.ts. The clock tower and street are illustrative locations. The clock faces convey time of day and do not identify observation times.

The base plan in src/time.ts contains 101 directed shots. src/Investigation.tsx adds archive, evidence and character inserts over that clock. edit-list.json expands the actual visible cuts. The June and December comparisons use the four-view EPIC image from NASA. The westward map uses geographic coordinates with a Natural Earth raster. src/physical.ts uses real elevation samples on a displaced mesh and projects the labels with the camera. The basin and weather paths are illustrative. No political boundaries, model output or observed storm tracks were invented.

The human scenes use licensed skinned models, seekable animation clips and procedural arm targeting. These are fictional reconstructions. Their hands and faces are stylized. There is no complete waking, dressing or sweater-removal performance. The mother presents a folded sweater. The researcher is an illustrative analyst and has no connection to the authors. Field, river, mountain and tea clips are credited as separate footage. The documents use actual page rasters where available. The PIB text is a marked extract, the station table is an attributed redraw and the seasonal outlook uses a locator instead of an original probability map. No live weather screen was passed off as a dated capture.

Do not distribute the research directory or release these review MP4s publicly. Check the IMD reproduction permissions, ICIMOD marked excerpt, source-specific credits and share-alike terms in the proof checklist first.
