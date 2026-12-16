import json, numpy as np, wave
SR=48000
L=json.load(open("voice/words.json",encoding="utf8"))["lines"]
LS=lambda i:L[i]["s"]
rng=np.random.default_rng(7)
with wave.open("voice/voice48.wav") as w:
    v=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768
N=len(v); sfx=np.zeros(N,dtype=np.float32)
def add(t,x,g=1.0):
    i=int(t*SR); 
    if i<0 or i>=N: return
    x=x[:N-i]; sfx[i:i+len(x)]+=x*g
def env(n,a=0.002,d=0.05):
    e=np.ones(n); na=int(a*SR); e[:na]=np.linspace(0,1,na); e*=np.exp(-np.arange(n)/(d*SR)); return e
def click(f=2200):
    n=int(0.05*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*f*t)*0.4+rng.normal(0,0.5,n))*env(n,0.0005,0.012)
def thud():
    n=int(0.5*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*(90-60*t)*t)+rng.normal(0,0.15,n))*env(n,0.001,0.12)
def noise(dur,lo=0.3):
    n=int(dur*SR); x=rng.normal(0,1,n); k=np.ones(int(SR/3000))/int(SR/3000); return np.convolve(x,k,"same")*lo
def ding():
    n=int(0.7*SR); t=np.arange(n)/SR; return (np.sin(2*np.pi*1320*t)+0.4*np.sin(2*np.pi*1980*t))*env(n,0.002,0.2)
def step():
    n=int(0.12*SR); return rng.normal(0,1,n)*env(n,0.002,0.025)*0.6
# typing: user message, AI replies
for k in range(14): add(LS(2)+2.4+k/14,click(1800+rng.integers(0,600)),0.5)
for k in range(30): add(LS(2)+3.6+k/26,click(2400+rng.integers(0,500)),0.3)
add(LS(3)+1.0+1.2,ding(),0.5)
for k in range(20): add(LS(3)+2.4+k/14,click(1800+rng.integers(0,600)),0.5)
for k in range(40): add(LS(4)+0.2+k/36,click(2400+rng.integers(0,500)),0.28)
# printer
for k in range(int(1.8/0.06)): add(LS(5)+0.4+k*0.06,noise(0.05,0.5)*env(int(0.05*SR),0.002,0.03),0.5)
# "heureusement": ding; stamp thud
add(LS(8)+0.2,ding(),0.5); add(LS(9)+1.15,thud(),1.0)
# walking in the CDI + clicks at catalogue
for k in range(8): add(LS(7)+0.1+k*0.42,step(),0.55)
for k in range(27): add(LS(7)+3.2+0.2+k/20,click(2000+rng.integers(0,500)),0.4)
add(LS(7)+3.0+1.9,thud(),0.5)
# chalk on the board
for t0,dur in [(LS(11)+0.4,1.0),(LS(11)+1.1,1.7),(LS(11)+2.6,0.9),(LS(11)+3.3,0.9),(LS(11)+4.6,1.0),(LS(11)+5.3,1.1)]:
    n=int(dur*SR); x=rng.normal(0,1,n); k=np.ones(12)/12; x=np.convolve(x,k,"same")*(0.5+0.5*np.sin(np.arange(n)/SR*40)**2)*0.35
    add(t0,x*env(n,0.01,dur*0.9),0.6)
# CDI: Lucas steps, final red pen
for k in range(6): add(LS(12)+0.2+k*0.45,step(),0.5)
for k in range(8): add(LS(13)+1.6+k*0.14,noise(0.1,0.5)*env(int(0.1*SR),0.005,0.05),0.4)
add(LS(13)+3.4,ding(),0.4)
# gentle room tone
tone=noise(N/SR,0.02)[:N]
mix=v*1.0+sfx*0.30+tone
mix=mix/max(1.0,np.abs(mix).max()/0.95)
out=(mix*32767).astype(np.int16)
with wave.open("out/mix.wav","wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes())
print("mix", N/SR)
