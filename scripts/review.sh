#!/bin/bash
# Fixed 12-minute CPU review. For custom timings or final VO use npm run render.
set -euo pipefail
npm run check
cmp src/timing.json src/nominal.json
mkdir -p out/animatic
node scripts/frames.cjs out/animatic 0,24,58,84,105,117,143,174,207,236,240,270,310,351,360,379,398,411,426,465,501,510,555,598,641,692,744,750,840,865,884,907,931,952,960,976,1010,1030,1160,1170,1210,1269,1275,1330,1378,1380,1420,1460,1500,1540,1580,1619,1620,1650,1670,1690,1710,1730,1750,1770,1799 .5 1
python3 scripts/sample.py > /dev/null
for chapter in {1..11}; do
 keys=$(python3 -c "import json;print(','.join(str(i) for i in json.load(open('out/keys.json')) if i//1800==$chapter))")
 node scripts/frames.cjs out/animatic "$keys" .5 1
done
keys=$(python3 scripts/update.py)
if [ -n "$keys" ]; then node scripts/frames.cjs out/upgraded "$keys" .5 1; fi
python3 scripts/integrate.py {0..11}
# Preserve fine gestures, needle travel and the change in light in the revised shots.
for setname in city home; do
  node scripts/frames.cjs out/animatic "$(python3 scripts/details.py "$setname")" .5 1
done
python3 scripts/motion.py
python3 scripts/encode.py {1..10}
bash scripts/finalize.sh
python3 scripts/board.py
python3 scripts/gallery.py out/revised-gallery 1 12
python3 scripts/sheet.py out/revised-gallery 5 352
cp out/revised-gallery.jpg out/sequences.jpg
