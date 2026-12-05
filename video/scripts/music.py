import os
import numpy as np, wave
import sys
# Uso: python3 scripts/music.py <duracion_seg> [archivo_salida] [bpm] [estilo: calma|tech]
DUR=float(sys.argv[1]) if len(sys.argv)>1 else 91.0
OUT=sys.argv[2] if len(sys.argv)>2 else 'music.wav'
BPM=float(sys.argv[3]) if len(sys.argv)>3 else 104
STYLE=sys.argv[4] if len(sys.argv)>4 else 'calma'
SR=44100; beat=60/BPM
N=int(SR*DUR); out=np.zeros((N,2))
def note(m): return 440*2**((m-69)/12)
def lp(x,a):  # one-pole lowpass
    y=np.zeros_like(x); s=0.0
    for i in range(len(x)): s+=a*(x[i]-s); y[i]=s
    return y
def add(sig,t0,pan=0.0,g=1.0):
    i=int(t0*SR); j=min(N,i+len(sig)); 
    if i>=N: return
    out[i:j,0]+=sig[:j-i]*g*(1-pan)/1; out[i:j,1]+=sig[:j-i]*g*(1+pan)/1
# chords (A minor feel -> uplifting): Am F C G
if STYLE=='tech':  # Em C G D, más brillante
    prog=[[52,55,59],[48,52,55,59],[55,59,62],[50,54,57]]; bass=[40,36,43,38]
else:
    prog=[[57,60,64],[53,57,60],[48,55,60,64],[55,59,62]]; bass=[45,41,48,43]
bar=4*beat
t=0; k=0
rng=np.random.default_rng(1)
while t<DUR:
    ch=prog[k%4]
    L=int(bar*SR)+SR//2; tt=np.arange(L)/SR
    env=np.minimum(tt/0.6,1)*np.exp(-np.maximum(tt-bar,0)*6)
    pad=sum(np.sin(2*np.pi*note(m)*tt*(1+d))+0.3*np.sin(4*np.pi*note(m)*tt*(1+d)) for m in ch for d in (-0.003,0.003))
    add(pad*env*0.025,t)
    # bass
    bt=np.arange(int(bar*SR))/SR
    b=np.sin(2*np.pi*note(bass[k%4])*bt)*np.exp(-bt*0.8)*np.minimum(bt/0.02,1)
    add(b*0.12,t)
    # arpeggio 8ths (from bar 2)
    if t>=bar*1-0.01:
        arp=[ch[0]+12,ch[1]+12,ch[2]+12,ch[1]+12]
        steps=16 if STYLE=='tech' else 8
        for s in range(steps):
            pl=np.arange(int(0.5*SR))/SR
            m=arp[s%4]
            p=(np.sin(2*np.pi*note(m)*pl)+0.4*np.sin(4*np.pi*note(m)*pl))*np.exp(-pl*7)*np.minimum(pl/0.004,1)
            add(p*(0.035 if STYLE=='tech' else 0.045),t+s*beat*4/steps,pan=0.4 if s%2 else -0.4)
    # drums from bar 3
    if t>=bar*2-0.01:
        for s in range(4):
            kt=np.arange(int(0.35*SR))/SR
            f=50+90*np.exp(-kt*30)
            kick=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-kt*9)
            add(kick*0.28,t+s*beat)
            hh=rng.standard_normal(int(0.06*SR)); hh=hh-lp(hh,0.5); hh*=np.exp(-np.arange(len(hh))/SR*60)
            add(hh*0.05,t+s*beat+beat/2,pan=0.2)
            if s in (1,3):
                cl=rng.standard_normal(int(0.15*SR)); cl=lp(cl,0.35)-lp(cl,0.05); cl*=np.exp(-np.arange(len(cl))/SR*22)
                add(cl*0.12,t+s*beat)
    t+=bar; k+=1
# master fade
tt=np.arange(N)/SR
fade=np.minimum(tt/1.5,1)*np.clip((DUR-tt)/3,0,1)
out*=fade[:,None]
out/=np.max(np.abs(out))*1.15
def save(name,x):
    x=(np.clip(x,-1,1)*32767).astype(np.int16)
    w=wave.open(name,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes()); w.close()
save(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'public','')+OUT,out)
# whoosh
L=int(0.7*SR); n=rng.standard_normal(L); tt=np.arange(L)/SR
y=np.zeros(L); s=0
for i in range(L):
    a=0.02+0.25*np.sin(np.pi*tt[i]/0.7)**2; s+=a*(n[i]-s); y[i]=s
y*=np.sin(np.pi*tt/0.7)**1.5; y/=np.max(np.abs(y))*2
save(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'public','')+'whoosh.wav',np.stack([y,y],1))
# impact
L=int(0.9*SR); tt=np.arange(L)/SR
f=45+120*np.exp(-tt*25); im=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*5)
nz=rng.standard_normal(L)*np.exp(-tt*18)*0.3; im=im+lp(nz,0.2)
im/=np.max(np.abs(im))*1.6
save(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'public','')+'impact.wav',np.stack([im,im],1))
