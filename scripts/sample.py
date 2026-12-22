import json,sys
from pathlib import Path
keys=set()
for s in json.load(open('shots.json')):
 i,j=s['startFrame'],s['endFrameExclusive']
 if i<1800:continue
 steps=12 if s['action'] in 'maxBars minBars shift ellipse orbit west flow melt east grain convection'.split() else 4
 keys.update(i+round((j-i-1)*k/steps) for k in range(steps+1))
keys.update([2460,2476,2490,2130,2180,2190,12959,20099])
Path('out/keys.json').write_text(json.dumps(sorted(keys)))
print(','.join(str(k) for k in sorted(keys) if not Path(f'out/animatic/{k}.jpg').exists()))
