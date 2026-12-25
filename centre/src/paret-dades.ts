// La paret del sector Nord: quatre plafons, dotze vies. La mateixa geometria alimenta
// el dibuix SVG (que ja ve dins de l'HTML) i l'escena 3D (que es carrega després).

import type { NivellId } from "./dades";

export type V3 = [number, number, number];

export const COLORS: Record<NivellId, string> = {
  verd: "#1f8f52",
  blau: "#2462c9",
  groc: "#f2b632",
  vermell: "#d2382b",
  negre: "#16201b",
};

// Peu i capçalera de la paret, d'esquerra a dreta. z positiu = cap a qui mira.
export const PEU: V3[] = [
  [-5, 0, 0.3],
  [-2.5, 0, 0],
  [0, 0, 0.5],
  [2.5, 0, 0],
  [5, 0, 0.4],
];
export const DALT: V3[] = [
  [-5, 10.4, -0.9],
  [-2.5, 11, -0.6],
  [0, 11.5, 1.6],
  [2.5, 11.5, 3.0],
  [5, 10.8, 1.9],
];

export const CENTRE: V3 = [0, 5.4, 0.8];
export const PERSONA: V3 = [3.9, 0, 3.1];

export interface Presa {
  p: V3;
  n: V3;
  mida: number;
}
export interface Via {
  nivell: NivellId;
  preses: Presa[];
}

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const norm = (a: V3): V3 => mul(a, 1 / Math.hypot(a[0], a[1], a[2]));
const mix = (a: V3, b: V3, t: number): V3 => add(mul(a, 1 - t), mul(b, t));

function punt(plafo: number, u: number, v: number): { p: V3; n: V3 } {
  const a = PEU[plafo], b = PEU[plafo + 1], c = DALT[plafo + 1], d = DALT[plafo];
  const p = mix(mix(a, b, u), mix(d, c, u), v);
  const du = sub(mix(b, c, v), mix(a, d, v));
  const dv = sub(mix(d, c, u), mix(a, b, u));
  return { p, n: norm(cross(du, dv)) };
}

function atzar(llavor: number) {
  let a = llavor;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const REPARTIMENT: NivellId[][] = [
  ["verd", "verd", "blau"],
  ["verd", "blau", "groc"],
  ["blau", "groc", "vermell"],
  ["groc", "vermell", "negre"],
];

export const VIES: Via[] = (() => {
  const r = atzar(1987);
  const vies: Via[] = [];
  REPARTIMENT.forEach((nivells, plafo) => {
    nivells.forEach((nivell, k) => {
      const u0 = 0.2 + k * 0.3;
      const fase = r() * 6;
      const preses: Presa[] = [];
      const n = 15;
      for (let i = 0; i < n; i++) {
        const v = 0.045 + (i * 0.9) / (n - 1);
        const u = Math.min(0.93, Math.max(0.07, u0 + 0.085 * Math.sin(i * 1.25 + fase) + (r() - 0.5) * 0.07));
        const { p, n: nn } = punt(plafo, u, v + (r() - 0.5) * 0.02);
        preses.push({ p: add(p, mul(nn, 0.05)), n: nn, mida: 0.75 + r() * 0.5 });
      }
      vies.push({ nivell, preses });
    });
  });
  return vies;
})();

export const VIES_PER_NIVELL: Record<NivellId, number> = VIES.reduce(
  (acc, v) => ({ ...acc, [v.nivell]: acc[v.nivell] + 1 }),
  { verd: 0, blau: 0, groc: 0, vermell: 0, negre: 0 },
);

// ---- Dibuix SVG: la mateixa paret, vista des del punt de repòs de la càmera 3D ----

export const VISTA = { azimut: 0.42, elevacio: 0.05, distancia: 30, fov: 30 };

export function direccio(azimut: number, elevacio: number): V3 {
  return [Math.sin(azimut) * Math.cos(elevacio), Math.sin(elevacio), Math.cos(azimut) * Math.cos(elevacio)];
}

function projector() {
  const cam = add(CENTRE, mul(direccio(VISTA.azimut, VISTA.elevacio), VISTA.distancia));
  const endavant = norm(sub(CENTRE, cam));
  const dreta = norm(cross(endavant, [0, 1, 0]));
  const amunt = cross(dreta, endavant);
  const f = 1000 / Math.tan((VISTA.fov * Math.PI) / 360);
  return (p: V3) => {
    const q = sub(p, cam);
    const z = dot(q, endavant);
    return { x: (f * dot(q, dreta)) / z, y: (-f * dot(q, amunt)) / z, z, k: f / z };
  };
}

const LLUM = norm([-0.45, 0.5, 0.75]);

function gris(n: V3): string {
  const l = Math.max(0, dot(n, LLUM));
  const base: V3 = [0xd9, 0xd6, 0xc8];
  const c = base.map((x) => Math.round(x * (0.66 + 0.34 * l)));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

export function paretSvg(): string {
  const pr = projector();
  const f1 = (n: number) => n.toFixed(1);
  const pts = (ps: V3[]) => ps.map((p) => pr(p)).map((q) => `${f1(q.x)},${f1(q.y)}`).join(" ");
  const tot: { x: number; y: number }[] = [];
  const veu = (ps: V3[]) => ps.forEach((p) => tot.push(pr(p)));

  // Matalàs
  const fons = PEU.map((p): V3 => [p[0], 0, p[2] + 3.4]).reverse();
  const matalas: V3[] = [...PEU, ...fons];
  veu(matalas);
  let cos = `<polygon class="p-matalas" points="${pts(matalas)}"/>`;

  // Plafons: dos triangles cadascun, del més llunyà al més proper.
  const tris: { z: number; s: string }[] = [];
  for (let i = 0; i < 4; i++) {
    const a = PEU[i], b = PEU[i + 1], c = DALT[i + 1], d = DALT[i];
    for (const t of [[a, b, c], [a, c, d]] as V3[][]) {
      veu(t);
      let n = norm(cross(sub(t[1], t[0]), sub(t[2], t[0])));
      if (n[2] < 0) n = mul(n, -1);
      const z = (pr(t[0]).z + pr(t[1]).z + pr(t[2]).z) / 3;
      tris.push({ z, s: `<polygon points="${pts(t)}" fill="${gris(n)}" stroke="${gris(n)}" stroke-width="1"/>` });
    }
  }
  cos += tris.sort((x, y) => y.z - x.z).map((t) => t.s).join("");

  // Vies: una línia fina que apareix quan tries el nivell, i les preses.
  let linies = "";
  let preses = "";
  for (const via of VIES) {
    linies += `<polyline class="p-linia n-${via.nivell}" pathLength="1" points="${pts(via.preses.map((h) => h.p))}"/>`;
    for (const h of via.preses) {
      const q = pr(h.p);
      preses += `<circle class="p-presa n-${via.nivell}" cx="${f1(q.x)}" cy="${f1(q.y)}" r="${f1(0.15 * h.mida * q.k)}"/>`;
    }
  }

  // Una persona, per fer-se càrrec de l'alçada.
  const peus = pr(add(PERSONA, [0, 0.12, 0]));
  const espatlles = pr(add(PERSONA, [0, 1.38, 0]));
  const cap = pr(add(PERSONA, [0, 1.62, 0]));
  const persona =
    `<line class="p-persona" x1="${f1(peus.x)}" y1="${f1(peus.y)}" x2="${f1(espatlles.x)}" y2="${f1(espatlles.y)}" stroke-width="${f1(0.36 * peus.k)}"/>` +
    `<circle class="p-cap" cx="${f1(cap.x)}" cy="${f1(cap.y)}" r="${f1(0.13 * cap.k)}"/>`;

  const xs = tot.map((q) => q.x), ys = tot.map((q) => q.y);
  const m = 14;
  const x0 = Math.min(...xs) - m, y0 = Math.min(...ys) - m;
  const w = Math.max(...xs) - x0 + m, h = Math.max(...ys) - y0 + m;
  return (
    `<svg class="paret-svg" viewBox="${f1(x0)} ${f1(y0)} ${f1(w)} ${f1(h)}" role="img" aria-labelledby="paret-desc" focusable="false">` +
    `<g>${cos}</g><g>${linies}</g><g>${preses}</g>${persona}</svg>`
  );
}
