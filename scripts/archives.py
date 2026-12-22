from PIL import Image
from pathlib import Path
import math,json,subprocess,os,shutil
ff=os.getenv('FFMPEG') or shutil.which('ffmpeg') or next(Path('/tmp/winterff/imageio_ffmpeg/binaries').glob('ffmpeg-linux*'))
d=Path('proof/archive');out=Path('public/archive')
for key in ['fog0.jpg','fog1.jpg','farm4.jpg','epic']:
 im=Image.open(d/key);im.load();im.thumbnail((2304,1800));im.convert('RGB').save(out/(key.split('.')[0]+'.jpg'),quality=94)
for i,p,key in [(1,6,'delhi'),(9,1,'cold'),(12,1,'annual'),(14,10,'karnal')]:
 subprocess.run(['pdftoppm','-f',str(p),'-l',str(p),'-singlefile','-scale-to','2700','-png',f'proof/{i}.pdf',out/key],check=True)
# Planar elevation grid resampled from Web Mercator tiles to regular geographic spacing.
tiles={}
for x in range(21,24):
 for y in range(12,14):tiles[x,y]=Image.open(d/('terrain' if (x,y)==(22,12) else f'hgt{x}-{y}')).convert('RGB')
def elev(lon,lat):
 x=(lon+180)*32/360;y=16*(1-math.asinh(math.tan(math.radians(lat)))/math.pi)
 r,g,b=tiles[int(x),int(y)].getpixel((int((x%1)*256),int((y%1)*256)))
 return round(r*256+g+b/256-32768)
Path('src/heights.json').write_text(json.dumps([elev(65+x*.125,39-y*.125) for y in range(121) for x in range(193)]))
for key,length in [('chai1.ogv',10),('farm0.webm',10),('snow1.webm',4.8),('snow2.webm',9)]:
 dst=out/(key.split('.')[0]+'.mp4')
 subprocess.run([ff,'-loglevel','error','-y','-i',d/key,'-t',str(length),'-an','-vf',"fps=30,scale='min(1280,iw)':-2",' -pix_fmt'.strip(),'yuv420p','-preset','veryfast','-crf','18',dst],check=True)
 subprocess.run([ff,'-loglevel','error','-y','-ss','2','-i',dst,'-frames:v','1','-vf','scale=400:-2',d/(key+'.jpg')],check=True)
