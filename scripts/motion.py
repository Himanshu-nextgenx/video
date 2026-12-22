"""Use the original clip cadence within each review insert, retaining the rendered attribution."""
import json,os,subprocess,shutil,sys
windows=json.load(open("src/windows.json"))
from pathlib import Path
ff=os.getenv('FFMPEG') or shutil.which('ffmpeg') or next(Path('/tmp/winterff/imageio_ffmpeg/binaries').glob('ffmpeg-linux*'))
for i,j,k,kind,*_ in json.load(open('src/inserts.json')):
 if kind!='Footage' or len(sys.argv)>1 and k not in sys.argv[1:]:continue
 # Keep the original lower strip for the wheat clip. Portrait material fits the right-hand opening.
 if k in windows:
  x,y,w,h=(n//2 for n in windows[k])
  layers=f'[1]scale={w}:{h}[clip];[0][clip]overlay=x={x}:y={y}:shortest=1'
 elif k=='farm0':layers='[1]scale=960:540,crop=960:354:0:0[clip];[0][clip]overlay=x=0:y=0:shortest=1'
 else:layers='[1]scale=538:540:force_original_aspect_ratio=increase,crop=538:540[clip];[0][clip]overlay=x=422:y=0:shortest=1'
 subprocess.run([ff,'-v','error','-y','-loop','1','-framerate','30','-i',f'out/upgraded/{i}.jpg','-i',f'public/archive/{k}.mp4','-filter_complex',layers,'-an','-frames:v',str(j-i),'-q:v','2','-start_number',str(i),'out/animatic/%d.jpg'],check=True)
 print(k,j-i,flush=True)
