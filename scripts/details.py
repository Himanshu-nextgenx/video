"""Denser motion samples for the revised shots of the fixed-timing review."""
import json
import sys
from pathlib import Path

# First frame, exclusive end, spacing in frames. Keep the day/dawn cut sharp.
groups = {
    "city": [
        (360, 510, 5), (510, 630, 12),
        (1170, 1275, 6), (1275, 1380, 6),
        (2310, 2430, 3), (19590, 19800, 9), (21000, 21300, 6),
    ],
    "home": [
        (8790, 9000, 12), (19470, 19590, 6),
        (19800, 19890, 6), (19890, 20070, 8), (20070, 20250, 10),
        (20250, 20430, 8), (20430, 20760, 10),
        (20880, 21000, 10), (21300, 21600, 10),
    ],
}
inserts = json.loads(Path("src/inserts.json").read_text())
old = {int(p.stem) for p in Path("out/animatic").glob("*.jpg")}
keys = set()
for name in sys.argv[1:] or groups:
    for start, end, step in groups[name]:
        # Overwrite any older samples so an edit cannot flash back to the chair.
        keys.update(f for f in old if start <= f < end)
        keys.update(range(start, end, step))
        keys.add(end - 1)
        for a, b, _, kind, *_ in inserts:
            if start == a and kind in ("Physical", "Drama"):
                keys.update(a + round((b - a - 1) * v / 7) for v in range(8))
print(",".join(map(str, sorted(keys))))
