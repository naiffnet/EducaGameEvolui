// Base dos exemplos em pixel art: motor de desenho com luz e volume, formas e cenários
const zlib = require('zlib');
const LW = 240, LH = 320;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]].map(r => r.map(v => (v + 0.5) / 16 - 0.5));

const RAMPS = {
  skin: ['#3d1a24', '#7b3f34', '#b8714c', '#dc9c6c', '#f6cda0'], hair: ['#0e0a1c', '#1f1535', '#372655', '#5c4488', '#9a80c8'],
  blue: ['#0b0f2c', '#17205a', '#293a92', '#4560c8', '#86a4f2'], cream: ['#3b2c33', '#7d6558', '#b9a184', '#e2d2b2', '#fff7e0'],
  brown: ['#1f0e12', '#44211b', '#74402a', '#a5673d', '#d9a066'], pants: ['#0f0c1c', '#211b36', '#393056', '#56497c', '#8375a8'],
  gold: ['#3c1d12', '#875018', '#cc8c28', '#f2c148', '#fff2b0'], cyan: ['#0a3350', '#12688c', '#25aac4', '#6fe6f0', '#eaffff'],
  steel: ['#171a2a', '#363e58', '#667390', '#9fadc4', '#e8f0fa'],
};

class Px {
  constructor(o) {
    Object.assign(this, o); this.s = o.w / LW; this.h = Math.round(LH * this.s); const n = this.w * this.h;
    this.bg = Array(n); this.ramp = Array(n).fill(null); this.tone = new Float32Array(n); this.nx = new Float32Array(n); this.ny = new Float32Array(n); this.grp = new Int32Array(n); this.raw = Array(n).fill(null); this.g = 0;
  }
  each(cb) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) cb((x + 0.5) / this.s, (y + 0.5) / this.s, y * this.w + x, x, y); }
  /** Pinta uma forma com volume: a distância até a borda vira relevo e o relevo recebe luz */
  fill(inside, ramp, o = {}) {
    const { w, h, s } = this, n = w * h, m = new Uint8Array(n), g = ++this.g; this.each((x, y, i) => { if (inside(x, y)) m[i] = 1; });
    const R = Math.max(1.5, (o.r ?? 9) * s), d = new Float32Array(n).fill(1e4), at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[y * w + x]);
    for (let i = 0; i < n; i++) if (!m[i]) d[i] = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (m[i]) d[i] = Math.min(at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.41, at(x + 1, y - 1) + 1.41); }
    for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const i = y * w + x; if (m[i]) d[i] = Math.min(d[i], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.41, at(x - 1, y + 1) + 1.41); }
    const H = (x, y) => { const v = Math.min(R, at(x, y)); return Math.sqrt(R * R - (R - v) * (R - v)); };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!m[i]) { if (this.ramp[i] && !o.noLine && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => x + a >= 0 && x + a < w && y + b >= 0 && y + b < h && m[(y + b) * w + x + a])) { this.tone[i] = Math.min(this.tone[i], this.line); } continue; }
      let gx = 0, gy = 0; for (let a = -1; a <= 1; a++) { gx += H(x + 1, y + a) - H(x - 1, y + a); gy += H(x + a, y + 1) - H(x + a, y - 1); }
      gx /= 6; gy /= 6; const k = 1 / Math.hypot(gx, gy, 1), nx = -gx * k, ny = -gy * k;
      const lit = nx * -0.62 + ny * -0.6 + k * 0.5;
      this.ramp[i] = ramp; this.raw[i] = null; this.nx[i] = nx; this.ny[i] = ny; this.grp[i] = g; this.tone[i] = (o.t ?? 0.5) + (lit - 0.5) * (o.c ?? 0.55);
    }
    return g;
  }
  /** Clareia ou escurece dentro das formas dadas (dobras, sombras projetadas) */
  tint(inside, v, ...groups) { this.each((x, y, i) => { if (this.ramp[i] && (!groups.length || groups.includes(this.grp[i])) && inside(x, y)) this.tone[i] += v; }); }
  px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.raw[y * this.w + x] = c; }
  stamp(rows, x, y, map, flip) { rows.forEach((r, j) => [...r].forEach((ch, i) => { if (map[ch]) this.px(x + (flip ? r.length - 1 - i : i), y + j, map[ch]); })); }
  png(up, light) {
    const { w, h } = this, out = Array(w * h), cache = {};
    const ramp = (name, t, x, y) => { const n = this.tones, q = Math.max(0, Math.min(n - 1, Math.round(t * (n - 1) + BAYER[y % 4][x % 4] * this.dither))); return cache[name + q] ??= (() => { const p = q / (n - 1) * 4, a = Math.min(3, Math.floor(p)); return mix(hex(RAMPS[name][a]), hex(RAMPS[name][a + 1]), p - a); })(); };
    this.each((lx, ly, i, x, y) => {
      if (this.raw[i]) { out[i] = hex(this.raw[i]); return; }
      if (this.ramp[i]) {
        let c = ramp(this.ramp[i], this.tone[i], x, y);
        if (light && this.rim) { const dx = light.x - lx, dy = light.y - ly, D = Math.hypot(dx, dy), f = Math.max(0, (this.nx[i] * dx + this.ny[i] * dy) / D) * Math.max(0, 1 - D / light.r) + BAYER[y % 4][x % 4] * 0.12 * (this.dither ? 1 : 0) - (this.dither ? 0 : 0.08); const q = f > 0.42 ? 0.7 : f > 0.24 ? 0.38 : 0; if (q && this.ramp[i] !== (this.gemRamp ?? 'cyan')) c = mix(c, hex(this.glowColor ?? '#5fe6f4'), q); }
        out[i] = c; return;
      }
      const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const X = x + a, Y = y + b; return X >= 0 && Y >= 0 && X < w && Y < h && this.ramp[Y * w + X]; });
      out[i] = nb ? hex('#0b0816') : this.bg[i];
    });
    const W = w * up, raw = Buffer.alloc((W * 3 + 1) * h * up); let p = 0;
    for (let y = 0; y < h * up; y++) { raw[p++] = 0; for (let x = 0; x < W; x++) { const c = out[((y / up) | 0) * w + ((x / up) | 0)]; raw[p++] = c[0]; raw[p++] = c[1]; raw[p++] = c[2]; } }
    const crcT = Array.from({ length: 256 }, (_, k) => { for (let j = 0; j < 8; j++) k = k & 1 ? 0xedb88320 ^ (k >>> 1) : k >>> 1; return k >>> 0; });
    const chunk = (t, b) => { const z = Buffer.concat([Buffer.from(t), b]); let c = ~0; for (const v of z) c = crcT[(c ^ v) & 255] ^ (c >>> 8); const l = Buffer.alloc(4), e = Buffer.alloc(4); l.writeUInt32BE(b.length); e.writeUInt32BE(~c >>> 0); return Buffer.concat([l, z, e]); };
    const hd = Buffer.alloc(13); hd.writeUInt32BE(W); hd.writeUInt32BE(h * up, 4); hd[8] = 8; hd[9] = 2;
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
  }
}

// ── Formas (funções "está dentro?") ───────────────────────
const poly = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); return (x, y) => { if (x < x0 || x > x1 || y < y0 || y > y1) return false; let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [e, f] = pts[j]; if ((b > y) !== (f > y) && x < (e - a) * (y - b) / (f - b) + a) c = !c; } return c; }; };
/** Contorno suave passando pelos pontos; ponto com terceiro valor 1 é quina */
const soft = pts => { const n = pts.length, out = []; for (let i = 0; i < n; i++) { const p = [-1, 0, 1, 2].map(k => pts[(i + k + n) % n]); const a = p[1][2] ? p[1] : p[0], d = p[2][2] ? p[2] : p[3]; for (let k = 0; k < 10; k++) { const t = k / 10; out.push([0, 1].map(q => 0.5 * (2 * p[1][q] + (p[2][q] - a[q]) * t + (2 * a[q] - 5 * p[1][q] + 4 * p[2][q] - d[q]) * t * t + (3 * p[1][q] - a[q] - 3 * p[2][q] + d[q]) * t * t * t))); } } return poly(out); };
const limb = (...ps) => (x, y) => ps.some((p, i) => { const q = ps[i + 1]; if (!q) return Math.hypot(x - p[0], y - p[1]) <= p[2]; const vx = q[0] - p[0], vy = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * vx + (y - p[1]) * vy) / (vx * vx + vy * vy))); return Math.hypot(x - p[0] - vx * t, y - p[1] - vy * t) <= p[2] + (q[2] - p[2]) * t; });
const lock = ([x, y], [tx, ty], w, bend) => { const L = Math.hypot(tx - x, ty - y), nx = -(ty - y) / L, ny = (tx - x) / L; const a = [], b = []; for (let k = 0; k <= 10; k++) { const t = k / 10, q = 4 * t * (1 - t) * bend, W = w * (1 - t) * (1 + 0.5 * t); a.push([x + (tx - x) * t + nx * (q + W), y + (ty - y) * t + ny * (q + W)]); b.unshift([x + (tx - x) * t + nx * (q - W), y + (ty - y) * t + ny * (q - W)]); } return poly([...a, ...b]); };
const circle = (cx, cy, r) => (x, y) => Math.hypot(x - cx, y - cy) <= r;

// ── Cenários ──────────────────────────────────────────────
function scene(P, L, A, gem) {
  const cols = A.sky.map(hex), n = [5, 7, 12, 20][L - 1], pine = (x, b, h) => (X, Y) => { const t = (Y - (b - h)) / h; return t > 0 && Y < b && Math.abs(X - x) < (((t * 5) % 1) * 0.6 + t) * h * 0.2; };
  const layers = A.layers.map(([k, ...a]) => ({ c: hex(k), f: a[0] }));
  P.each((x, y, i, X, Y) => {
    const q = Math.max(0, Math.min(1, Math.round(y / LH * n + BAYER[Y % 4][X % 4] * 0.9) / n)) * (cols.length - 1), a = Math.min(cols.length - 2, Math.floor(q)); let c = mix(cols[a], cols[a + 1], q - a);
    for (const l of layers) if (l.f(x, y, pine)) c = l.c;
    const D = Math.hypot(x - gem[0], y - gem[1]) / A.glow + BAYER[Y % 4][X % 4] * 0.16; if (D < 1) c = mix(c, hex(A.glowColor ?? '#5fe6f4'), D < 0.35 ? 0.6 : D < 0.62 ? 0.34 : 0.15);
    P.bg[i] = c;
  });
}
const wall = (x0, x1, y) => (x, y1) => x > x0 && x < x1 && y1 > y - ((Math.floor((x - x0) / 4) % 2) ? 0 : 4);
const roof = (x, w, y, h) => (a, b) => b < y && b > y - h && Math.abs(a - x) < w * (1 - (y - b) / h);
const any = (...f) => (x, y) => f.some(k => k(x, y));
const castle = any(wall(-2, 20, 190), wall(20, 60, 222), wall(60, 78, 170), roof(9, 14, 188, 40), roof(69, 12, 168, 38), wall(78, 150, 232), wall(196, 216, 196), roof(206, 13, 194, 38), wall(214, 244, 226));
const ground = b => (x, y) => y > b + Math.sin(x / 19) * 2.5 + Math.sin(x / 7) * 1.2;
const windows = pts => (x, y) => pts.some(([a, b]) => Math.abs(x - a) < 2 && Math.abs(y - b) < 3.4);
const shadow = (x, y) => Math.hypot((x - 104) / 66, (y - 307) / 6) < 1;

module.exports = { hex, mix, BAYER, RAMPS, Px, poly, soft, limb, lock, circle, scene, wall, roof, any, castle, ground, windows, shadow };
