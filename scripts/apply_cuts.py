"""Refresh edited intervals only. Never copy frames from old test renders outside the list."""
import json, shutil, sys
from pathlib import Path
from PIL import Image
edits = json.loads(Path("src/inserts.json").read_text())
for name in sys.argv[1:]:
    keys = list(map(int,Path("out/"+name+".keys").read_text().strip().split(",")))
    for k in keys:
        frame=Path(f"out/cutaways/{k}.jpg")
        with Image.open(frame) as image:
            assert image.size==(960,540), k
        shutil.copyfile(frame,Path("out/animatic")/frame.name)
        if (Path("out/upgraded")/frame.name).exists() or any(i<=k<j for i,j,*_ in edits):
            shutil.copyfile(frame,Path("out/upgraded")/frame.name)
    print(name,len(keys))
