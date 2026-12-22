import numpy as np, wave
R=48000
rng=np.random.default_rng(104)
def smooth(t):
 t=np.clip(t,0,1)
 return t*t*(3-2*t)
def noise(t,hz):
 return np.interp(t,np.arange(-2,63,1/hz),rng.standard_normal(65*hz))
def note(t,hz):return np.sin(2*np.pi*t*hz)
with wave.open('public/ambience.wav','wb') as file:
 file.setparams((1,2,R,0,'NONE',''))
 for c in range(12):
  t=np.arange(60*R)/R
  time=c*60+t
  y=.027*noise(t,193)+.009*noise(t,1107)+.002*noise(t,9000)
  y*=.58+.23*np.sin(.93*time)+.16*np.sin(.33*time)
  for i,hz in enumerate([73.416,110,146.832,220,293.664,329.628,440]):
   amp=.015*(1+np.sin(time*.23+i*1.78))**1.5/(1+i*.35)
   if c==0:amp*=1-smooth(t-7)*(1-smooth(t-15))
   y+=amp*(note(time,hz)+.55*note(time,hz*1.002))
  if c in [0,4,5,11]:
   for start in [2,19,40,53]:
    x=t-start
    y+=np.exp(-(x/3)**2)*(.018*note(x,82+.8*np.tanh(-x))+.02*noise(t,323))
   x=t-4
   y+=.007*(note(x,514)+note(x,408))*smooth(x*14)*smooth((.42-x)*11)
  if c==0:
   x=t-.22
   for hz in [1780,2910,4710,6540]:y+=.108*note(x,hz)*np.exp(-np.maximum(0,x)*12)*(x>0)
   x=t-12.05
   y+=.09*noise(t,6540)*np.exp(-abs(x)*122)
   for start in [17.3,25.2,29,46.4]:
    y+=.021*noise(t,5560)*np.exp(-abs(t-start)*3.2)
  if c in [10,11]:
   mask=smooth((time-606)/7)*smooth((664-time)/2)
   y+=mask*(.035*noise(t,1850)+.011*noise(t,9860))
   for start in rng.uniform(0,60,450):
    i=int(start*R);x=t[i:i+4400]-start
    y[i:i+4400]+=mask[i]*.036*note(x,rng.uniform(440,1290)*(1+x*3))*np.exp(-x*51)
  y*=smooth((720-time)/6)*smooth(time*10)
  file.writeframes(np.int16(32767*np.clip(y,-1,1)).tobytes())
