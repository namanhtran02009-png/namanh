"""python3 shapes.py <dir> <sound.wav>: every shape as exactly 1,000,000 points (x y z delay r g b solid)."""
import sys, wave, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
D = sys.argv[1]; N = 1_000_000
R = np.random.default_rng(56); U = lambda *s: R.random(s, dtype=np.float32)
HOT, PINK, BLUE, WHITE, TEAL = map(np.float32, ([1, .22, .035], [1, .3, .5], [.06, .13, 1], [1, .85, .72], [.1, .65, .8]))
INTER = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
ORDER = R.permutation(N)   # the same shuffle everywhere, so points keep their identity between related shapes

def save(name, p, c, solid=1., delay=None):
    a = np.empty((N, 8), np.float32); assert len(p) == N, (name, len(p))
    a[:, :3] = p; a[:, 3] = U(N) if delay is None else delay; a[:, 4:7] = c; a[:, 7] = solid
    assert np.isfinite(a).all(); a[ORDER].tofile(f'{D}/{name}.pts')

def pick(w, n): return np.searchsorted(np.cumsum(w) / np.sum(w), R.random(n)).clip(0, len(w) - 1)

def boxes(n, c, h):
    """n points on the outside of boxes (centre c, half size h): position, normal, box index, face uv."""
    c, h = np.float32(c), np.float32(h); ar = np.stack([h[:, 1] * h[:, 2], h[:, 0] * h[:, 2], h[:, 0] * h[:, 1]], 1)
    f = pick(np.repeat(ar, 2, 1).ravel(), n); b, f = f // 6, f % 6; ax, sg = f // 2, (f % 2) * 2. - 1
    q = U(n, 3) * 2 - 1; i = np.arange(n); q[i, ax] = sg; nrm = np.zeros((n, 3), np.float32); nrm[i, ax] = sg
    return c[b] + q * h[b], nrm, b, ax, q

def lit(nrm, key=(-.5, .55, .67), base=.12):
    k = np.float32(key); k = k / np.linalg.norm(k)
    return (base + .9 * np.maximum(0, nrm @ k))[:, None] * np.float32([1, .93, .88]) + (.35 * np.maximum(0, nrm @ np.float32([.9, .1, -.3])))[:, None] * np.float32([.3, .45, 1])

def word(n, s, width, depth, front, side, size=400):
    """Extruded letters. Returns points, colours and the x fraction of each point."""
    f = ImageFont.truetype(INTER, size); x0, y0, x1, y1 = f.getbbox(s); w, h = x1 - x0 + 8, y1 - y0 + 8
    im = Image.new('L', (w, h)); ImageDraw.Draw(im).text((4 - x0, 4 - y0), s, 255, font=f)
    m = np.asarray(im) > 127; er = np.asarray(im.filter(ImageFilter.MinFilter(3))) > 127; k = width / w
    F, E = np.argwhere(m), np.argwhere(m & ~er); nf = int(n * .62); a, b = F[R.integers(len(F), size=nf)], E[R.integers(len(E), size=n - nf)]
    yx = np.concatenate([a, b]) + U(n, 2); z = np.concatenate([np.full(nf, depth / 2), (U(n - nf) - .5) * depth])
    p = np.stack([(yx[:, 1] - w / 2) * k, (h / 2 - yx[:, 0]) * k, z], 1)
    sh = np.concatenate([.75 + .35 * (1 - a[:, 0] / h), .25 + .75 * (z[nf:] / depth + .5)])[:, None]
    c = np.where(np.arange(n)[:, None] < nf, front, side) * sh
    rim = np.isin(np.arange(n), np.arange(nf)) & ~er[yx[:, 0].astype(int).clip(0, h - 1), yx[:, 1].astype(int).clip(0, w - 1)]; c[rim] *= 1.8
    return p.astype(np.float32), c.astype(np.float32), yx[:, 1] / w

def grid(n, y, size=7, gap=.5):
    """A floor of thin glowing lines that fades with distance."""
    a = (U(n, 2) - .5) * 2 * size; i = np.arange(n); ax = i % 2; a[i, ax] = np.round(a[i, ax] / gap) * gap + R.normal(size=n) * .004
    far = np.exp(-(np.linalg.norm(a, axis=1) / (size * .55)) ** 2)[:, None]; dash = (np.sin(a[i, 1 - ax] * 5 + a[i, ax] * 40) > .93)[:, None]
    return np.stack([a[:, 0], np.full(n, y), a[:, 1]], 1), (BLUE * .5 + PINK * .1 + dash * HOT * 3) * far

def sphere(n): v = R.normal(size=(n, 3)).astype(np.float32); return v / np.linalg.norm(v, axis=1)[:, None]

# one token, then a galaxy of them
r = np.abs(R.normal(size=N)) * 1.7 + .02; core = U(N) < .16; r[core] *= .22
arm = R.integers(4, size=N) * np.pi / 2 + R.normal(size=N) * .3 / (.45 + r * .35); th = arm + 2.1 * np.log(r + .25) + core * U(N) * 6.3
gal = np.stack([r * np.cos(th), R.normal(size=N) * (.07 + .15 * np.exp(-r * 1.6)), r * np.sin(th)], 1); q = np.clip(r / 3.6, 0, 1)[:, None]; tw = U(N, 1)
c = WHITE * .8 * np.exp(-q * 9) + HOT * 1.2 * np.exp(-((q - .22) / .2) ** 2) + PINK * .7 * np.exp(-((q - .5) / .2) ** 2) + BLUE * 1.5 * np.clip(q * 1.5 - .35, 0, 1)
c = c * (.25 + 2.2 * tw ** 5) + (U(N, 1) < .004) * WHITE * 5
first = int(ORDER[0]); gal[first] = [1.9, .05, .9]; c[first] = WHITE * 4
save('galaxy', gal, c, 0); np.save(f'{D}/reach.npy', np.sort(np.linalg.norm(gal - gal[first], axis=1)))
v = sphere(N); g = np.sin(v[:, 0] * 9) * np.sin(v[:, 1] * 11 + 1) * np.sin(v[:, 2] * 8)
save('ball', v * (1 + .09 * g + .02 * R.normal(size=N))[:, None], (HOT * np.clip(.75 + g * 1.4, .06, 2)[:, None] + WHITE * np.clip(g * 2 - .5, 0, 1)[:, None] * 2) * (.4 + tw), 1)
save('dot', v * (.012 * U(N, 1) ** .33), np.tile(HOT * .25 + WHITE * .2, (N, 1)), 0)

# an architect's model: a blueprint of every floor, then the finished buildings in white with warm windows
# x, z, half width, height, corner shape (2 round, 8 square), twist, taper
B = np.array([[0, 0, .4, 2.65, 8, 2.6, .3], [-.95, .1, .27, 1.75, 2, 0, 0], [.95, -.15, .29, 2.0, 8, .5, .15], [.1, -1.0, .3, 1.5, 8, 0, .35], [-.15, 1.0, .27, 1.05, 3, -.7, 0],
    [1.0, .85, .25, 1.25, 2, 0, .4], [-1.0, -.95, .27, 1.3, 8, 0, 0], [-1.05, 1.0, .3, .62, 8, 0, 0], [1.05, -1.1, .28, .85, 3, .6, 0], [1.75, .2, .22, .8, 8, 0, 0], [-1.75, -.3, .24, .95, 3, -.5, .2],
    [.45, 1.75, .3, .42, 8, 0, 0], [-.5, -1.8, .27, .7, 2, 0, 0], [1.75, 1.35, .22, .5, 2, 0, 0], [-1.8, .8, .22, .55, 8, 0, 0], [1.6, -1.8, .25, .6, 8, 0, .3], [-1.6, 1.8, .24, .4, 2, 0, 0]])
FL = .1; tall = np.round(B[:, 3] / FL).astype(int); n = 740_000; b = pick(B[:, 2] * (B[:, 3] + .25), n); bx, bz, bw, _, bp, bt, bq = B[b].T
floor_ = (U(n) * tall[b]).astype(int); a = U(n) * 6.2832; roof = U(n) < .5 * bw / (B[b, 3] + bw); slab = ~roof & (U(n) < .42); glass = ~roof & ~slab
def rim(a, y, out=1.):   # a point on the outline of the building at height y, and which way the wall faces
    c, s = np.cos(a), np.sin(a); r = bw * (1 - bq * y / B[b, 3]) * out * (np.abs(c) ** bp + np.abs(s) ** bp) ** (-1 / bp); nx, nz = np.sign(c) * np.abs(c) ** (bp - 1), np.sign(s) * np.abs(s) ** (bp - 1); l = np.hypot(nx, nz) + 1e-9
    w = bt * np.floor(y / FL + 1e-3) * FL / B[b, 3]; cw, sw = np.cos(w), np.sin(w); X, Z = c * r, s * r
    return np.stack([bx + X * cw - Z * sw, y, bz + X * sw + Z * cw], 1), np.stack([(nx * cw - nz * sw) / l, np.zeros(n), (nx * sw + nz * cw) / l], 1)
v = U(n); lip = slab & (U(n) < .4); y = np.where(roof, tall[b] * FL, floor_ * FL + np.where(slab, .024 * np.where(lip, 1, v), .024 + .076 * v))
p, nr = rim(a, np.minimum(y, tall[b] * FL - 1e-4), np.where(roof, 1.07 * np.sqrt(v), np.where(lip, 1 + .07 * v, np.where(slab, 1.07, 1)))); p[:, 1] = y; nr[roof | lip] = [0, 1, 0]
panes = np.maximum(8, np.round(bw * 60)); pane = np.floor(a / 6.2832 * panes); bar = glass & (np.abs(a / 6.2832 * panes % 1 - .5) > .42)
warm = (b * 7919 + floor_ * 104729 + pane.astype(int) * 1299709) % 1000 / 1000; sky = np.clip(.5 + .5 * nr[:, 0], 0, 1)[:, None]
c1 = np.float32([.8, .77, .76]) * lit(nr, (.3, .4, .87), .05) * .62; c1[glass] = (np.float32([.012, .03, .075]) + sky * [.02, .075, .17])[glass]; on = glass & (warm < .36) & ~bar; c1[on] = (WHITE * [1, .56, .24] * (.55 + .8 * v[:, None]))[on]; c1[slab & ~lip & (v < .35)] *= .45; c1[bar] *= 4
crown = (b == 0) & (floor_ >= tall[0] - 2) & slab; c1[crown] = HOT * 2.6
q, _ = rim(np.where(glass & (np.arange(n) % 5 == 0), np.round(a / 1.5708) * 1.5708 + .7854, a), np.where(glass & (np.arange(n) % 5 == 0), y, np.where(roof, tall[b] - 1e-3, floor_) * FL), 1.03)   # floors as single lines, plus the corners
c0 = (BLUE * .3 + TEAL * .7 + WHITE * .05) * (.3 + .4 * (y / B[b, 3]))[:, None]; c0[b == 0] *= 1.7
# the board: drawn streets, plot outlines, little trees
m = N - n; T = 50_000; size = 2.45; g = (U(m, 2) - .5) * 2 * size; i = np.arange(m); line = i % 5 < 2; ax = i % 2; major = i % 3 == 0
g[line, ax[line]] = (np.round(g[i, ax] / np.where(major, .5, .125)) * np.where(major, .5, .125) + R.normal(size=m) * .0025)[line]; gp = np.stack([g[:, 0], np.zeros(m), g[:, 1]], 1)
gc = np.where(line[:, None], (BLUE * .25 + TEAL * .5) * np.where(major, 1.1, .3)[:, None], np.float32([.006, .02, .075]))
spots = np.array([s for s in (U(900, 2) - .5) * 4.7 if (np.hypot(*(s - B[:, :2]).T) > B[:, 2] * 1.5 + .07).all()])[:90]; t = i[-T:] % len(spots); o = sphere(T); tr = (.035 + .03 * U(len(spots)))[t][:, None]
trees = o * tr + np.stack([spots[t, 0], tr[:, 0] * 1.5, spots[t, 1]], 1); treec = np.float32([.16, .4, .2]) * lit(o, (.3, .4, .87), .06) * .9
np.save(f'{D}/towers.npy', np.stack([B[:, 0], tall * FL, B[:, 1]], 1)[(B[:, 3] > .7) & (B[:, 0] > -.5)])   # the ones not hidden behind others; G0, G1 = gp.copy(), gp; G0[-T:, [0, 2]] = spots[t] + o[:, [0, 2]] / np.linalg.norm(o[:, [0, 2]], axis=1)[:, None] * tr; G0[-T:, 1] = .004; G1[-T:] = trees
C1 = gc.copy(); C1[-T:] = treec; gc[-T:] = TEAL * .6; so = np.concatenate([np.full(n, .55), np.ones(m)])
save('city0', np.concatenate([q, G0]), np.concatenate([c0, gc]), so)
save('city1', np.concatenate([p, G1]), np.concatenate([c1, C1]), 1, np.concatenate([(y / 2.7).clip(0, 1) * .85 + U(n) * .15, U(m) * .3]))

# 176 charts on a curved wall, one is wrong
CX, CY = 22, 8; k = np.arange(N) % (CX * CY); cx, cy = k % CX, k // CX; bad = k == 4 * CX + 14; kind = U(N); u = U(N)
curve = lambda u: .5 + .24 * np.sin(u * 9 + cy * .25 + cx * .2) + np.where(bad, .3 * np.exp(-(((u - .62) / .09) ** 2)), 0)
v = curve(u); line = kind < .5; area = (kind >= .5) & (kind < .8); frame = kind >= .8
v = np.where(line, v + R.normal(size=N) * .012, np.where(area, v * U(N), v)); e = R.integers(4, size=N)
u2 = np.where(frame, np.select([e == 0, e == 1], [-.07, 1.07], u * 1.14 - .07), u); v2 = np.where(frame, np.select([e == 2, e == 3], [.0, 1.], U(N)), v)
ang = (cx + .5 + (u2 - .5) * .8 - CX / 2) * .1; Y = (CY / 2 - cy - .5 + (v2 - .5) * .84) * .42; rad = 4.2 - .05 * line
P = np.stack([rad * np.sin(ang), Y, -rad * np.cos(ang)], 1); tone = np.where(line, 1.5, np.where(area, .1 + .35 * v2 ** 2, .28))[:, None]
c0 = (BLUE * .8 + TEAL * .7) * tone; save('wall0', P, c0, .9); c1 = np.where(bad[:, None], HOT * 2.6 * tone, c0 * .3); save('wall1', P, c1, .9, 0)
np.save(f'{D}/bad.npy', P[bad].mean(0)); np.save(f'{D}/charts.npy', [P[k == i].mean(0) for i in range(CX * CY)])

# a jigsaw: thrown pieces, then the finished picture
pic, ids = (np.asarray(Image.open(f'{D}/{f}.png').convert('RGB'), np.float32) for f in ('pic', 'ids')); h, w = pic.shape[:2]
yx = U(N, 2) * [h, w]; iy, ix = yx[:, 0].astype(int).clip(1, h - 2), yx[:, 1].astype(int).clip(1, w - 2)
pid = np.rint((ids[iy, ix, 0] - 10) / 20).clip(0, 11).astype(int) + 12 * np.rint((ids[iy, ix, 1] - 10) / 30).clip(0, 7).astype(int)
edge = sum(np.abs(ids[iy + a, ix + b] - ids[iy, ix]).sum(1) > 6 for a, b in ((1, 0), (0, 1), (-1, 0), (0, -1))) > 0
c = (pic[iy, ix] / 255) ** 2.2 * 1.25; c[edge] *= .12
flat = np.stack([(yx[:, 1] / w - .5) * 4.2, (.5 - yx[:, 0] / h) * 2.8, np.zeros(N)], 1).astype(np.float32)
mid = np.stack([((np.arange(96) % 12 + .5) / 12 - .5) * 4.2, (.5 - (np.arange(96) // 12 + .5) / 8) * 2.8, np.zeros(96)], 1)
ax = sphere(96); an = U(96) * 5 + 1; loc = (flat - mid[pid]).astype(np.float32); A, T = ax[pid], an[pid][:, None]
rot = loc * np.cos(T) + np.cross(A, loc) * np.sin(T) + A * (A * loc).sum(1)[:, None] * (1 - np.cos(T))
away = sphere(96) * (np.array([3.4, 2., 1.7]) * (.55 + .45 * U(96, 1))) + [0, 0, 1.2]
save('pieces', rot + away[pid], c * .9); od = np.argsort(np.argsort((np.arange(96) % 12) + (np.arange(96) // 12) * 1.6 + U(96) * 5)) / 95
save('puzzle', flat, c, 1, od[pid]); np.savez(f'{D}/jig.npz', away=away, mid=mid, od=od)

# 100 blocks per model, one per percent solved
def blocks(x0): return [[x0 + (i % 10 - 4.5) * .2, (i // 10 - 4.5) * .2 - .25, 0] for i in range(100)]
n = 660_000; p, nr, b, _, _ = boxes(n, blocks(-1.5) + blocks(1.5), [[.082, .082, .082]] * 200); idx, new = b % 100, b >= 100
L = lit(nr, base=.25); off = np.float32([.05, .05, .085]) * L * 1.6
t1, k1, _ = word(90_000, '31%', 1.05, .1, WHITE * .75, BLUE * .3); t2, k2, _ = word(90_000, '56%', 1.35, .14, HOT * 2.2, HOT * .5)
t3, k3, _ = word(30_000, 'Opus 5.5', .8, .03, WHITE * .7, BLUE * .2); t4, k4, _ = word(30_000, 'Opus 5.6', .8, .03, WHITE * 1.4, HOT * .4)
P = np.concatenate([p, t1 + [-1.5, 1.12, 0], t2 + [1.5, 1.17, 0], t3 + [-1.5, -1.5, 0], t4 + [1.5, -1.5, 0], (fl := grid(100_000, -1.72))[0]]); T = np.concatenate([k1, k2, k3, k4])
full = np.where(new[:, None], (idx < 56)[:, None] * (HOT * 1.9), (idx < 31)[:, None] * (BLUE * .9 + WHITE * .16)) * L
save('bars0', P, np.concatenate([off, T * np.repeat([.02, 1], [180_000, 60_000])[:, None], fl[1]]))
save('bars1', P, np.concatenate([np.where(full.sum(1, keepdims=True) > 0, full, off), T, fl[1]]), 1, np.concatenate([idx / 60, np.full(180_000, .75), np.zeros(160_000)]).clip(0, 1))

# a computer
def screen(f):
    im = np.asarray(Image.open(f'{D}/{f}.png').convert('RGB'), np.float32); return (im[SY, SX] / 255) ** 2.2
n = 720_000; s = U(n, 2); SY, SX = (s[:, 0] * 860).astype(int), (s[:, 1] * 1100).astype(int)
scr = np.stack([(s[:, 1] - .5) * 3.3, (.5 - s[:, 0]) * 2.58, np.full(n, .06)], 1)
fl = grid(70_000, -1.95); p, nr, b, _, _ = boxes(N - n - 70_000, [[0, 1.38, 0], [0, -1.4, 0], [-1.74, 0, 0], [1.74, 0, 0], [0, 0, -.12], [0, -1.62, -.1], [0, -1.82, .1]] + [[(i - 6.5) * .21, -1.84, .75 + j * .2] for i in range(14) for j in range(4)],
    [[1.83, .09, .12], [1.83, .11, .12], [.09, 1.3, .12], [.09, 1.3, .12], [1.7, 1.3, .08], [.2, .16, .08], [.75, .03, .4]] + [[.085, .03, .075]] * 56)
body = np.float32([.3, .29, .36]) * lit(nr, base=.2); keys = b >= 7; body[keys] = body[keys] * .9 + BLUE * .1; P = np.concatenate([scr, p, fl[0]]); body = np.concatenate([body, fl[1]])
save('boot', P, np.concatenate([screen('boot') * 2.6 + .012, body])); save('desk', P, np.concatenate([screen('desk') * 1.25, body]), 1, np.concatenate([s[:, 0], U(N - n)]))

# a typo, caught: the letters K and C change places
fl = grid(160_000, -1.1); one = [word(140_000, ch, .8, .3, WHITE * 1.05, HOT * .8) for i, ch in enumerate('CHEKCS')]
def spell(xs, ys, zs, hot):
    P = np.concatenate([o[0] / [1, 1, 1] + [xs[i], ys[i], zs[i]] for i, o in enumerate(one)] + [fl[0]]); return P, np.concatenate([o[1] * (HOT * 2 if i in (3, 4) and hot else 1) for i, o in enumerate(one)] + [fl[1]])
X = (np.arange(6) - 2.5) * .9; Y = X.copy(); Y[[3, 4]] = X[[4, 3]]; mid = X.copy(); mid[[3, 4]] = X[3:5].mean(); O = np.zeros(6)
save('typo', *spell(X, O, O, 0)); save('typo2', *spell(X, O, O, 1), 1, 0); save('swap', *spell(mid, [0, 0, 0, .95, -.95, 0], [0, 0, 0, .5, -.3, 0], 1), 1, 0); save('fixed', *spell(Y, O, O, 0), 1, 0)

# 5.6, inside a ring of light
n = 640_000; p, c, _ = word(n, '5.6', 3.3, .55, HOT * 1.5, PINK * .55); m = N - n; a = U(m) * 6.2832; r = 2.6 + np.abs(R.normal(size=m)) * .75 + .12 * np.sin(a * 5)
ring = np.stack([r * np.cos(a), R.normal(size=m) * .035 - .1 + .2 * np.sin(a) * 0, r * np.sin(a)], 1); tt = .5; ring = ring @ np.float32([[np.cos(tt), np.sin(tt), 0], [-np.sin(tt), np.cos(tt), 0], [0, 0, 1]])
rc = (WHITE * np.exp(-(r - 2.6) * 3)[:, None] + PINK * .7 + BLUE * np.clip(r - 3, 0, 1)[:, None] * 2) * (.15 + 1.6 * U(m, 1) ** 4)
save('name', np.concatenate([p, ring]), np.concatenate([c, rc]), np.concatenate([np.ones(n), np.zeros(m)]))

# 3, 2, 1: a digit inside a dial that sweeps round once a second
def count(s, front, rim):
    f = 620_000; d, dc, _ = word(f, s, {'1': .72}.get(s, 1.0), .3, front, rim); n = N - f; i = np.arange(n); a = U(n); k = i % 4
    t = np.round(a * 100) / 100; a = np.where(k < 2, t + R.normal(size=n) * .0006, a); big = np.round(t * 100) % 10 == 0
    r = np.select([k < 2, k == 2], [1.02 + U(n) * np.where(big, .13, .06), .96 + R.normal(size=n) * .004], 1.22 + R.normal(size=n) * .004); half = (k == 3) & ((a * 8) % 1 > .55); r[half] = 1.27
    p = np.stack([np.sin(a * 6.2832) * r, np.cos(a * 6.2832) * r, -.15 + .12 * (k == 3)], 1); c = np.where((big & (k < 2))[:, None], rim * 3, rim * 1.3)
    save('n' + s, np.concatenate([d, p]), np.concatenate([dc, c]), 1, np.concatenate([np.zeros(f), a.clip(0, 1)]))
count('3', WHITE * 1.1, BLUE * .9 + TEAL * .4); count('2', PINK * 1.9, PINK * .7); count('1', HOT * 2.4, HOT * .8)

# the opening screen: a terminal, typed one letter at a time (letters fly in from the front)
MONO = '/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-%s.ttf'; sw, sh = 1800, 900
def typed(n, s, x, y, px):
    f = ImageFont.truetype(MONO % 'Bold', px); im = Image.new('L', (sw, sh)); ImageDraw.Draw(im).text((x, y), s, 255, font=f)
    a = np.argwhere(np.asarray(im) > 127); a = a[R.integers(len(a), size=n)] + U(n, 2); ch = np.floor((a[:, 1] - x) / f.getlength('m'))
    return np.stack([(a[:, 1] - sw / 2) / 500, (sh / 2 - a[:, 0]) / 500, np.full(n, .03)], 1), (ch / (len(s) - 1)).clip(0, 1)
q0, _ = typed(130_000, '> make an edit about claude opus 5.6', 110, 170, 60); q1, d1 = typed(260_000, "i can't hear this sound.", 110, 400, 100); q2, d2 = typed(240_000, 'i hear its code.', 110, 610, 100)
n = N - 630_000; g = U(n, 2) * [sw, sh]; kind = np.arange(n) % 8; e = R.integers(4, size=n); rim = kind == 0
g[rim] = np.stack([np.select([e == 0, e == 1], [0, sw], g[:, 0]), np.select([e == 2, e == 3], [0, sh], g[:, 1])], 1)[rim]; top = (g[:, 1] < 84) & ~rim
back = np.stack([(g[:, 0] - sw / 2) / 500, (sh / 2 - g[:, 1]) / 500, np.zeros(n)], 1); bc = np.tile(np.float32([.012, .011, .02]), (n, 1)) * (1 + .8 * (g[:, 1:] % 6 < 2)); bc[top] = [.05, .045, .075]; bc[rim] = [.22, .2, .34]
for i, c in enumerate((HOT, WHITE * .5, BLUE)): bc[np.hypot(g[:, 0] - 50 - i * 40, g[:, 1] - 42) < 12] = c
near = lambda q: q + R.normal(size=q.shape) * .05 + [0, 0, .9]
def screen_with(name, a, b, delay):
    p = np.concatenate([back, q0, q1 if a else near(q1), q2 if b else near(q2)]); c = np.concatenate([bc, np.tile(WHITE * .42, (len(q0), 1)), np.tile(WHITE * 1.5 * a, (len(q1), 1)), np.tile(HOT * 2.4 * b, (len(q2), 1))])
    p[first] = [0, 0, -.01]; c[first] = 0; save(name, p, c, np.concatenate([np.ones(n + len(q0)), np.full(len(q1), a), np.full(len(q2), b)]), delay)
Z0 = np.zeros(n + len(q0)); screen_with('type0', 0, 0, 0); screen_with('type1', 1, 0, np.concatenate([Z0, d1, 0 * d2])); screen_with('type2', 1, 1, np.concatenate([Z0, 0 * d1, d2]))

# the sound as a wall of its own samples (16 bit, in hex). Column = moment, row = pitch, brightness = how loud that pitch is then
wf = wave.open(sys.argv[2]); sr = wf.getframerate(); snd = np.frombuffer(wf.readframes(wf.getnframes()), '<i2').reshape(-1, 2)[:, 0]
COLS, ROWS = 28, 26; when = 39.05 - 2.4 + 1.8 * 20 / 21 * np.arange(COLS) / (COLS - 1)   # must match 'num1' in direct.py
start = (when * sr).astype(int); spec = np.abs(np.fft.rfft(np.stack([snd[i - 2048:i + 2048] for i in start]) * np.hanning(4096), axis=1)); hz = np.geomspace(45, 13000, ROWS + 1) / sr * 4096
band = np.stack([np.log(spec[:, int(a):max(int(a) + 1, int(b))].mean(1) + 1) for a, b in zip(hz, hz[1:])], 1); lo, hi = np.percentile(band, 15, axis=0), np.percentile(band, 97, axis=0); band = ((band - lo) / (hi - lo)).clip(0, 1)
f = ImageFont.truetype(MONO % 'Bold', 40); gw = f.getlength('0'); glyph = {}
for ch in '0123456789abcdef':
    im = Image.new('L', (26, 52)); ImageDraw.Draw(im).text((1, 0), ch, 255, font=f); glyph[ch] = np.argwhere(np.asarray(im) > 127)
cell = np.arange(N) % (COLS * ROWS); col, row = cell // ROWS, cell % ROWS; dig = R.integers(4, size=N); hexa = np.char.mod('%04x', snd[start[:, None] + np.arange(ROWS)].astype(np.uint16)); chars = np.array([list(x) for x in hexa.ravel()]).reshape(COLS, ROWS, 4)[col, row, dig]
yx = np.zeros((N, 2)); 
for ch, a in glyph.items(): m = chars == ch; yx[m] = a[R.integers(len(a), size=m.sum())]
yx += U(N, 2); P = np.stack([(col - (COLS - 1) / 2) * .37 + (dig * gw + yx[:, 1] - 2 * gw) * .0032, (row - (ROWS - 1) / 2) * .185 + (26 - yx[:, 0]) * .0032, np.zeros(N)], 1)
v = (row / (ROWS - 1))[:, None]; tone = HOT * np.clip(1 - v * 2, 0, 1) + PINK * (1 - np.abs(v * 2 - 1)) + (BLUE + TEAL * .5) * np.clip(v * 2 - 1, 0, 1); lvl = band[col, row][:, None]
dim = tone * .05 + .006; full = tone * (.07 + 3 * lvl ** 2.5) + WHITE * 1.2 * lvl ** 6; so = np.ones(N); P[first] = [0, 0, .02]; dim[first] = full[first] = WHITE * 4; so[first] = 0
save('num0', P, dim, so); save('num1', P, full, so, col / (COLS - 1))
