# Render record · 22 December 2026

## Delivered for internal review

|File|Picture|Duration|Sound|
|---|---|---|---|
|out/opening.mp4|960×540 H.264 30 fps|1,800 frames / 60 s|AAC mono 48 kHz|
|out/closing.mp4|960×540 H.264 30 fps|1,800 frames / 60 s|AAC mono 48 kHz|
|out/WinterDocumentary-animatic.mp4|960×540 H.264 30 fps|21,600 frames / 720 s|AAC mono 48 kHz|

The host presented four logical CPUs and no accessible GPU. Hardware ANGLE could not create WebGL. SwiftShader worked. At full resolution the opening frame took about 23 seconds including shader setup and the next sampled frame about 10 seconds. A native 1080p continuous export has not been run. The brief allows a provisional animatic in the absence of recorded VO. Each Remotion composition is configured for 1920×1080 at 30 fps.

The CPU review path rendered selected frames through Remotion and ThreeCanvas, then blended within intervals and encoded via FFmpeg. It uses reduced shading, fewer wheat instances, simpler shadows and no focal blur. The four video inserts include 510 frames at 30 fps, using the original footage with a composited attribution area. The indexed JPEG cache contains 1,663 samples including these video frames. Sampled camera motion, hands, graphics and steam may exhibit ghosting or holds. Do not use this proxy as a native motion master.

## Chair and sweater revision

The draped sweater appears from frame 46 through 154. The chair returns empty for the last ten seconds. The dew, pouring and overhead shots omit it. The revised edit replaces repeated views with calibrated dial faces, a matched city view in two lighting conditions, a day-to-night skyline, a field notebook, a terrain flyover, a bicycle in fog and a globe approaching India. The revised views use the existing evidence and keep the approved narration unchanged.

The review includes 456 freshly rendered samples across chapters 1, 2, 5, 11 and 12. The original audio bed and chapter lengths are preserved. The revised shot sheet comes from the encoded movie. Four native 1920×1080 stills in out/full show the dials, city, notebook and folded garment at frames 470, 1210, 19998 and 20940.

The encoder now converts full-range JPEG levels to limited-range YUV before blending. Checked 16 decoded frames against the Remotion review stills. The highest per-channel mean absolute error was 2.44 on a 0–255 scale. Sampled frames in the opening and closing excerpts matched the corresponding movie frames pixel for pixel. See out/revised-frames.log.

## Checks and fixes

- Read both project briefs. Checked all 97 VO paragraphs against the marked VO sections. Exact text matches. No timed recording was available for speech, lip sync, loudness-under-speech or phone listening checks.
- TypeScript, shot identity and frame coverage passed. The 101 base shots plus 30 inserts produce 125 visible intervals. The longest is 13 s. All eleven chapter joins have samples on both sides. See shots.json and edit-list.json.
- Rendered the minute before expanding the film. Corrected the sleeve and chair intersection, framing around the steel cup, the day/night match and station header crop. Reviewed native-resolution samples in out/full. The original sample at frame 0 predates the archival opening added by add.md.
- Checked the MAX and MIN years and signs, derived normal, seasonal baseline and snow metric. Repaired hidden map overlays, the Rajasthan label clearance, document magnification, reversed text on the calendar, phone occlusion and folded sweater placement. Several dated source crops remain unavailable as described in PROOF.md.
- Inspected the upgraded rig poses, report crops and clip frames. The rigged people have limited fingers and face controls. They cannot perform all requested fine gestures or fully realistic garment changes. The studio version is a stylized reconstruction.
- Repeated isolated renders of frames 143, 2587 and 20939 were byte-identical before the additional inserts. One SwiftShader JPEG at 8069 differed in one 8×8 block, with mean absolute channel difference below 0.001 on a 0–255 scale. The frame clock uses no accumulated scene time.
- out/contact.jpg contains one example from every chapter. out/sequences.jpg contains one frame per visible interval. The full MP4 serves as the motion review for all sections.
- Checksums for the referenced local files and non-black sample checks are in out/verification.log. Full decode, black detection and audio measurements are in out/decode.log. The self-generated mono bed measures about −31.2 LUFS integrated with a −7.4 dBTP peak. That leaves room for a future voice track. The final programme loudness target is pending the recording.

## Outstanding before publication

Record and align the supplied script without compressing it. Reassess date-sensitive lines on the publication date, obtain permissions or replace restricted pages and finish a native-frame render and playback review. The supplied cut has research-review flags and no synthetic narration.
