# python3 audio.py <folder>: music + effects are synthesised here, narration comes from <folder>/vo -> <folder>/audio.wav
import json,sys,os,numpy as np,soundfile as sf
os.chdir(sys.argv[1]);sr=48000;tl=json.load(open('timeline.json'));ev=json.load(open('events.json'));DUR=ev['dur'];HIT=ev['boom'][-1];END=HIT-1;N=int(DUR*sr);t=np.arange(N)/sr;rng=np.random.default_rng(1)
def filt(x,lo=0,hi=1e9):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/sr);X*=1/(1+(f/hi)**4)*(1-1/(1+(f/max(lo,1e-3))**4) if lo else 1);return np.fft.irfft(X,len(x))
def put(b,x,at,g=1):
    i=int(at*sr);x=x[:max(0,len(b)-i)];b[i:i+len(x)]+=x*g
tt=lambda d:np.arange(int(d*sr))/sr
# --- music: A minor bed at 120 bpm that keeps adding layers, like the reference
mus=np.zeros(N);bar=2.0;chords=[(55,[220,261.63,329.63]),(43.65,[174.61,220,261.63]),(65.41,[196,261.63,329.63]),(49,[196,246.94,293.66])]
for b in range(int(DUR/bar)+1):
    T0=b*bar;root,ch=chords[(b//2)%4];lvl=min(1,.35+T0/55);d=tt(bar+.3);env=np.minimum(1,d/.15)*np.minimum(1,(bar+.3-d)/.3)
    put(mus,env*sum(np.sin(2*np.pi*root*h*d*(1+.0015*k))/h**1.2 for h in range(1,7) for k in(-1,1)),T0,.10)
    put(mus,env*sum(np.sin(2*np.pi*f*d*(1+.002*k)) for f in ch for k in(-1,0,1)),T0,.018*lvl)
    for k in range(4):
        if T0>=1.9 and T0<END:
            q=tt(.3);put(mus,np.sin(2*np.pi*(46*q+9*(1-np.exp(-q*30))))*np.exp(-q*11),T0+k*.5,.34*lvl)
        if T0>=20 and T0<END:
            q=tt(.06);put(mus,filt(rng.standard_normal(len(q)),6000)*np.exp(-q*70),T0+k*.5+.25,.05*lvl)
    if T0>=9 and T0<END:
        for k in range(8):
            q=tt(.5);f=ch[(k*2)%3]*(2 if k%3==0 else 1)*2;put(mus,(np.sin(2*np.pi*f*q)+.3*np.sin(4*np.pi*f*q))*np.exp(-q*9),T0+k*.25,.045*lvl)
hole=1-.85*((t>HIT-1)&(t<HIT));hole=np.convolve(hole,np.ones(2400)/2400,'same');mus*=hole*np.clip((DUR-.1-t)/1.6,0,1)
# --- effects
fx=np.zeros(N)
q=tt(1.4);boom=np.sin(2*np.pi*(38*q+14*(1-np.exp(-q*14))))*np.exp(-q*3.6)+.35*filt(rng.standard_normal(len(q)),0,1800)*np.exp(-q*16)
q=tt(.12);pop=np.sin(2*np.pi*(520*q+25*(1-np.exp(-q*60))))*np.exp(-q*42)
q=tt(.05);tick=filt(rng.standard_normal(len(q)),2500)*np.exp(-q*120)+.6*np.sin(2*np.pi*1900*q)*np.exp(-q*110)
q=tt(.38);whoosh=filt(rng.standard_normal(len(q)),500,3800)*np.sin(np.pi*q/.38)**2
q=tt(1.4);riser=filt(rng.standard_normal(len(q)),1200,7000)*(q/1.4)**3
for k,(x,g,off) in dict(boom=(boom,.75,0),pop=(pop,.30,0),tick=(tick,.30,0),whoosh=(whoosh,.42,-.16),riser=(riser,.28,0)).items():
    for a in ev[k]: put(fx,x,max(0,a+off),g)
# --- narration, with the music ducked under it
vo=np.zeros(N)
for l in tl['lines']:
    x,r=sf.read(f"vo/{l['id']}.wav");x=np.interp(np.arange(0,len(x),r/sr),np.arange(len(x)),x);put(vo,x,l['t'],3.6)
vo=filt(vo,95);vo=np.tanh(vo*1.3)/1.15
e=np.convolve(np.abs(vo)>.03,np.ones(int(.25*sr))/int(.25*sr),'same').clip(0,1)
mix=lambda pan:vo+(mus*(1-.5*e))*1.15+fx*(1-.35*e)
L=mix(0);R=L+.0;w=filt(mus,400);D=int(.011*sr);R=R+.25*(np.roll(w,D)-w)*(1-.5*e)  # slight width on the music only
y=np.stack([L,R],1);sf.write('audio.wav',y/np.abs(y).max()*.9,sr)
