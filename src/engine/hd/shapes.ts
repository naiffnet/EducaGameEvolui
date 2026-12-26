/** Formas usadas pelo desenho em alta definição. As medidas são lógicas (independem da definição). */

export type Pt = [number, number] | [number, number, number];
export type Box = [number, number, number, number];
type Inside = (x: number) => boolean;

export interface Shape {
  /** Retângulo que contém a forma: x0, y0, x1, y1 */
  box: Box;
  /** Prepara uma linha e responde quais pontos dela estão dentro da forma */
  row: (y: number) => Inside | null;
}

export function poly(pts: Pt[]): Shape {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  return {
    box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
    row: y => {
      const cuts: number[] = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[j];
        if ((ay > y) !== (by > y)) cuts.push((bx - ax) * (y - ay) / (by - ay) + ax);
      }
      if (!cuts.length) return null;
      return x => {
        let inside = false;
        for (const c of cuts) if (x < c) inside = !inside;
        return inside;
      };
    },
  };
}

/** Contorno suave que passa pelos pontos. O terceiro valor 1 marca uma quina */
export function soft(pts: Pt[]): Shape {
  const n = pts.length, out: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const a = p1[2] ? p1 : p0, d = p2[2] ? p2 : p3;
    const at = (q: 0 | 1, t: number) => 0.5 * (2 * p1[q] + (p2[q] - a[q]) * t + (2 * a[q] - 5 * p1[q] + 4 * p2[q] - d[q]) * t * t
      + (3 * p1[q] - a[q] - 3 * p2[q] + d[q]) * t * t * t);
    for (let k = 0; k < 10; k++) out.push([at(0, k / 10), at(1, k / 10)]);
  }
  return poly(out);
}

/** Membro: círculos [x, y, raio] ligados entre si */
export function limb(...ps: [number, number, number][]): Shape {
  return {
    box: [Math.min(...ps.map(p => p[0] - p[2])), Math.min(...ps.map(p => p[1] - p[2])), Math.max(...ps.map(p => p[0] + p[2])), Math.max(...ps.map(p => p[1] + p[2]))],
    row: y => x => ps.some((p, i) => {
      const q = ps[i + 1] ?? p, vx = q[0] - p[0], vy = q[1] - p[1], len = vx * vx + vy * vy;
      const t = len ? Math.max(0, Math.min(1, ((x - p[0]) * vx + (y - p[1]) * vy) / len)) : 0;
      return Math.hypot(x - p[0] - vx * t, y - p[1] - vy * t) <= p[2] + (q[2] - p[2]) * t;
    }),
  };
}

export function ellipse(cx: number, cy: number, rx: number, ry = rx): Shape {
  return { box: [cx - rx, cy - ry, cx + rx, cy + ry], row: y => x => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 };
}

/** Mecha ou dobra: raiz larga, curva e ponta fina */
export function lock([x, y]: Pt, [tx, ty]: Pt, w: number, bend: number): Shape {
  const L = Math.hypot(tx - x, ty - y) || 1, nx = -(ty - y) / L, ny = (tx - x) / L, a: Pt[] = [], b: Pt[] = [];
  for (let k = 0; k <= 10; k++) {
    const t = k / 10, q = 4 * t * (1 - t) * bend, W = w * (1 - t) * (1 + 0.5 * t);
    a.push([x + (tx - x) * t + nx * (q + W), y + (ty - y) * t + ny * (q + W)]);
    b.unshift([x + (tx - x) * t + nx * (q - W), y + (ty - y) * t + ny * (q - W)]);
  }
  return poly([...a, ...b]);
}

/** Estrela de quatro pontas */
export function spark(x: number, y: number, r: number): Shape {
  const k = r * 0.28;
  return poly([[x, y - r], [x + k, y - k], [x + r, y], [x + k, y + k], [x, y + r], [x - k, y + k], [x - r, y], [x - k, y - k]]);
}

const EVERYWHERE: Box = [-1e4, -1e4, 1e4, 1e4];
/** Região sem limite, para luz e sombra dentro de uma forma já pintada */
export const area = (f: (x: number, y: number) => boolean): Shape => ({ box: EVERYWHERE, row: y => x => f(x, y) });

/** Só a parte da forma que obedece à condição */
export const clip = (s: Shape, f: (x: number, y: number) => boolean): Shape => ({
  box: s.box,
  row: y => { const inside = s.row(y); return inside && (x => inside(x) && f(x, y)); },
});

/** Barra: a faixa de baixo de uma forma */
export const hem = (s: Shape, k: number): Shape => ({
  box: s.box,
  row: y => { const here = s.row(y), below = s.row(y + k); return here && (x => here(x) && !below?.(x)); },
});
