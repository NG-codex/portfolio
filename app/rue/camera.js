import { Vector3 } from 'three';
import { etat } from './etat';

const RAD = Math.PI / 180;
export const FOV = 28;
const TAN = Math.tan((FOV * RAD) / 2);

// Une pose par arrêt : le point visé (c), la taille de ce qui doit tenir à l'écran (w, h),
// l'angle de vue (lacet, tangage) et l'heure de la journée (d).
// Une pose « libre » donne directement la place de la caméra (pos) et ce qu'elle regarde (c).
// « fov » élargit le champ de vision (à l'intérieur, on est près des murs).
// « via » est un passage obligé en arrivant sur la pose : ici, se placer face à la porte avant d'entrer.
export const POSES = [
  { c: [15, 5, 1], w: 25, h: 13.5, lacet: 56, tangage: 6, d: 0, etroit: { c: [6, 5, 1], w: 20, h: 12.5, lacet: 38 } }, // accueil
  { c: [0, 5.6, 1], w: 15, h: 12.4, lacet: 9, tangage: 3, d: 0.08 }, // Sekou, l'école
  { c: [19, 3.9, 1], w: 11.6, h: 9, lacet: -9, tangage: 3, d: 0.3 }, // Nolo, la pharmacie
  { c: [38, 4.1, 1.2], w: 15.4, h: 9.6, lacet: 9, tangage: 3, d: 0.55 }, // mariage, la salle des fêtes
  { c: [57.5, 4.1, 1], w: 13.5, h: 9.4, lacet: -9, tangage: 3, d: 0.68 }, // Africana, le restaurant
  { c: [76, 4.9, 1], w: 12.6, h: 11, lacet: 9, tangage: 3, d: 0.8 }, // Ultron, l'atelier
  { c: [93, 3.1, -2], w: 15, h: 7.4, lacet: -8, tangage: 5, d: 0.88 }, // services, la place
  { c: [110, 5.6, 1], w: 16, h: 13, lacet: 14, tangage: 3, d: 0.95 }, // à propos, la boutique
  {
    pos: [113.3, 3.1, -0.85],
    c: [108.0, 3.35, -7.4],
    fov: 56,
    d: 1,
    etroit: { pos: [113.25, 3.0, -0.9], c: [108.8, 3.9, -7.5], fov: 52 },
    via: { pos: [113.1, 2.6, 9.5], c: [113.1, 2.5, -2] },
  }, // contact, à l'intérieur de la boutique
];

const ZONE = { cx: 0.5, cy: 0.5, fw: 1, fh: 1 };
const a = { c: new Vector3() };
const b = { c: new Vector3() };
const v = { c: new Vector3() };
const dir = new Vector3();

function libre(P, o) {
  const dx = P.c[0] - P.pos[0];
  const dy = P.c[1] - P.pos[1];
  const dz = P.c[2] - P.pos[2];
  o.c.set(P.c[0], P.c[1], P.c[2]);
  o.dist = Math.hypot(dx, dy, dz);
  o.lacet = Math.atan2(dx, -dz);
  o.tangage = Math.asin(-dy / o.dist);
}

function calc(i, aspect, o) {
  // Sur un écran en hauteur, une pose peut avoir un cadrage plus serré.
  const P = aspect < 0.8 && POSES[i].etroit ? { ...POSES[i], ...POSES[i].etroit } : POSES[i];
  const z = etat.zones[i] || ZONE;
  if (P.pos) libre(P, o);
  else {
    o.dist = Math.max(P.h / z.fh, P.w / (z.fw * aspect)) / (2 * TAN);
    o.c.set(P.c[0], P.c[1], P.c[2]);
    o.lacet = P.lacet * RAD;
    o.tangage = P.tangage * RAD;
  }
  o.cx = z.cx;
  o.cy = z.cy;
  o.d = P.d;
  o.fov = P.fov || FOV;
}

const mix = (x, y, t) => x + (y - x) * t;
const doux = (u) => u * u * u * (u * (6 * u - 15) + 10);

function entre(x, y, t, bosse, res) {
  const lacet = mix(x.lacet, y.lacet, t);
  const tangage = mix(x.tangage, y.tangage, t);
  const dist = mix(x.dist, y.dist, t) * (1 + Math.sin(Math.PI * t) * bosse);
  res.cible.lerpVectors(x.c, y.c, t);
  dir.set(Math.sin(lacet) * Math.cos(tangage), -Math.sin(tangage), -Math.cos(lacet) * Math.cos(tangage));
  res.position.copy(res.cible).addScaledVector(dir, -dist);
  res.cx = mix(x.cx, y.cx, t);
  res.cy = mix(x.cy, y.cy, t);
  res.d = mix(x.d, y.d, t);
  res.fov = mix(x.fov, y.fov, t);
  res.dist = dist;
}

// Calcule la pose de la caméra pour une position p le long de la rue.
export function pose(p, aspect, res) {
  const n = POSES.length;
  const i = Math.max(0, Math.min(n - 2, Math.floor(p)));
  const u = Math.max(0, Math.min(1, p - i));
  calc(i, aspect, a);
  calc(i + 1, aspect, b);
  const passage = POSES[i + 1].via;
  if (!passage) {
    entre(a, b, doux(u), 0.1, res);
    return res;
  }
  libre(passage, v);
  v.cx = mix(a.cx, b.cx, 0.5);
  v.cy = mix(a.cy, b.cy, 0.5);
  v.d = b.d;
  v.fov = FOV;
  if (u < 0.55) entre(a, v, doux(u / 0.55), 0, res);
  else entre(v, b, doux((u - 0.55) / 0.45), 0, res);
  return res;
}
