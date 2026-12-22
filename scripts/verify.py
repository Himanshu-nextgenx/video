import json,subprocess,os,hashlib
from pathlib import Path
from PIL import Image,ImageStat
from shutil import which
ffprobe=which('ffprobe') or 'node_modules/@remotion/compositor-linux-x64-gnu/ffprobe'
for p in ['out/opening.mp4','out/closing.mp4','out/WinterDocumentary-animatic.mp4']:
 v,a=json.loads(subprocess.check_output([ffprobe,'-loglevel','error','-show_streams','-of','json',p]))['streams']
 print(p,v['width'],v['height'],v['nb_frames'],v['r_frame_rate'],v['duration'],a['duration'],v['codec_name'],a['codec_name'])
 assert v['width']*9==v['height']*16 and v['r_frame_rate']=='30/1' and int(v['nb_frames'])==(21600 if 'Documentary' in p else 1800)
 assert abs(float(v['duration'])-float(a['duration']))<.04
 assert v['codec_name']=='h264' and a['codec_name']=='aac'
for item in json.load(open('assets.json')):
 assert hashlib.sha256(Path(item['file']).read_bytes()).hexdigest()==item['sha256']
print('Asset hashes verified')
images=list(Path('out/animatic').glob('*.jpg'))
for path in images:
 im=Image.open(path)
 assert im.size==(960,540)
 im.draft('L',(96,54))
 assert ImageStat.Stat(im).mean[0]>9,path
print(len(images),'non-black samples')
for c in range(1,12):
 for frame in [c*1800-1,c*1800]:
  assert Path(f'out/animatic/{frame}.jpg').exists()
print('Both sides of 11 chapter joins present')
