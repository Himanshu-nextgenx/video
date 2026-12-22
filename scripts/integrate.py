from pathlib import Path
import sys,json,shutil
folder=Path('out/animatic')
new=Path('out/upgraded')
scenes=json.load(open('src/inserts.json'))
pending=[]
for c in map(int,sys.argv[1:]):
 for i,j,k,kind,*_ in scenes:
  if i//1800!=c:continue
  keys=[int(f.stem) for f in folder.glob('*.jpg') if i<=int(f.stem)<j]+[i,j-1]
  n={'Drama':7,'Terrain':9,'Archive':1,'Evidence':12,'Physical':7,'Footage':5}[kind]
  keys+=[i+round((j-i-1)*v/n) for v in range(n)]
  pending.extend(x for x in keys if not (new/f'{x}.jpg').is_file())
  if not (folder/f'{j}.jpg').exists() and not any(r[0]==j for r in scenes):
   next_frame=min(int(p.stem) for p in folder.glob('*.jpg') if int(p.stem)>j)
   shutil.copyfile(folder/f'{next_frame}.jpg',folder/f'{j}.jpg')
assert not pending,pending
for f in new.glob('*.jpg'):
 if int(f.stem)//1800 in map(int,sys.argv[1:]):shutil.copyfile(f,folder/f.name)
