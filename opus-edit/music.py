"""Synthesises the soundtrack (120 BPM, F minor). Usage: python3 music.py out.wav"""
import sys, wave
import numpy as np
SR, DUR = 48000, 20
L = np.zeros((SR * DUR, 2)); music = np.zeros_like(L)
rng = np.random.default_rng(56)
T = lambda d: np.arange(int(SR * d)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def put(buf, at, s, gain=1, pan=0):
    i = int(at * SR); s = s[:max(0, len(buf) - i)]
    buf[i:i + len(s), 0] += s * gain * (1 - max(0, pan)); buf[i:i + len(s), 1] += s * gain * (1 + min(0, pan))

def band(x, lo, hi):
    f = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(f / np.sqrt(1 + (q / hi) ** 6) * (1 - 1 / (1 + (q / max(lo, 1)) ** 4)), len(x))

def fade(x, a=.004, r=.02):
    e = np.ones(len(x)); n, m = int(a * SR), int(r * SR)
    e[:n] = np.linspace(0, 1, n); e[-m:] *= np.linspace(1, 0, m); return x * e

def kick(): t = T(.4); return np.tanh(2.2 * np.sin(2 * np.pi * (46 * t + 9 * (1 - np.exp(-t * 28)))) * np.exp(-t * 9))
def clap(): t = T(.25); return band(rng.normal(size=len(t)), 900, 7000) * np.exp(-t * 20)
def hat(d=.06): t = T(d); return band(rng.normal(size=len(t)), 7000, 16000) * np.exp(-t * 60)
def boom(): t = T(1.6); return np.tanh(1.8 * np.sin(2 * np.pi * (34 * t + 14 * (1 - np.exp(-t * 9)))) * np.exp(-t * 2.8)) + .35 * band(rng.normal(size=len(t)), 200, 5000) * np.exp(-t * 7)
def tick(p=1): t = T(.05); return (band(rng.normal(size=len(t)), 1500, 6000) + .5 * np.sin(2 * np.pi * 1900 * p * t)) * np.exp(-t * 110)
def whoosh(d=.4): t = T(d); return band(rng.normal(size=len(t)), 500, 6000) * (t / d) ** 3
def riser(d): t = T(d); u = t / d; return .25 * band(rng.normal(size=len(t)), 1500, 9000) * u ** 2 + .16 * np.sin(2 * np.pi * np.cumsum(180 * 2 ** (u * 2.5)) / SR) * u ** 1.5
def saw(f, d, cut, n=5):
    t = T(d); x = sum(2 * ((f * (1 + k * .0035) * t + rng.random()) % 1) - 1 for k in range(-(n // 2), n // 2 + 1)) / n
    return fade(band(x, 30, cut))
def pluck(m, d=.3): t = T(d); return saw(hz(m), d, 5200, 3) * np.exp(-t * 11)

CH = [[53, 60, 65, 68, 72], [49, 61, 65, 68, 73], [56, 60, 63, 68, 72], [51, 58, 63, 67, 70]]
def bar(at, ch, beats=4, lead=True):
    d = beats * .5
    for n in ch[1:]: put(music, at, saw(hz(n), d, 3200), .11, (n % 3 - 1) * .4)
    for i in range(beats * 2):
        if i % 2: put(music, at + i * .25, saw(hz(ch[0] - 12), .22, 700, 3), .6)
        put(L, at + i * .25 + .125, hat(), .22, .3)
        put(L, at + i * .25, hat(.1 if i % 2 else .05), .3, -.2)
    for i in range(beats):
        put(L, at + i * .5, kick(), .85)
        if i % 2: put(L, at + i * .5, clap(), .55)
    if lead:
        for i, k in enumerate([4, 2, 3, 4, 1, 3, 2, 4][:beats * 2]): put(music, at + i * .25, pluck(ch[k] + 12), .28, .5 if i % 2 else -.5)

for i in range(4):                                     # hook: one hit per word
    put(L, i * .5, boom(), .5); put(L, i * .5, kick(), .8); put(L, i * .5, clap(), .5)
    for n in CH[0][1:]: put(music, i * .5, saw(hz(n + (0, 0, 3, 7)[i]), .22, 4000), .16)
for i in range(16): put(L, 2 + i * .125, tick(1 + i * .04), .25 + i * .015, .5 if i % 2 else -.5)   # code wall
put(L, 2, riser(1.95), 1.0); put(L, 2, kick(), .8); put(L, 3, kick(), .8)
for b, at in enumerate([4, 6, 8, 10]): bar(at, CH[b])
put(L, 4, boom(), .5); put(L, 5.2, riser(1.78), .7); put(L, 7, boom(), .8)
put(L, 7.6, whoosh(), .5); put(L, 8.7, tick(1.6), .9); put(L, 8.85, whoosh(.45), .4); put(L, 9.6, whoosh(), .5)
for i in range(4): put(L, 10 + i * .5, whoosh(.25), .3)
for i in range(6): put(L, 12 + i / 12, tick(.8 + .1 * (i % 3)), .8)                                  # typing
put(L, 12.75, pluck(53), .7); put(L, 12.8, pluck(54), .7)                                            # "wrong" semitone
put(L, 13.05, whoosh(.44), .7); put(L, 13.5, boom(), .7); put(L, 13.5, kick(), .8)
for n in (65, 68, 72, 77): put(music, 13.5, saw(hz(n), .45, 5000), .16)
bar(14, CH[2], 2); bar(15, CH[3], 2); put(L, 14, boom(), .4); put(L, 15, boom(), .4); put(L, 15.0, riser(.98), .7)
bar(16, CH[0]); put(L, 16.5, boom(), .7)
t = T(2)
for n in CH[0]: put(music, 18, saw(hz(n), 2, 3000) * np.exp(-t * 1.6), .17)
put(L, 18, boom(), .8)

duck = np.ones(SR * DUR)                               # sidechain to the kick
for at in np.r_[np.arange(4, 12, .5), np.arange(14, 18, .5)]:
    i = int(at * SR); u = T(.3); duck[i:i + len(u)] = np.minimum(duck[i:i + len(u)], .25 + .75 * (u / .3) ** .8)
wet = music * duck[:, None]
for d, a in ((.375, .22), (.75, .1)): k = int(d * SR); wet[k:] += a * music[:-k, ::-1] * duck[k:, None]
mix = np.tanh(1.05 * (L * .8 + wet)); mix *= .89 / np.abs(mix).max(); mix[-SR // 4:] *= np.linspace(1, 0, SR // 4)[:, None]
assert np.isfinite(mix).all() and len(mix) == SR * DUR
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
