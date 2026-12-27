// splat <dir> <W> <H> <first> <count> <step>: draws 1,000,000 points per frame as light, writes raw rgb24 to stdout.
// Motion blur and depth of field are sampled per point: each point gets its own moment in the shutter and spot on the lens.
#include <fcntl.h>
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/mman.h>
#define N 1000000
#define PASS 3
#define DUST 7000
typedef struct { float x, y, z, d, r, g, b, s; } Pt;
typedef struct { float e[3], r[3], u[3], f[3], z; } Cam;
typedef struct { float A, B, k0, k1, stag, amp, swirl, size, reveal, expo, focus, lens, flare, t, wob, dust, split, ring, shock; Cam c0, c1; } Frame;
typedef struct { float t0, t1; int x, y, w, h; long off; } Text;
typedef struct { float fi, x0, y0, x1, y1, r, g, b; } Line;
typedef struct { float X, Y, z, r, g, b, s, pr; } Q;
static int W, H; static float *C, *G, *Z, *bl[7]; static int bw[7], bh[7];
static inline float hsh(uint32_t n) { n = (n ^ 61) ^ (n >> 16); n *= 9; n ^= n >> 4; n *= 0x27d4eb2d; n ^= n >> 15; return n * 2.3283064e-10f; }
static inline float mix(float a, float b, float k) { return a + (b - a) * k; }
static inline float sat(float x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
static void *map(const char *d, const char *f) {
  char p[512]; snprintf(p, 512, "%s/%s.pts", d, f); int h = open(p, O_RDONLY); if (h < 0) { perror(p); exit(1); }
  void *m = mmap(0, N * sizeof(Pt), PROT_READ, MAP_SHARED | MAP_POPULATE, h, 0); if (m == MAP_FAILED) { perror(p); exit(1); } return m;
}
static void *slurp(const char *d, const char *f, long *n) {
  char p[512]; snprintf(p, 512, "%s/%s", d, f); FILE *h = fopen(p, "rb"); if (!h) { perror(p); exit(1); }
  fseek(h, 0, 2); *n = ftell(h); rewind(h); char *m = calloc(1, *n + 1); if (fread(m, 1, *n, h) != (size_t)*n) exit(1); fclose(h); return m;
}
static inline void put(float *b, float X, float Y, float r, float g, float bb, float w, float rad) {   // soft dot
  if (rad < .8f) {
    X -= .5f; Y -= .5f; int x = floorf(X), y = floorf(Y); if (x < 0 || y < 0 || x >= W - 1 || y >= H - 1) return;
    float a = X - x, c = Y - y, q[4] = {(1 - a) * (1 - c), a * (1 - c), (1 - a) * c, a * c};
    for (int i = 0; i < 4; i++) { float *p = b + 4 * ((y + (i >> 1)) * W + x + (i & 1)), v = q[i] * w; p[0] += r * v; p[1] += g * v; p[2] += bb * v; p[3] += v; }
  } else {
    int x0 = fmaxf(0, X - rad - 1), x1 = fminf(W - 1, X + rad + 1), y0 = fmaxf(0, Y - rad - 1), y1 = fminf(H - 1, Y + rad + 1); w /= 3.1416f * rad * rad;
    for (int y = y0; y <= y1; y++) for (int x = x0; x <= x1; x++) {
      float dx = x + .5f - X, dy = y + .5f - Y, v = w * sat(rad + .5f - sqrtf(dx * dx + dy * dy)); if (v <= 0) continue;
      float *p = b + 4 * (y * W + x); p[0] += r * v; p[1] += g * v; p[2] += bb * v; p[3] += v;
    }
  }
}
static void blur(float *a, int w, int h) {   // 5 tap gaussian, both ways
  static float *t; t = realloc(t, sizeof(float) * 3 * (w > h ? w : h) * h * 2); const float k[3] = {.375f, .25f, .0625f};
  for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) for (int c = 0; c < 3; c++) { float s = 0; for (int i = -2; i <= 2; i++) { int q = x + i; q = q < 0 ? 0 : q >= w ? w - 1 : q; s += k[abs(i)] * a[3 * (y * w + q) + c]; } t[3 * (y * w + x) + c] = s; }
  for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) for (int c = 0; c < 3; c++) { float s = 0; for (int i = -2; i <= 2; i++) { int q = y + i; q = q < 0 ? 0 : q >= h ? h - 1 : q; s += k[abs(i)] * t[3 * (q * w + x) + c]; } a[3 * (y * w + x) + c] = s; }
}
static inline float tap(float *a, int w, int h, float x, float y, int c) {
  x = fmaxf(0, fminf(w - 1.001f, x)); y = fmaxf(0, fminf(h - 1.001f, y)); int i = x, j = y; float u = x - i, v = y - j; float *p = a + 3 * (j * w + i) + c;
  int R = i < w - 1 ? 3 : 0, D = j < h - 1 ? 3 * w : 0; return (p[0] * (1 - u) + p[R] * u) * (1 - v) + (p[D] * (1 - u) + p[D + R] * u) * v;
}
static inline float film(float x) { x *= .8f; return sat(x * (2.51f * x + .03f) / (x * (2.43f * x + .59f) + .14f)); }

int main(int n, char **v) {
  if (n != 7) { fprintf(stderr, "usage: splat dir W H first count step\n"); return 2; }
  W = atoi(v[2]); H = atoi(v[3]); int first = atoi(v[4]), count = atoi(v[5]), step = atoi(v[6]); long nb, nt, nl;
  char *names = slurp(v[1], "shapes.txt", &nb); Pt *S[32]; int ns = 0; for (char *t = strtok(names, "\n"); t; t = strtok(0, "\n")) S[ns++] = map(v[1], t);
  Frame *F = slurp(v[1], "frames.bin", &nb); int nf = nb / sizeof(Frame);
  char *list = slurp(v[1], "text.txt", &nl); uint8_t *px = slurp(v[1], "text.bin", &nt); static float tone[8192]; for (int i = 0; i < 8192; i++) tone[i] = powf(film(i / 1500.f * (i / 1500.f)), 1 / 2.2f);
  long nq; Line *ln = slurp(v[1], "lines.bin", &nq); nq /= sizeof(Line);
  static Text T[60000]; int nT = 0;
  for (char *t = strtok(list, "\n"); t && nT < 60000; t = strtok(0, "\n")) { Text *q = T + nT; if (sscanf(t, "%f %f %d %d %d %d %ld", &q->t0, &q->t1, &q->x, &q->y, &q->w, &q->h, &q->off) == 7) nT++; }
  C = malloc(16L * W * H); G = malloc(16L * W * H); Z = malloc(4L * W * H); Q *q = malloc(sizeof(Q) * N); float (*nd)[3] = malloc(12L * N); uint8_t *o = malloc(3L * W * H); float *L = malloc(12L * W * H);
  for (int i = 0; i < 7; i++) { bw[i] = W >> (i + 1); bh[i] = H >> (i + 1); bl[i] = malloc(12L * bw[i] * bh[i]); }
  for (int i = 0; i < N; i++) { float a = hsh(i * 3) * 6.2832f, z = hsh(i * 3 + 1) * 2 - 1, r = sqrtf(1 - z * z), m = powf(hsh(i * 3 + 2), .6f); nd[i][0] = cosf(a) * r * m; nd[i][1] = z * m; nd[i][2] = sinf(a) * r * m; }
  for (int fi = first, done = 0; done < count && fi < nf; fi += step, done++) {
    Frame *f = F + fi; Pt *A = S[(int)f->A], *B = S[(int)f->B]; Cam cm[16]; const float sc = W / 1920.f;
    for (int i = 0; i < 16; i++) for (int j = 0; j < 13; j++) ((float *)&cm[i])[j] = mix(((float *)&f->c0)[j], ((float *)&f->c1)[j], (i + .5f) / 16);
    memset(C, 0, 16L * W * H); memset(G, 0, 16L * W * H);
    for (int ps = 0; ps < PASS; ps++) {
      for (long i = 0; i < (long)W * H; i++) Z[i] = 1e9f;
      const float o0 = B[0].x, o1 = B[0].y, o2 = B[0].z;
      #pragma GCC ivdep
      for (int i = 0; i < N; i++) {
        float h = hsh(i * 7 + ps * 7919 + fi * 104729), k = mix(f->k0, f->k1, h); k = sat(k * (1 + f->stag) - B[i].d * f->stag); k = k * k * (3 - 2 * k);
        float fly = 4 * k * (1 - k), x = mix(A[i].x, B[i].x, k), y = mix(A[i].y, B[i].y, k), z = mix(A[i].z, B[i].z, k);
        float a = f->swirl * fly, ca = 1 - a * a * .5f + a * a * a * a / 24, sa = a - a * a * a / 6; if (f->swirl != 0) { ca = cosf(a); sa = sinf(a); }
        float X = x * ca + z * sa, m = f->amp * fly + f->wob; z = z * ca - x * sa; x = X + nd[i][0] * m; y += nd[i][1] * m; z += nd[i][2] * m;
        float pulse = 0; if (f->shock > 0) { float q2 = (sqrtf(x * x + y * y + z * z) - f->ring) * 2.2f; pulse = f->shock / (1 + q2 * q2 * q2 * q2); float g1 = 1 + .05f * pulse; x *= g1; y *= g1; z *= g1; }   // light running outwards on the beat
        Cam *c = cm + (int)(h * 15.99f); float dx = x - c->e[0], dy = y - c->e[1], dz = z - c->e[2], d = dx * c->f[0] + dy * c->f[1] + dz * c->f[2], iz = d > .03f ? c->z * W / d : 0;
        float see = 1; if (f->reveal > 0) { float rx = x - o0, ry = y - o1, rz = z - o2; see = sat((f->reveal - sqrtf(rx * rx + ry * ry + rz * rz)) / (f->reveal * .12f)); }
        q[i].X = d > .03f ? W * .5f + iz * (dx * c->r[0] + dy * c->r[1] + dz * c->r[2]) : -1e6f; q[i].Y = H * .5f - iz * (dx * c->u[0] + dy * c->u[1] + dz * c->u[2]); q[i].z = d; q[i].pr = f->size * iz;
        q[i].r = mix(A[i].r, B[i].r, k) * see; q[i].g = mix(A[i].g, B[i].g, k) * see; q[i].b = mix(A[i].b, B[i].b, k) * see; q[i].s = mix(A[i].s, B[i].s, k) * (1 - .9f * fly * sat(f->amp * 2));
        float hot = fly * fmaxf(0, f->amp - 2) * .5f * hsh(i * 23); q[i].r += hot; q[i].g += hot * .28f; q[i].b += hot * .08f; pulse = 1 + 1.5f * pulse; q[i].r *= pulse; q[i].g *= pulse; q[i].b *= pulse;
      }
      for (int i = 0; i < N; i++) if (q[i].s > .6f) {
        int r = fminf(3, q[i].pr * .7f), x = (int)floorf(q[i].X), y = (int)floorf(q[i].Y); if (x < -r || y < -r || x >= W + r || y >= H + r) continue;
        for (int b = y - r; b <= y + r; b++) for (int a = x - r; a <= x + r; a++) if (a >= 0 && b >= 0 && a < W && b < H && q[i].z < Z[(long)b * W + a]) Z[(long)b * W + a] = q[i].z;
      }
      for (int i = 0; i < N; i++) {
        Q *p = q + i; if (!(p->X > -60 && p->X < W + 60 && p->Y > -60 && p->Y < H + 60)) continue;
        int x = p->X, y = p->Y; if (p->X >= 0 && p->Y >= 0 && x < W && y < H && p->z > Z[(long)y * W + x] * 1.004f + .006f) continue;
        float co = fminf(46 * sc, f->lens * W * fabsf(p->z - f->focus) / (p->z * f->focus)), X = p->X, Y = p->Y;
        if (co > .4f) { float a = hsh(i * 11 + ps * 31 + fi * 13) * 6.2832f, r = co * sqrtf(hsh(i * 13 + ps * 17 + fi * 29)); X += cosf(a) * r; Y += sinf(a) * r; }
        float rad = fminf(6, p->pr), w = fmaxf(.02f, 3.1416f * p->pr * p->pr); w = fminf(w, 60);
        if (p->s > .02f) put(C, X, Y, p->r, p->g, p->b, w * p->s, rad);
        if (p->s < .98f) put(G, X, Y, p->r, p->g, p->b, w * (1 - p->s) * .22f, rad);
      }
    }
    if (f->dust > 0) for (int i = 0; i < DUST; i++) {   // floating motes around the camera, out of focus ones become discs
      Cam *a = &f->c0, *b = &f->c1; const float B2 = 5; float p[3]; for (int j = 0; j < 3; j++) { float s = hsh(i * 5 + j + 999) * B2 + f->t * (.12f + .1f * j) * (hsh(i + j * 77) - .5f) * 2 - a->e[j]; p[j] = s - B2 * floorf(s / B2) - B2 / 2; }
      float d = p[0] * a->f[0] + p[1] * a->f[1] + p[2] * a->f[2]; if (d < .12f) continue; float iz = a->z * W / d;
      float X = W * .5f + iz * (p[0] * a->r[0] + p[1] * a->r[1] + p[2] * a->r[2]), Y = H * .5f - iz * (p[0] * a->u[0] + p[1] * a->u[1] + p[2] * a->u[2]); if (X < -60 || Y < -60 || X > W + 60 || Y > H + 60) continue;
      for (int j = 0; j < 3; j++) p[j] -= b->e[j] - a->e[j]; float d2 = p[0] * b->f[0] + p[1] * b->f[1] + p[2] * b->f[2]; if (d2 < .1f) continue; float iy = b->z * W / d2;
      float X2 = W * .5f + iy * (p[0] * b->r[0] + p[1] * b->r[1] + p[2] * b->r[2]), Y2 = H * .5f - iy * (p[0] * b->u[0] + p[1] * b->u[1] + p[2] * b->u[2]);
      float len = fminf(300 * sc, hypotf(X2 - X, Y2 - Y)), co = fmaxf(1.1f * sc, fminf(38 * sc, f->lens * W * fabsf(d - f->focus) / (d * f->focus))); int st = 1 + len / fmaxf(2, co * .7f);
      float h = hsh(i * 17), w = f->dust * PASS * (30 + 14 * co) * sc * powf(hsh(i * 19), 3) / st * sat((d - .1f) * 3), r = h < .6f ? 1 : h < .8f ? 1 : .15f, g = h < .6f ? .35f : h < .8f ? .4f : .3f, bb = h < .6f ? .1f : h < .8f ? .6f : 1;
      for (int s = 0; s < st; s++) { float u = (s + .5f) / st; put(G, mix(X, X2, u), mix(Y, Y2, u), r, g, bb, w, co); }
    }
    for (long j = 0; j < nq; j++) if ((int)ln[j].fi == fi) {   // tracking boxes, drawn as light so they glow with the picture
      Line *l = ln + j; float dx = l->x1 - l->x0, dy = l->y1 - l->y0; int st = 1 + (int)(hypotf(dx, dy) / sc); if (st > 4000) continue;
      for (int s = 0; s < st; s++) { float u = (s + .5f) / st; put(G, l->x0 + dx * u, l->y0 + dy * u, l->r, l->g, l->b, PASS * 2.2f * sc * sc / f->expo, .95f * sc); }
    }
    for (long i = 0; i < (long)W * H; i++) { float w = fmaxf(PASS * .8f, C[4 * i + 3]); for (int c = 0; c < 3; c++) L[3 * i + c] = f->expo * (C[4 * i + c] / w + G[4 * i + c] / PASS); }
    float *src = L; int sw = W, sh = H;
    for (int l = 0; l < 7; l++) { float *d = bl[l]; for (int y = 0; y < bh[l]; y++) for (int x = 0; x < bw[l]; x++) for (int c = 0; c < 3; c++) { int x1 = 2 * x + 1 < sw, y1 = 2 * y + 1 < sh; float *p = src + 3 * (2L * y * sw + 2 * x) + c; float z = .25f * (p[0] + p[3 * x1] + p[3L * sw * y1] + p[3L * sw * y1 + 3 * x1]); d[3 * (y * bw[l] + x) + c] = l ? z : fminf(z, 30); } blur(d, bw[l], bh[l]); src = d; sw = bw[l]; sh = bh[l]; }
    if (f->flare > 0) for (int y = 0; y < bh[2]; y++) { float *r = bl[2] + 3L * y * bw[2]; for (int c = 0; c < 3; c++) for (int dir = 0; dir < 2; dir++) { float s = 0; for (int j = 0; j < bw[2]; j++) { int x = dir ? bw[2] - 1 - j : j; float in = r[3 * x + c]; s = s * .985f + (in > .25f ? in * .015f : 0); r[3 * x + c] = in + s * f->flare * (c == 2 ? 1.3f : 1) * .5f; } } }
    const float bk[7] = {.10f, .10f, .10f, .09f, .08f, .07f, .05f};
    for (int l = 6; l >= 0; l--) for (int y = 0; y < bh[l]; y++) for (int x = 0; x < bw[l]; x++) for (int c = 0; c < 3; c++) { float *p = bl[l] + 3 * (y * bw[l] + x) + c; *p = *p * bk[l] + (l < 6 ? tap(bl[l + 1], bw[l + 1], bh[l + 1], x * .5f - .25f, y * .5f - .25f, c) : 0); }
    for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) {
      float ux = (x + .5f) / W - .5f, uy = (y + .5f) / H - .5f, vg = 1 - 1.1f * (ux * ux + uy * uy); long i = (long)y * W + x;
      for (int c = 0; c < 3; c++) {
        float ca = 1 + (c - 1) * (.0022f + f->split), s = tap(L, W, H, (.5f + ux * ca) * W - .5f, (.5f + uy * ca) * H - .5f, c); if (c == 1) s = L[3 * i + 1];
        s += tap(bl[0], bw[0], bh[0], x * .5f - .25f, y * .5f - .25f, c);
        if (c == 0) vg *= 1 - .62f * sat((uy - .2f) * 5);   // darker floor for the captions
        float base[3] = {.0035f, .003f, .0065f}; s = tone[(int)fminf(8191, sqrtf(fmaxf(0, (s + base[c]) * vg)) * 1500)]; s += (hsh(i * 3 + fi * 7717) - .5f) * .022f; o[3 * i + c] = 255 * sat(s) + .5f;
      }
    }
    for (int j = 0; j < nT; j++) { Text *t = T + j; float a = sat((f->t - t->t0) / .1f) * sat((t->t1 - f->t) / .1f); if (t->w < 0) a = f->t >= t->t0 && f->t < t->t1; if (a <= 0) continue; int w = abs(t->w);
      for (int y = 0; y < t->h; y++) for (int x = 0; x < w; x++) { uint8_t *s = px + t->off + 4L * (y * w + x); if (!s[3] || t->x + x < 0 || t->x + x >= W || t->y + y < 0 || t->y + y >= H) continue; float k = a * s[3] / 255; uint8_t *d = o + 3 * ((long)(t->y + y) * W + t->x + x); for (int c = 0; c < 3; c++) d[c] = mix(d[c], s[c], k) + .5f; } }
    fwrite(o, 3, (size_t)W * H, stdout);
  }
  return 0;
}
