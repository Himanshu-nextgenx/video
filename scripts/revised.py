"""Compare frames decoded from the review exports with the rendered stills."""
import io
import os
import shutil
import subprocess
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageStat

ff = os.getenv("FFMPEG") or shutil.which("ffmpeg") or next(
    Path("/tmp/winterff/imageio_ffmpeg/binaries").glob("ffmpeg-linux*")
)
frames = [
    143, 470, 618, 1212, 1329, 2412, 8838, 19554,
    19698, 19986, 20150, 20354, 20620, 20940, 21252, 21450,
]
movie = "out/WinterDocumentary-animatic.mp4"


def decode(path, k):
    data = subprocess.check_output([
        ff, "-v", "error", "-ss", f"{k / 30:.8f}", "-i", path,
        "-frames:v", "1", "-f", "image2pipe", "-vcodec", "ppm", "pipe:1",
    ])
    return Image.open(io.BytesIO(data)).convert("RGB")


board = Image.new("RGB", (1920, 4 * 298), "#0b1a25")
draw = ImageDraw.Draw(board)
for i, f in enumerate(frames):
    sample = decode(movie, f)
    rendered = Image.open(f"out/animatic/{f}.jpg").convert("RGB")
    error = max(ImageStat.Stat(ImageChops.difference(sample, rendered)).mean)
    # Allow chroma subsampling and lossy encoding, catch range or frame shifts.
    assert error < 6, (f, error)
    if f < 1800 or f >= 19800:
        excerpt = decode("out/opening.mp4" if f < 1800 else "out/closing.mp4", f % 1800)
        assert not ImageChops.difference(sample, excerpt).getbbox(), f
    x, y = 480 * (i % 4), 298 * (i // 4)
    board.paste(sample.resize((480, 270), Image.Resampling.LANCZOS), (x, y))
    draw.text((x + 11, y + 276), f"{f // 1800:02d}:{f // 30 % 60:02d}  /  {f % 30:02d}", fill="#cae5ee")
    print(f, round(error, 3), flush=True)
board.save("out/revised-shots.jpg", quality=95)
