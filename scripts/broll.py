"""Prepare the silent B-roll edits from the downloaded archive originals."""
import os, shutil, subprocess
from pathlib import Path
ff = os.getenv("FFMPEG") or shutil.which("ffmpeg") or next(Path("/tmp/winterff/imageio_ffmpeg/binaries").glob("ffmpeg-linux*"))
root = Path("proof/archive")
public = Path("public/archive")
for name in ("modis.jpg", "fog3.jpg"):
    shutil.copyfile(root / name, public / name)

for src, dst, start, frames, framing in [
    ("epic-timelapse.mp4", "earthSpin", 18, 210, "crop=1080:1080"),
    ("him.mpg", "himalaya", 0, 120, "setsar=1"),
    ("sea.mp4", "seaHeight", 16, 210, "setsar=1"),
    ("farm0.webm", "wheatDetail", 4, 180, "scale=1280:720,crop=960:720:290:0"),
]:
    # Decode only the selected range. The source soundtrack is never included.
    subprocess.run([ff, "-v", "error", "-y", "-xerror", "-i", root / src, "-ss", str(start),
                    "-frames:v", str(frames), "-map", "0:v:0", "-an", "-vf", "fps=30," + framing,
                    "-c:v", "libx264", "-threads", "2", "-preset", "veryfast", "-crf", "16",
                    "-pix_fmt", "yuv420p", "-movflags", "+faststart", public / (dst+".mp4")], check=True)
    print(dst, flush=True)
