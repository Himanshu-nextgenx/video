# Offline original, seeded Foley. Keep the narration headroom of the approved rough cut.
import numpy as np, wave, json
from pathlib import Path
R=48000
rng=np.random.default_rng(534)
src=Path('public/ambience.wav')
with wave.open(str(src)) as f:
 y=np.frombuffer(f.readframes(f.getnframes()),dtype='<i2').astype('float32')/32768
def add(s,len_,fn):
 n=int(s*R);x=np.arange(int(R*len_))/R
 y[n:n+len(x)]+=fn(x)*np.sin(np.pi*x/len_)**2
def rub(x):
 n=rng.normal(0,1,len(x))
 return .035*np.convolve(n,np.ones(9)/9,mode='same')*(1+.36*np.sin(x*91))
for i,j,k,kind,*_ in json.load(open('src/inserts.json')):
 if kind=='Evidence' or k=='calendar':
  add(i/30,.64,rub);add((i+.3*(j-i))/30,.73,lambda x:.61*rub(x))
 if k in ['handoff','cupboard','carry']:add(i/30+.24,.87,lambda x:rub(x)*.69)
 if k in ['farmer','farm0','farm4']:add(i/30,(j-i)/30,lambda x:rub(x)*.47)
for t in [17.2,17.72,18.23,18.74,19.25,19.76]:
 add(t,.26,lambda x:rub(x)+.044*np.sin(2*np.pi*(115*x-93*x*x)))
for t in [1.4,3.2,52,54,180,307,311,542,550,688]:
 for delay,f in [(0,1980),(.234,2520)]:
  add(t+delay,.23,lambda x:.008*np.sin(2*np.pi*(f*x+257*x*x+7*np.sin(26*x))))
for t in [11.66,31.63,454.45]:
 a=int(t*R);r=np.arange(17280)/17280
 y[a:a+len(r)]*=1-.97*np.sin(np.pi*r)**2
with wave.open('public/soundscape.wav','wb') as f:
 f.setparams((1,2,R,0,'NONE',''));f.writeframes(np.int16(np.clip(y,-1,1)*32767).tobytes())
