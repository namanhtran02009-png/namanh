"""Original soundtrack: python3 music.py out.wav. 48 beats, hits aligned with main.js."""
import sys, wave
import numpy as np
SR, B, N = 44100, 0.63, int(48*.63*44100)
rs = np.random.RandomState(4)
mix = np.zeros((N+SR*2, 2)); duck = np.ones(N+SR*2)
hz = lambda m: 440*2**((m-69)/12)
def put(x, t, g=1, pan=0):
    i = int(t*SR)
    if i < 0 or i >= N: return
    x = x[:len(mix)-i]
    mix[i:i+len(x), 0] += x*g*np.sqrt((1-pan)/2); mix[i:i+len(x), 1] += x*g*np.sqrt((1+pan)/2)
T = lambda d: np.arange(int(d*SR))/SR
def lp(x, fc):  # one-pole via FFT, fine for offline use
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1/SR); return np.fft.irfft(F/(1+(f/fc)**2), len(x))
def hp(x, fc): return x-lp(x, fc)
def noise(d): return rs.uniform(-1, 1, int(d*SR))
def saw(f, t): return sum(np.sin(2*np.pi*f*k*t)/k for k in range(1, 14) if f*k < 15000)*.6
def kick():
    t = T(.38); return np.sin(2*np.pi*(46*t+16*(1-np.exp(-t*32))/3.2))*np.exp(-t*9)+hp(noise(.38), 3000)*np.exp(-t*300)*.3
def clap():
    t = T(.28); return hp(noise(.28), 1100)*(np.exp(-t*24)+.7*np.exp(-((t-.014)*300)**2))
def hat(d=.05): return hp(noise(d*3), 7000)*np.exp(-T(d*3)/d*2)
def whoosh(d, up=True):
    t = T(d); x = hp(lp(noise(d), 5000), 500); e = (t/d)**2 if up else (1-t/d)**2
    return x*e*np.minimum(1, (d-t)*60)
def pluck(m, kind):
    f = hz(m)
    if kind == 'math': t = T(.45); return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)*np.exp(-t*12))*np.exp(-t*8)
    if kind == 'mech': t = T(.4); return sum(np.sin(2*np.pi*f*r*t)*np.exp(-t*(9+5*r))/(1+r*.4) for r in (1, 2.76, 5.4))
    if kind == 'art': t = T(1.1); return lp(saw(f, t)+saw(f*1.006, t), 2200)*np.minimum(1, t*25)*np.exp(-t*3)*.7
    t = T(.2); return np.tanh(6*np.sin(2*np.pi*f*t))*np.exp(-t*11)*.45
def pad(ms, d, fc):
    t = T(d); return lp(sum(saw(hz(m)*(1+x), t) for m in ms for x in (-.004, .004)), fc)*np.minimum(1, t*5)*np.minimum(1, (d-t)*6)
CH = [(57, 60, 64, 67), (53, 57, 60, 64), (48, 55, 60, 64), (55, 59, 62, 66)]  # Am7 Fmaj7 C G
def world(t): return 'math' if t < 10 else 'mech' if t < 15.6 else 'art' if t < 19.9 else 'code'
K, C = kick(), clap()
for b in range(48):
    t = b*B; ch = CH[(b//4) % 4]; full = 4.7 <= t < 27.6 and not 16.4 < t < 17.9; w = world(t)
    if b % 4 == 0 and t < 28:
        put(pad(ch, 4*B, 900 if t < 4.7 else 2600 if w == 'art' else 1400), t, .035)
    if full or (t < 4.6 and b >= 2 and b % 2 == 0) or 27.6 < t < 27.9:
        put(K, t, .85); i = int(t*SR); n = int(.3*SR); duck[i:i+n] = np.minimum(duck[i:i+n], .35+.65*np.linspace(0, 1, n)**.7)
    if full and b % 2: put(C, t, .4)
    if full and b % 4 == 2: put(K, t+B*.5, .6)
    if t < 27.6:
        for k in range(4):
            if t > 1.2: put(hat(.03 if k != 2 else .09), t+k*B/4, (.16 if k == 2 else .08), .25)
            pat = [0, 2, 1, 3, 2, 3, 1, 2][(b*4+k) % 8]
            put(pluck(ch[pat]+12+(12 if (b+k) % 5 == 0 else 0), w), t+k*B/4, .15 if t > 1.2 else .09, (-1)**k*.45)
            if full and k != 0: tt = T(B/4*.95); put(lp(saw(hz(ch[0]-24), tt), 420)*np.minimum(1, (tt[-1]-tt)*90), t+k*B/4, .5)
for t, d, up in [(.85, .35, 1), (1.45, .3, 1), (1.95, .3, 1), (2.55, .3, 1), (2.84, .31, 0), (3.5, .3, 1), (3.8, .3, 0), (8.5, .3, 1), (9.75, .4, 1), (14.15, .35, 1), (14.8, .3, 1), (15.75, .4, 1), (18.7, .35, 1), (19.7, .35, 1), (5.35, .5, 1), (7.0, .6, 1), (11.45, .4, 1), (12.45, .5, 0), (16.45, .5, 1), (17.6, .6, 1)]:
    put(whoosh(d, up), t, .5)
put(whoosh(.8), 3.92, .7); put(whoosh(.9), 26.85, .8)
def boom(t0, g):
    t = T(1.6); put(np.sin(2*np.pi*(38*t+5*(1-np.exp(-t*9))))*np.exp(-t*3), t0, .8*g); put(hp(noise(1.6), 2500)*np.exp(-t*3.5), t0, .22*g)
for t0, g in [(4.72, 1), (10.15, .7), (16.15, .7), (18.27, .6), (20.45, .7), (25.23, .8), (27.75, 1)]: boom(t0, g)
for i in range(3):  # recursion zooms: falling sweep each
    t = T(.55); f = 1400*np.exp(-t*4.5)+90; put(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*3), 20.75+i*.63, .28)
def click(t0, g=.3): t = T(.03); put(hp(noise(.03), 2500)*np.exp(-t*220), t0, g)
for i in range(11): click(23.41+i*.11)
click(.32); click(25.13, .6); click(25.2, .4)
PENT = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81]
for i in range(56):  # one blip per rebuilt cell
    put(pluck(PENT[i*len(PENT)//56]+12, 'code'), 28.1+.95*i/63, .13, np.sin(i)*.5)
t = T(1.9)
for m, p in [(45, 0), (57, -.4), (64, .4), (69, -.2), (73, .3), (81, 0)]: put(np.sin(2*np.pi*hz(m)*t)*np.exp(-t*2.6)*np.minimum(1, t*200), 29.05, .17, p)
click(29.38, .2)
# short stereo echo, then glue
x = mix*(.45+.55*duck[:, None])
for d, g in [(B*.75, .2), (B*1.5, .08)]:
    k = int(d*SR); e = np.zeros_like(x); e[k:] = x[:-k, ::-1]; x = x+hp(e.T.reshape(-1), 400).reshape(2, -1).T*g
x = x[:N]; x[-int(.25*SR):] *= np.linspace(1, 0, int(.25*SR))[:, None]
x = np.tanh(x/np.percentile(np.abs(x), 99.5)*.85)*.89
assert np.isfinite(x).all() and x.shape == (N, 2)
with wave.open(sys.argv[1], 'wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x*32767).astype('<i2').tobytes())
