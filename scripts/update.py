import json,sys
from pathlib import Path
scenes=json.load(open('src/inserts.json'))
keys=set()
history=sorted(int(p.stem) for p in Path('out/animatic').glob('*.jpg'))
for i,j,action,kind,*_ in scenes:
 if len(sys.argv)>1 and kind not in sys.argv[1:]:continue
 keys.update(f for f in history if i<=f<j)
 keys.update([i,j-1])
 n={'Drama':7,'Terrain':9,'Archive':1,'Evidence':12,'Physical':7,'Footage':5}[kind]
 for k in range(n):keys.add(i+round((j-i-1)*k/n))
print(','.join(str(k) for k in sorted(keys) if not Path(f'out/upgraded/{k}.jpg').exists()))
