import { Vector3 } from 'three';
import { etat } from './etat';

const RAD = Math.PI / 180;
export const FOV = 28;
const TAN = Math.tan((FOV * RAD) / 2);

// Une pose par arrêt : le point visé, la taille de ce qui doit tenir à l'écran,
// l'angle de vue (lacet, tangage) et l'heure de la journée (d).
export const POSES = [
  { c: [15, 5, 1], w: 25, h: 13.5, lacet: 56, tangage: 6, d: 0, etroit: { c: [6, 5, 1], w: 20, h: 12.5, lacet: 38 } }, // accueil
  { c: [0, 5.6, 1], w: 15, h: 12.4, lacet: 9, tangage: 3, d: 0.08 }, // Sekou, l'école
  { c: [19, 3.9, 1], w: 11.6, h: 9, lacet: -9, tangage: 3, d: 0.3 }, // Nolo, la pharmacie
  { c: [38, 4.1, 1.2], w: 15.4, h: 9.6, lacet: 9, tangage: 3, d: 0.55 }, // mariage, la salle des fêtes
  { c: [57.5, 4.1, 1], w: 13.5, h: 9.4, lacet: -9, tangage: 3, d: 0.68 }, // Africana, le restaurant
  { c: [76, 4.9, 1], w: 12.6, h: 11, lacet: 9, tangage: 3, d: 0.8 }, // Ultron, l'atelier
  { c: [93, 3.1, -2], w: 15, h: 7.4, lacet: -8, tangage: 5, d: 0.88 }, // services, la place
  { c: [110, 5.6, 1], w: 16, h: 13, lacet: 14, tangage: 3, d: 0.95 }, // à propos, la boutique
  { c: [110.3, 4.3, 1], w: 11.4, h: 9.2, lacet: -5, tangage: 2, d: 1 }, // contact, la porte
];

const ZONE = { cx: 0.5, cy: 0.5, fw: 1, fh: 1 };
const a = { c: new Vector3() };
const b = { c: new Vector3() };
const dir = new Vector3();

function calc(i, aspect, o) {
  // Sur un écran en hauteur, une pose peut avoir un cadrage plus serré.
  const P = aspect < 0.8 && POSES[i].etroit ? { ...POSES[i], ...POSES[i].etroit } : POSES[i];
  const z = etat.zones[i] || ZONE;
  o.dist = Math.max(P.h / z.fh, P.w / (z.fw * aspect)) / (2 * TAN);
  o.c.set(P.c[0], P.c[1], P.c[2]);
  o.lacet = P.lacet * RAD;
  o.tangage = P.tangage * RAD;
  o.cx = z.cx;
  o.cy = z.cy;
  o.d = P.d;
}

const mix = (x, y, t) => x + (y - x) * t;

// Calcule la pose de la caméra pour une position p le long de la rue.
export function pose(p, aspect, res) {
  const n = POSES.length;
  const i = Math.max(0, Math.min(n - 2, Math.floor(p)));
  const u = Math.max(0, Math.min(1, p - i));
  const t = u * u * u * (u * (6 * u - 15) + 10);
  calc(i, aspect, a);
  calc(i + 1, aspect, b);
  const lacet = mix(a.lacet, b.lacet, t);
  const tangage = mix(a.tangage, b.tangage, t);
  const dist = mix(a.dist, b.dist, t) * (1 + Math.sin(Math.PI * t) * 0.1);
  res.cible.lerpVectors(a.c, b.c, t);
  dir.set(Math.sin(lacet) * Math.cos(tangage), -Math.sin(tangage), -Math.cos(lacet) * Math.cos(tangage));
  res.position.copy(res.cible).addScaledVector(dir, -dist);
  res.cx = mix(a.cx, b.cx, t);
  res.cy = mix(a.cy, b.cy, t);
  res.d = mix(a.d, b.d, t);
  return res;
}
