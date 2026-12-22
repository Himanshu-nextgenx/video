from pathlib import Path
import sys,json,subprocess,os,shutil
ff=os.getenv("FFMPEG") or shutil.which("ffmpeg") or next(Path('/tmp/winterff/imageio_ffmpeg/binaries').glob('ffmpeg-linux*'))
out=Path("out")
if sys.argv[1]=='join':
 files=[out/f'part{i}.mp4' for i in range(12)]
 assert all(p.is_file() for p in files)
 (out/'edl').write_text(''.join(f'file {p.name}\n' for p in files))
 subprocess.run([ff,'-v','error','-y','-f','concat','-safe','0','-i','out/edl','-i','public/soundscape.wav','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart','out/WinterDocumentary-animatic.mp4'],check=True)
 quit()
subprocess.run(['g++','-march=native','-O3','scripts/frames.cpp','-o','out/between'],check=True)
cuts=set(sum(json.load(open('src/timing.json')),[])+[1275,21600]+[f for row in json.load(open('src/inserts.json')) for f in row[:2]])
for c in map(int,sys.argv[1:]):
 start=1800*c
 end=start+1800
 frames=sorted(int(p.stem) for p in Path('out/animatic').glob('*.jpg') if start<=int(p.stem)<end)
 assert all(i in frames for i in cuts if start<=i<end)
 assert all(i in frames for i in json.load(open('out/keys.json')) if start<=i<end)
 seq=out/f'sequence{c}.txt'
 seq.write_text(''.join(f'{i} {j} {int(j in cuts)}\n' for i,j in zip(frames,frames[1:]+[end])))
 print(c,len(frames),flush=True)
 # Raw YUV drops the JPEG range metadata. Convert to limited range before blending.
 d=subprocess.Popen([ff,'-v','error','-threads','1','-f','mjpeg','-i','pipe:','-threads','1','-vf','scale=in_range=full:out_range=tv','-pix_fmt','yuv420p','-f','rawvideo','pipe:'],stdin=subprocess.PIPE,stdout=subprocess.PIPE)
 m=subprocess.Popen(['out/between',seq,str(end)],stdin=d.stdout,stdout=subprocess.PIPE)
 e=subprocess.Popen([ff,'-y','-loglevel','error','-f','rawvideo','-s','960x540','-pix_fmt','yuv420p','-r','30','-i','pipe:','-c:v','libx264','-threads','3','-preset','ultrafast','-crf','16',out/f'part{c}.mp4'],stdin=m.stdout)
 d.stdout.close();m.stdout.close()
 for i in frames:d.stdin.write((out/'animatic'/f'{i}.jpg').read_bytes())
 d.stdin.close()
 assert d.wait()==m.wait()==e.wait()==0
 print('done',c,flush=True)
