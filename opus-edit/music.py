"""Synthesises the soundtrack (120 BPM, F minor). Usage: python3 music.py out.wav"""
import sys, wave
import numpy as np
SR, DUR = 48000, 36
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
for b, at in enumerate(range(4, 26, 2)): bar(at, CH[b % 4], lead=at not in (14, 16))
put(L, 4, boom(), .5); put(L, 5.2, riser(1.78), .7); put(L, 7, boom(), .8)
put(L, 7.7, whoosh(.3), .5); put(L, 8.7, tick(1.6), .9); put(L, 8.85, whoosh(.45), .4); put(L, 9.6, whoosh(), .6)
for i in range(4): put(L, 10 + i * .5, whoosh(.25), .3)                                             # cube shapes
put(L, 11.5, boom(), .4)
for i in range(12): put(L, 12.4 + i * .1, pluck(77 + i % 5 * 2, .15), .12, .4 if i % 2 else -.4)      # city lights
for i in range(0, 96, 2): put(L, 14.36 + i / 95 * 2.62, tick(.7 + .3 * rng.random()), .45, rng.random() - .5)   # pieces
put(L, 15.6, riser(1.38), .5); put(L, 17, boom(), .8)
def chime(at): [put(L, at + i * .07, pluck(72 + n, .4), .3) for i, n in enumerate((0, 3, 7, 10, 12))]
chime(16.95); put(L, 18.7, whoosh(.3), .5)
for i in range(28): put(L, 19.6 + .9 * (1 - (1 - i / 28) ** .25), tick(1 + i * .03), .4)                # bars count up
put(L, 21.7, whoosh(.3), .5)
for i in range(8): put(L, 22.13 + i * .13, tick(1.5), .6)                                             # boot log
put(L, 23.25, boom(), .5); chime(23.25); put(L, 25.7, whoosh(.3), .5)
for i in range(6): put(L, 26 + i / 12, tick(.8 + .1 * (i % 3)), .8)                                  # typing
put(L, 26.75, pluck(53), .7); put(L, 26.8, pluck(54), .7)                                            # "wrong" semitone
put(L, 27.05, whoosh(.44), .7); put(L, 27.5, boom(), .7); put(L, 27.5, kick(), .8)
for n in (65, 68, 72, 77): put(music, 27.5, saw(hz(n), .45, 5000), .16)
for b, at in enumerate((28, 30, 32)): bar(at, CH[(b + 2) % 4])
for i in range(4): put(L, 28 + i * .25, boom(), .3)
put(L, 29.2, riser(1.78), .7); put(L, 31.5, boom(), .7)
t = T(2)
for n in CH[0]: put(music, 34, saw(hz(n), 2, 3000) * np.exp(-t * 1.6), .17)
put(L, 34, boom(), .8)

duck = np.ones(SR * DUR)                               # sidechain to the kick
for at in np.r_[np.arange(4, 26, .5), np.arange(28, 34, .5)]:
    i = int(at * SR); u = T(.3); duck[i:i + len(u)] = np.minimum(duck[i:i + len(u)], .25 + .75 * (u / .3) ** .8)
wet = music * duck[:, None]
for d, a in ((.375, .22), (.75, .1)): k = int(d * SR); wet[k:] += a * music[:-k, ::-1] * duck[k:, None]
mix = np.tanh(1.05 * (L * .8 + wet)); mix *= .89 / np.abs(mix).max(); mix[-SR // 4:] *= np.linspace(1, 0, SR // 4)[:, None]
assert np.isfinite(mix).all() and len(mix) == SR * DUR
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
