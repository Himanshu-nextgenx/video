import json,sys,shutil
from pathlib import Path
shots=json.load(open('edit-list.json'))
d=Path(sys.argv[1]);d.mkdir(exist_ok=True)
for s in shots:
 if s['chapter'] not in range(int(sys.argv[2]),int(sys.argv[3])+1):continue
 i,j=s['startFrame'],s['endFrameExclusive']
 choices=[p for p in Path('out/animatic').glob('*.jpg') if i<=int(p.stem)<j]
 if choices:
  frame=min(choices,key=lambda p:abs(int(p.stem)-(i*.26+j*.74)))
  shutil.copyfile(frame,d/frame.name)
