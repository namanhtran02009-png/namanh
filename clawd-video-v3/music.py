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
    if kind == 'drum': t = T(.6); return sum(np.sin(2*np.pi*f*r*t)*np.exp(-t*(5+3*r))/(1+r*.7) for r in (1, 2.0, 2.41, 3.9, 5.1))
    if kind == 'game': t = T(.16); return np.where((f*t) % 1 < .25, 1, -1)*np.minimum(1, (t[-1]-t)*60)*.42
    if kind == 'paper':  # Karplus-Strong string with a small bend, like a dan tranh
        n = int(SR/f); x = np.zeros(int(.8*SR)); x[:n] = lp(rs.uniform(-1, 1, n), 5000)
        for k in range(n, len(x), n): e = min(k+n, len(x)); a = x[k-n:e-n]; x[k:e] = .5*(a+np.roll(a, 1))*.992
        return x*1.5
    t = T(.7); return np.sin(2*np.pi*f*t+2.2*np.sin(2*np.pi*f*2*t)*np.exp(-t*6))*np.exp(-t*6)*.8
def pad(ms, d, fc):
    t = T(d); return lp(sum(saw(hz(m)*(1+x), t) for m in ms for x in (-.004, .004)), fc)*np.minimum(1, t*5)*np.minimum(1, (d-t)*6)
CH = [(57, 60, 64, 67), (53, 57, 60, 64), (50, 57, 60, 65), (52, 55, 59, 64)]  # Am7 Fmaj7 Dm7 Em
def world(t): return 'drum' if t < 10 else 'game' if t < 15.6 else 'paper' if t < 19.9 else 'space'
K, C = kick(), clap()
for b in range(48):
    t = b*B; ch = CH[(b//4) % 4]; full = 4.7 <= t < 27.6 and not 16.4 < t < 17.9 and not 20.8 < t < 22.2; w = world(t)
    if b % 4 == 0 and t < 28:
        put(pad(ch, 4*B, 900 if t < 4.7 else 2600 if w in ('paper', 'space') else 1400), t, .035)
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
def gong(t0, g):
    t = T(2.6); put(sum(np.sin(2*np.pi*92*k*t+i)*np.exp(-t*(1.2+.5*i)) for i, k in enumerate((1, 1.48, 2.02, 2.74, 3.51, 4.3)))*np.minimum(1, t*160)*.4, t0, g)
def tom(t0, m, g=.5):
    t = T(.35); put(np.sin(2*np.pi*(hz(m)*t+3*(1-np.exp(-t*25))))*np.exp(-t*9), t0, g)
gong(4.72, .8); gong(5.35, .5); gong(7.24, .5)
for b in range(8, 16):  # drum world: tom pattern on the bronze
    for k, m in ((0, 40), (1.5, 45), (2, 43), (3, 47), (3.5, 47)): tom(b*B+k*B/4, m, .32)
def chirp(t0, notes, step=.06, g=.22):
    for i, m in enumerate(notes): put(pluck(m, 'game'), t0+i*step, g)
for h in (11.34, 11.97, 12.6):  # jump, then block hit
    t = T(.22); put(np.sign(np.sin(2*np.pi*np.cumsum(260+1700*t)/SR))*(1-t/.22)*.4, h, .2); chirp(h+.24, (83, 88), .07)
for i in range(5):
    t = T(.13); put(np.sign(np.sin(2*np.pi*np.cumsum(1500-8000*t)/SR))*np.exp(-t*18)*.4, 12.68+i*.1, .22)
boom(13.23, .7); chirp(13.38, (72, 76, 79, 84, 88, 91), .075, .24)
for i in range(16): put(pluck((69, 72, 74, 76, 79, 81, 84, 86)[i % 8]+(12 if i > 7 else 0), 'paper'), 16.45+i*.095, .26, np.sin(i)*.6)
def drone(t0, d, up):  # black hole: deep falling tone; nova: rising one
    t = T(d); p = t/d; f = 38+(95*p*p if up else 90*(1-p)**2); put(np.tanh(2.2*np.sin(2*np.pi*np.cumsum(f)/SR))*np.minimum(1, t*3)*np.minimum(1, (d-t)*8), t0, .42)
drone(20.75, 2.0, False); drone(23.6, 1.62, True); put(whoosh(1.4), 23.82, .9)
def click(t0, g=.3): t = T(.03); put(hp(noise(.03), 2500)*np.exp(-t*220), t0, g)
click(.32)
PENT = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81]
for i in range(56):  # one blip per rebuilt cell
    put(pluck(PENT[i*len(PENT)//56]+12, 'game'), 28.1+.95*i/63, .13, np.sin(i)*.5)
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
