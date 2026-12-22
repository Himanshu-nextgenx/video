import sys
from pathlib import Path
from PIL import Image, ImageDraw
d=Path(sys.argv[1]);n=int(sys.argv[2]);w=int(sys.argv[3]);h=w*9//16
l=sorted(d.glob('*.jpg'),key=lambda f:int(f.stem))
out=Image.new('RGB',(n*w,((len(l)+n-1)//n)*(h+20)))
draw=ImageDraw.Draw(out)
for i,f in enumerate(l):
 x=i%n*w;y=i//n*(h+20)
 out.paste(Image.open(f).resize((w,h)),(x,y))
 draw.text((x+6,y+h),f.stem)
out.save(str(d)+'.jpg',quality=94)
