"""python3 direct.py <dir> <sound.wav> [scale]: camera, cuts and captions for every frame, timed to the song."""
import sys, wave, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
D, SND = sys.argv[1:3]; SC = float(sys.argv[3]) if len(sys.argv) > 3 else 1
FPS, DUR, FROM, INTRO = 60, 40.0, 39.05, 6.55   # t = 0 (the first token) is 39.05 s into the sound; the opening screen runs before it
W, H = int(1920 * SC), int(1080 * SC); at = lambda src: src - FROM
SILENCE, DROP, WALL, JIG, CODE, PC, TYPO, NAME = map(at, (50.10, 52.95, 57.02, 59.93, 64.65, 67.17, 71.60, 75.20))
RECAP = [NAME - i * .36364 for i in (3, 2, 1)]   # a last look back, one beat each
clamp = lambda x, a=0., b=1.: min(b, max(a, x)); sm = lambda k: (lambda k: k * k * (3 - 2 * k))(clamp(k)); lerp = lambda a, b, k: a + (b - a) * k
out = lambda k: 1 - (1 - clamp(k)) ** 3; vec = lambda *a: np.array(a, float); orb = lambda a, r, y: vec(np.sin(a) * r, y, np.cos(a) * r)

w = wave.open(SND); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2).mean(1) / 32768
low = np.fft.irfft(np.fft.rfft(x) * (np.fft.rfftfreq(len(x), 1 / sr) < 110), len(x)); hop = sr // FPS
env = np.sqrt(np.convolve(low ** 2, np.ones(1600) / 1600, 'same'))[::hop]; env = env / np.percentile(env, 98)
bass = lambda t: float(env[int(clamp((t + FROM) * FPS, 0, len(env) - 1))])
beat = lambda t: np.exp(-((t + FROM - .1721) % .36364) * 9)      # 165 bpm

SHAPES = 'galaxy ball dot city0 city1 wall0 wall1 pieces puzzle bars0 bars1 boot desk typo typo2 swap fixed name type0 type1 type2 num0 num1 n3 n2 n1'.split()
# start, shape, seconds, stagger, scatter, swirl, point size
SEG = [(-9, 'type0', 1, 0, 0, 0, .0042), (-6.1, 'type1', 1.0, 6, 0, 0, .0042), (-4.35, 'type2', .7, 6, 0, 0, .0042), (-3.1, 'num0', .7, .5, .9, .5, .0042), (-2.4, 'num1', 1.8, 20, 0, 0, .0042),
       (-1e-5, 'galaxy', 1e-6, 0, 0, 0, .0042), (7.1, 'ball', 2.6, .8, .3, 2.6, .0045), (9.75, 'dot', DROP - 3.05 - 9.75, .5, .2, 4, .0045),
       (DROP - 3, 'n3', .97, 4, .25, 1.2, .0045), (DROP - 2, 'n2', .97, 4, .25, 1.2, .0045), (DROP - 1, 'n1', .6, 1.6, .25, 1.2, .0045), (DROP - .36, 'dot', .34, .3, 0, 3, .0045),
       (DROP, 'city0', 1.1, .5, 4.5, 1.2, .011), (DROP + 1.5, 'city1', 1.1, 1.5, 0, 0, .011),
       (WALL, 'wall0', .75, .5, 1.6, .8, .0085), (at(58.6), 'wall1', .12, 0, 0, 0, .0085),
       (JIG, 'pieces', .7, .5, 1.0, .6, .0055), (JIG + .75, 'puzzle', at(63.55) - JIG - .75, 4, 0, 0, .0055),
       (CODE, 'bars0', .5, .4, 1.0, .5, .0078), (CODE + .5, 'bars1', 1.0, 3, 0, 0, .0078),
       (PC, 'boot', .65, .5, 1.2, .8, .008), (at(68.66), 'desk', .4, 1, 0, 0, .008),
       (TYPO, 'typo', .65, .5, 1.2, .5, .0065), (TYPO + .72, 'typo2', .1, 0, 0, 0, .0065), (at(72.75), 'swap', .36, 0, 0, 0, .0065), (at(73.11), 'fixed', .28, 0, 0, 0, .0065),
       *[(a - 1e-3, b, 1e-4, 0, 0, 0, z) for a, b, z in zip(RECAP, ('city1', 'puzzle', 'desk'), (.011, .0055, .008))], (NAME, 'name', .95, .6, 3.2, 1.4, .0062)]
for a, b in zip(SEG, SEG[1:]): assert a[0] + a[2] <= b[0] + 1e-6, (a, b)
GAL = np.fromfile(f'{D}/galaxy.pts', np.float32, 3).astype(float); BAD = np.load(f'{D}/bad.npy').astype(float); REACH = np.load(f'{D}/reach.npy')
reach = lambda t: (0 if t < -.65 else 14 * (.004 / 14) ** clamp((t + .65) / .6)) if t < 0 else .004 * (9.5 / .004) ** (sm((t - .9) / 5.8) ** .8) if t < 6.8 else 0

def shot(t):
    """eye, target, roll, focal length, focus distance, lens size"""
    if t < 0:   # screen, then along the wall of numbers, then into one point
        u = (t + INTRO) / 3.45; s = lerp(vec(-1.35, .1, 2.0), vec(.35, -.05, 3.6), sm(u * 1.1)), lerp(vec(-.75, .12, 0), vec(0, -.02, 0), sm(u * 1.1)); x = clamp((t + 3.1) / 2.5)
        k = sm((t + 3.1) / .7); e, tg = lerp(s[0], vec(-2.6 + 2.0 * x, .5, 8.3 - .9 * x), k), lerp(s[1], vec(0, -.1, 0), k); z = sm((t + .75) / .7); one = vec(0, 0, .02)
        e, tg = lerp(e, one + orb(.4, .22 * .84, .11), z), lerp(tg, one, z); return e, tg, lerp(-.05 * (1 - sm(u)), .07, k) * (1 - z), .95, max(.2, np.linalg.norm(e - tg)), .009 * (1 - z)
    if t < DROP:
        q = reach(min(t, 6.79)); k = sm(q / 9.5); r = max(.22, q * 1.5) if q < 3 else 4.5 + (q - 3) / 6.5 * 3.7; a = .4 + t * .1; e = lerp(GAL, vec(0, 0, 0), k) + orb(a, r * .84, r * .5)
        z = sm((t - 7) / 3); e = lerp(e, orb(a, 4.2, .7), z); c = sm((t - DROP + 3.6) / .6)
        if c > 0:   # 3, 2, 1: a new angle and a push for each number
            i = clamp(int(t - DROP + 3), 0, 2); u = t - DROP + 3 - i; yaw = (-.42, .42, 0); y = lerp(yaw[max(0, i - 1)], yaw[i], out(u / .3)); far = lerp(6.3, 5.3, out(u / .35)) - .35 * u - 3.0 * sm((t - DROP + .4) / .4)
            e = lerp(e, orb(y, far, .35 * (i == 0)), c); return e, vec(0, .2 * c, 0), .12 * np.sin(y * 3) * c, .95, np.linalg.norm(e) - .1, .006
        return e, lerp(GAL, vec(0, 0, 0), k), .1 * k * (1 - z), .95, np.linalg.norm(e), .006 * k
    if RECAP[0] <= t < NAME: i = sum(t >= c for c in RECAP) - 1; return shot(at((56.3, 64.2, 70.9)[i]) + (t - RECAP[i]) * .8)
    if t < WALL:
        u = (t - DROP) / (WALL - DROP); e = lerp(orb(.2, 8.5, 1.2), orb(1.5, 6.3, 2.7 - .5 * u), out(u * 1.1)) if u < 1 else orb(1.5, 6.3, 2.2); return e, vec(0, 1.1, 0), -.1 * (1 - u), .85, np.linalg.norm(e) - .5, .009
    if t < JIG:
        u = t - WALL; s = sm((t - at(58.45)) / .45); e = lerp(vec(-1.2 + u * .9, .25, .7), BAD * .72, s); tg = lerp(vec(-3.6 + 3.2 * u, -.1, -3.2), BAD, s); return e, tg, .1 * (1 - s), .7, lerp(3.9, 1.17, s), .012
    if t < CODE:
        u = (t - JIG) / (CODE - JIG); return orb(-.75 + 1.0 * u, lerp(6.3, 4.5, sm(u * 1.15)), lerp(1.3, .1, u)), vec(0, -.05, 0), .06 * (1 - u), .88, lerp(5.6, 4.5, sm(u * 1.15)), .012
    if t < PC:
        u = (t - CODE) / (PC - CODE); return orb(-.5 + .7 * u, 7.9 - .4 * u, .8 - .4 * u), vec(0, -.42, 0), 0, .95, 7.8 - .4 * u, .012
    if t < TYPO:
        u = (t - PC) / (TYPO - PC); z = sm((u - .87) / .13) ** 2; return lerp(orb(.7 - .9 * out(u * 1.15), 7.3 - .8 * u, .9 - .5 * u), vec(-.35, .2, .6), z), vec(-.35 * z, .2 * z - .36 * (1 - z), 0), .04 * (1 - u), .95, 7.2 - .8 * u, .012
    if t < NAME:
        u = (t - TYPO) / (NAME - TYPO); p = .35 * np.exp(-max(0, t - at(73.38)) * 7) * (t >= at(73.38)); return orb(-.45 + .62 * u, 6.9 - .5 * u - p, .7 - .5 * u), vec(0, -.1, 0), 0, .95, 6.7 - .5 * u, .012
    u = (t - NAME) / (DUR - NAME); return orb(.7 - .75 * out(u), 5.6 + .8 * u, 1.5 - .5 * u), vec(0, -.45, 0), .05 * (1 - out(u)), .95, 5.6 + .8 * u, .012

CUTS = [DROP, WALL, JIG, CODE, PC, TYPO, NAME]; EDGES = sorted(CUTS + RECAP + [DUR + 1]); TWO = .72728
def ramp(t):   # speed ramp: the camera rushes on the beat and floats between
    if t < DROP: return t
    p = (t + FROM - 73.38) % TWO / TWO; a = max(c for c in EDGES if c <= t); b = min(c for c in EDGES if c > t); return clamp(t + TWO * .55 * (1 - (1 - p) ** 3 - p), a, b - 1e-4)
def camera(t):
    s = list(shot(ramp(t))); c = [c for c in CUTS[1:] if 0 <= t - c < .45]
    if c: k = out((t - c[0]) / .45); p = shot(c[0] - 1e-4); s = [lerp(np.asarray(a), np.asarray(b), k) for a, b in zip(p, s)]; s[2] = s[2] + 1.1 * k * (1 - k) * (-1) ** CUTS.index(c[0])
    e, tg, roll, f, foc, lens = s
    if t >= DROP: q = .012 * bass(t) + .09 * np.exp(-(t - DROP) * 3.5); e = e + q * vec(np.sin(t * 41), np.sin(t * 53 + 1), np.sin(t * 47 + 2))
    fw = tg - e; fw /= np.linalg.norm(fw); r = np.cross(fw, vec(0, 1, 0)); r /= np.linalg.norm(r); up = np.cross(r, fw); r, up = r * np.cos(roll) + up * np.sin(roll), up * np.cos(roll) - r * np.sin(roll)
    return [*e, *r, *up, *fw, f * (1 + .04 * (t >= DROP) * beat(t))], float(foc), float(lens)

rows = []
for i in range(round((DUR + INTRO) * FPS)):
    t = (i - round(INTRO * FPS)) / FPS; t1 = t + .55 / FPS; n = max(j for j, s in enumerate(SEG) if s[0] <= t + 1e-6); s = SEG[n]; p = SEG[max(0, n - 1)]
    ease = (lambda k: clamp(k) ** 1.6) if s[1] == 'dot' else (lambda k: clamp(k) ** .7) if s[4] > .9 else clamp
    c0, foc, lens = camera(t); c1 = camera(t1 if not any(t < c <= t1 for c in [0] + CUTS + RECAP) else t)[0]; k0, k1 = ease((t - s[0]) / s[2]), ease((t1 - s[0]) / s[2])
    expo = 1.0 + .22 * bass(t) * (t > DROP) + sum(.7 * np.exp(-(t - c) * 9) for c in CUTS[1:] + [at(73.38), at(63.55)] if t >= c) * .45
    if t < 0: expo = 1.1 * clamp((t + INTRO) / .35) if t < -.7 else lerp(1.1, 1.5, clamp((t + .7) / .6))
    elif t < 7: expo *= lerp(1.5, .8, sm(t / 6))
    if SILENCE <= t < DROP: expo = 1.0 + .5 * np.exp(-((t - DROP) % 1) * 7)
    if t >= WALL and s[4] > .4: expo *= 1 - .5 * np.sin(np.pi * clamp(k0))   # a million points in flight fill the frame, so dim them
    if t >= DROP: expo += 9 * np.exp(-(t - DROP) * 11)
    expo *= 1 - sm((t - DUR + 1.1) / 1.0)
    flare = (3 * clamp((t - 9.5) / 1.5) if t < DROP - 3 else .5 if t < DROP - .3 else 3) if t < DROP + .3 else .0
    hit = max([np.exp(-(t - c) * 7) for c in CUTS + [DROP - 3, DROP - 2, DROP - 1, *map(at, (58.66, 63.55, 68.66, 73.38))] if t >= c], default=0); tau = (t + FROM - 73.38) % TWO
    rows.append([SHAPES.index(p[1]), SHAPES.index(s[1]), k0, k1, s[3], s[4], s[5], lerp(p[6], s[6], k0), reach(t), expo, foc, lens, flare, t, .012 * bass(t) * (t > DROP) * .35, (.3 * clamp((-.9 - t) / .4) if t < 0 else .0 if t < 1 else .35 * clamp((t - 6) / 2)) if t < SILENCE else 0 if t < DROP else .55, .010 * hit + .002 * beat(t) * (t > DROP), tau * 9, .7 * np.exp(-tau * 3.5) * clamp((t - DROP - .6) / .5) * (1 if t < WALL or t > JIG else .25), *c0, *c1])
np.float32(rows).tofile(f'{D}/frames.bin'); open(f'{D}/shapes.txt', 'w').write('\n'.join(SHAPES))

SANS, MONO = '/usr/share/fonts/opentype/inter/InterDisplay-%s.otf', '/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-%s.ttf'
blob, index, size = [], [], 0
def text(t0, t1, s, y, px, col, font=SANS % 'SemiBold', cut=False, mid=960):
    global size
    f = ImageFont.truetype(font, int(px * SC)); x0, y0, x1, y1 = f.getbbox(s); pad = int(24 * SC); w, h = x1 - x0 + 2 * pad, int(px * SC * 1.3) + 2 * pad
    m = Image.new('L', (w, h)); ImageDraw.Draw(m).text((pad - x0, pad), s, 255, font=f); sh = np.asarray(m.filter(ImageFilter.GaussianBlur(9 * SC)), float) / 255 * 2.6; a = np.asarray(m, float) / 255; sh = np.minimum(sh, .8)
    al = a + sh * (1 - a); im = np.zeros((h, w, 4), np.uint8); im[..., :3] = np.uint8(np.array(col) * (a / np.maximum(al, 1e-6))[..., None]); im[..., 3] = np.uint8(al * 255)
    assert w <= W, s; blob.append(im.tobytes()); index.append(f'{t0:.4f} {t1:.4f} {int(mid * SC - w / 2)} {int(y * SC) - pad} {-w if cut else w} {h} {size}'); size += im.nbytes
CREAM, ORANGE, GREY = (255, 246, 238), (255, 160, 92), (215, 210, 225)
def say(t0, t1, a, b=None):
    """Words pop in one after another; *starred* words are orange."""
    f = ImageFont.truetype(SANS % 'Bold', 200); ws = a.split(); gap = f.getlength(' ') * .36; wide = [f.getlength(w.strip('*')) * .36 for w in ws]; x = 960 - (sum(wide) + gap * (len(ws) - 1)) / 2
    for i, (s, w) in enumerate(zip(ws, wide)):
        c = ORANGE if s[0] == '*' else CREAM; t = t0 + i * min(.09, (t1 - t0) * .3 / len(ws)); s = s.strip('*'); mid = x + w / 2; x += w + gap
        for j, z in enumerate((1.32, 1.16, 1.06)): text(t + j / 30, t + (j + 1) / 30, s, 848 - 36 * (z - 1), 72 * z, c, SANS % 'Bold', True, mid)
        text(t + .1, t1, s, 848, 72, c, SANS % 'Bold', True, mid)
    if b: text(t0 + .25, t1, b, 950, 38, (255, 206, 175), MONO % 'Bold')

# the countdown: the song's own loudness from the first screen to the drop, filling up as it plays
START, THREE = -3.1, DROP - 3; BARS = 120
def bar(t0, t1, x, y, w, h, col):
    global size
    w, h = max(1, round(w * SC)), max(1, round(h * SC)); blob.append(bytes([*col, 255]) * (w * h)); index.append(f'{t0:.4f} {t1:.4f} {round(x * SC)} {round(y * SC - h / 2)} {-w} {h} {size}'); size += 4 * w * h
edges = ((np.linspace(START, DROP, BARS + 1) + FROM) * sr).astype(int); loud = np.array([np.sqrt((x[a:b] ** 2).mean()) for a, b in zip(edges, edges[1:])]); quiet = np.percentile(loud, 18); loud = ((loud - quiet * .85) / (loud.max() - quiet * .85)).clip(0, 1)
for i, l in enumerate(loud):
    t = lerp(START, DROP, i / BARS); X = 960 + (i - BARS / 2) * 9; h = 3 + 44 * l ** 1.3
    if t > START: bar(START, t, X, 128, 5, h, (112, 104, 130))
    bar(t, DROP, X, 128, 5, h, ORANGE)
bar(START, DROP, 960 + BARS / 2 * 9 + 4, 128, 5, 62, CREAM)
for i in range(round((THREE - START) * 10)): t = START + i / 10; text(t, t + .1, f'drop in {DROP - t:4.1f}', 40, 46, CREAM, MONO % 'Bold', True)

# tracking boxes: every box follows a real object in the scene
lines, tags = [], {}
def track(t0, t1, items, half, link=True, col=(1, .75, .55)):
    """items: (label, position or function of time, colour or None)"""
    for i in range(max(0, int(np.ceil((t0 + INTRO) * FPS))), min(len(rows), int((t1 + INTRO) * FPS))):
        t = i / FPS - INTRO; c = camera(t)[0]; e, r, u, fw = (np.array(c[j:j + 3]) for j in (0, 3, 6, 9)); last = None; used = []
        for n, (s, p, k) in enumerate(items):
            if t < t0 + n * .05: continue
            d = np.asarray(p(t) if callable(p) else p, float) - e; z = d @ fw
            if z < .1: continue
            iz = c[12] * W / z; X, Y = W / 2 + iz * (d @ r), H / 2 - iz * (d @ u); q = clamp(half * iz, 9 * SC, 400 * SC) * (1 + 1.2 * np.exp(-(t - t0 - n * .05) * 14)); g = min(q * .45, 26 * SC); k = k or col
            if not (q < X < W - q and 190 * SC < Y < 800 * SC): last = None; continue
            for a in (-1, 1):
                for b in (-1, 1): lines.extend(([i, X + a * q, Y + b * q, X + a * (q - g), Y + b * q, *k], [i, X + a * q, Y + b * q, X + a * q, Y + b * (q - g), *k]))
            if link and last: lines.append([i, *last, X, Y, *(.16 * np.array(col))])
            last = (X, Y); lx, ly = X + q, Y - q
            if any(abs(lx - a) < 250 * SC and abs(ly - b) < 32 * SC for a, b in used): continue
            used.append((lx, ly)); s = s(t) if callable(s) else s
            if s not in tags: n0 = len(index); text(0, 0, s, 0, 24, CREAM, MONO % 'Bold', True); tags[s] = index.pop().split()[4:]; assert len(index) == n0
            index.append(f'{t - .004:.4f} {t + .008:.4f} {int(X + q - 14 * SC)} {int(Y - q - 24 * SC)} ' + ' '.join(tags[s]))
RED, GREEN = (1, .22, .04), (.15, .9, .5)
track(.3, 6.2, [('token 1', GAL, None)], .0002)
tw = np.load(f'{D}/towers.npy'); tw = tw[np.argsort(-tw[:, 1])][:9]; track(DROP + .9, WALL, [(f'height {p[1]:.2f}', p, None) for i, p in enumerate(tw)], .17)
ch = np.load(f'{D}/charts.npy'); track(WALL + .35, at(58.5), [(f'chart {i + 1} ok', ch[i], None) for i in (48, 71, 53, 98, 57, 80, 105, 62, 107)], .16)
track(at(58.7), JIG, [('chart 103 wrong', ch[102], RED)] + [(f'chart {i + 1} ok', ch[i], GREEN) for i in (101, 103)], .165, False)
jz = np.load(f'{D}/jig.npz'); J0, J1 = JIG + .75, at(63.55)
def piece(n):
    def k(t): return sm(clamp((t - J0) / (J1 - J0)) * 5 - jz['od'][n] * 4)
    return (lambda t: f'piece {n + 1}' + (' placed' if k(t) == 1 else '')), (lambda t: lerp(jz['away'][n], jz['mid'][n], k(t))), None
track(JIG + .5, at(63.5), [piece(n) for n in (14, 21, 29, 40, 43, 54, 57, 66, 69)], .2)
track(CODE + 1.45, PC, [('opus 5.5', [-1.5, -.65, .1], None), ('+25 points', [1.5, -.1, .1], RED)], .16)
DESK = lambda x, y: [(x / 1100 - .5) * 3.3, (.5 - y / 860) * 2.58, .06]
track(at(69.1), TYPO - .35, [('terminal', DESK(415, 306), None), ('paint', DESK(800, 540), None), ('music', DESK(365, 630), None)], .3)
track(TYPO + .72, at(72.75), [('k', [.45, 0, .15], RED), ('c', [1.35, 0, .15], RED)], .42); track(at(73.4), RECAP[0], [('ok', [.45, 0, .15], GREEN), ('ok', [1.35, 0, .15], GREEN)], .42)
for a, b, p in zip(RECAP, RECAP[1:] + [NAME], ([0, 1.3, 0], [0, 0, 0], [0, 0, .06])): track(a, b, [('checked', p, GREEN)], .85)

say(-2.35, -.65, 'every *number* is from this *song.*', 'lighting up as it plays')
say(.35, 1.75, 'this is *one* *token.*', 'a small piece of a word')
for i in range(int(1.8 * 30), int(7.0 * 30)):
    n = 1 if i == 54 else int(np.searchsorted(REACH, reach(i / 30) * .94, 'right')) if i / 30 < 6.55 else 1_000_000
    text(i / 30, (i + 1) / 30, f'{max(1, n):,}', 846, 92, CREAM, MONO % 'Bold', True)
text(1.9, 4.6, 'zooming out', 966, 36, ORANGE, MONO % 'Bold'); text(4.7, 7.0, 'tokens, all read at once', 966, 36, ORANGE, MONO % 'Bold')
say(7.35, 9.0, 'i can hold a *million* at a time.'); say(9.15, THREE - .1, 'wait for it.')
say(DROP + .55, WALL - .05, 'i build in *3d.*', 'sharper spatial awareness than opus 5.5')
say(WALL + .2, at(58.62), 'one of these *176* charts is wrong.'); say(at(58.66), JIG - .05, '*found* it.', 'better at reading dense charts')
say(JIG + .3, at(61.7), 'i finish *jigsaws.*', 'looking at the screen, using a mouse'); say(at(61.75), CODE - .05, 'five tries. *five* *finished.*', 'opus 5.5 finished none')
say(CODE + .2, PC - .05, 'i solve *harder* code, for *less.*', 'frontiercode 2.0, medium effort, lower cost per run')
say(PC + .25, at(68.6), 'i built a *computer.*', 'a linux desktop inside a browser tab'); say(at(68.7), TYPO - .1, 'in *ten* *minutes.*', '3 of 5 tries worked. opus 5.5 needed more time')
say(TYPO + .3, at(72.7), 'wait.'); say(at(73.38), NAME - .05, 'i *check* my work.', 'more than opus 5.5 did')
text(NAME + .55, DUR, 'claude opus 5.6', 830, 76, CREAM, SANS % 'Bold'); text(NAME + .9, DUR, 'same price as opus 5.5', 928, 36, ORANGE, MONO % 'Bold')
text(NAME + 1.2, DUR, 'unofficial edit. results from anthropic\u2019s launch post. sound from @dontfink on tiktok', 1002, 26, GREY, MONO % 'Bold')
np.float32(lines).tofile(f'{D}/lines.bin'); assert len(index) < 60000
open(f'{D}/text.bin', 'wb').write(b''.join(blob)); open(f'{D}/text.txt', 'w').write('\n'.join(index)); print(len(rows), 'frames', len(index), 'captions', size >> 20, 'MB')
