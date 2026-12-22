"""Additional sampling by action for the fixed 30 fps review. Include all existing cache keys."""
from pathlib import Path
import json,sys
steps = dict(fog3=6,modis=7,earthSpin=42,himalaya=24,seaHeight=42,wheatDetail=30,
            sunset=8,night=8,escape=6,blanket=6,measures=5,local=6,band=6,tail=6,greenhouse=5,storage=7,
            album=7,tests=6,record=7,little=9,scope=8,trades=5,mean=6)
old = {int(p.stem) for p in Path("out/animatic").glob("*.jpg")}
keys=set()
for shot in json.load(open("edit-list.json")):
 k=shot["action"]
 if k not in steps or len(sys.argv)>1 and k not in sys.argv[1:]: continue
 start,end=shot["startFrame"],shot["endFrameExclusive"]
 keys.update(i for i in old if start<=i<end)
 keys.update(range(start,end,steps[k]))
 keys.add(end-1)
 if shot['scene'] in ('Archive','Footage'):
  n=5 if shot['scene']=='Footage' else 1
  keys.update(start+round((end-start-1)*v/n) for v in range(n))
print(','.join(map(str,sorted(keys))))
