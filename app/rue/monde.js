// Toute la géométrie fixe de la rue, dessinée en code.
// Chaque bâtiment est fusionné en quelques maillages colorés par sommet : très peu d'appels de dessin.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const P = {
  encre: '#17233f',
  nuit: '#0d162b',
  papier: '#fffaf0',
  creme: '#ecdcc0',
  jaune: '#ffc83d',
  rouge: '#d93a2b',
  rougeS: '#ad2a1e',
  ciel: '#c9ecf5',
  verre: '#86c9de',
  bois: '#b9791a',
  tronc: '#7a5230',
  vert: '#2c7a4b',
  vertC: '#3f9a5f',
  vertS: '#256b41',
  rose: '#f6b3a5',
  trottoir: '#2b3d69',
  bordure: '#40558a',
  acier: '#5a6fa5',
};

const PI = Math.PI;
const C = new THREE.Color();
const M = new THREE.Matrix4();
const Q = new THREE.Quaternion();
const E = new THREE.Euler();
const V = new THREE.Vector3();
const S = new THREE.Vector3();

export class Batisseur {
  lots = {};

  // Ajoute une géométrie : p position, r rotation, e échelle, cle = maillage de destination.
  g(geo, couleur, { p = [0, 0, 0], r = [0, 0, 0], e = [1, 1, 1], cle = 'corps' } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.deleteAttribute('uv');
    g.clearGroups();
    g.applyMatrix4(M.compose(V.set(p[0], p[1], p[2]), Q.setFromEuler(E.set(r[0], r[1], r[2])), S.set(e[0], e[1], e[2])));
    C.set(couleur || '#ffffff');
    const n = g.attributes.position.count;
    const c = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      c[i * 3] = C.r;
      c[i * 3 + 1] = C.g;
      c[i * 3 + 2] = C.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    (this.lots[cle] ??= []).push(g);
    return this;
  }

  // Boîte posée : x et z au centre, y à la base.
  b(x, y, z, w, h, d, c, o = {}) {
    return this.g(new THREE.BoxGeometry(w, h, d), c, { ...o, p: [x, y + h / 2, z] });
  }

  // Cylindre vertical posé : r rayon de base, r2 rayon du haut.
  c(x, y, z, r, h, c, o = {}) {
    return this.g(new THREE.CylinderGeometry(o.r2 ?? r, r, h, o.seg ?? 14), c, { ...o, p: [x, y + h / 2, z] });
  }

  // Disque épais tourné vers la rue (axe z), centré.
  d(x, y, z, r, ep, c, o = {}) {
    return this.g(new THREE.CylinderGeometry(r, r, ep, o.seg ?? 20), c, { ...o, p: [x, y, z], r: [PI / 2, 0, 0] });
  }

  s(x, y, z, r, c, o = {}) {
    return this.g(new THREE.SphereGeometry(r, o.seg ?? 14, 10), c, { ...o, p: [x, y, z] });
  }

  // Boule à facettes (feuillages).
  i(x, y, z, r, c, o = {}) {
    return this.g(new THREE.IcosahedronGeometry(r, 0), c, { ...o, p: [x, y, z], r: [0, (x * 7 + z * 3) % 3, 0] });
  }

  fin() {
    const out = {};
    for (const k in this.lots) out[k] = mergeGeometries(this.lots[k]);
    return out;
  }
}

function prisme(points, prof) {
  const s = new THREE.Shape();
  points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  return new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: false });
}

function fenetre(B, x, y, w, h, o = {}) {
  const z = o.z ?? 0;
  const cadre = o.cadre ?? P.encre;
  B.b(x, y - 0.1, z + 0.06, w + 0.24, h + 0.2, 0.12, cadre);
  B.b(x, y, z + 0.12, w, h, 0.06, 0, { cle: o.eteinte ? 'vitreB' : 'vitreA' });
  if (o.croix) {
    B.b(x, y, z + 0.16, 0.07, h, 0.04, cadre);
    B.b(x, y + h / 2 - 0.035, z + 0.16, w, 0.07, 0.04, cadre);
  }
  if (o.appui) B.b(x, y - 0.22, z + 0.14, w + 0.4, 0.12, 0.28, o.appui);
}

// Store à rayures, festonné comme sur l'illustration d'accueil.
function store(B, x0, x1, y, prof, couleurs, n) {
  const L = (x1 - x0) / n;
  const chute = prof * 0.38;
  const long = Math.hypot(prof, chute);
  const a = Math.atan2(chute, prof);
  for (let i = 0; i < n; i++) {
    const x = x0 + L * (i + 0.5);
    const c = couleurs[i % couleurs.length];
    B.g(new THREE.BoxGeometry(L, 0.1, long), c, { p: [x, y - chute / 2, prof / 2], r: [a, 0, 0] });
    B.g(new THREE.CylinderGeometry(L / 2, L / 2, 0.1, 12, 1, false, PI / 2, PI), c, {
      p: [x, y - chute - 0.02, prof],
      r: [-PI / 2, 0, 0],
    });
  }
}

// Baie cintrée : un rectangle surmonté d'un demi-disque.
function arche(B, x, y, w, h, ep, z, c, cle = 'corps') {
  B.b(x, y, z, w, h, ep, c, { cle });
  B.g(new THREE.CylinderGeometry(w / 2, w / 2, ep, 20, 1, false, PI / 2, PI), c, { p: [x, y + h, z], r: [PI / 2, 0, 0], cle });
}

function arbre(B, x, z, k = 1) {
  B.c(x, 0.16, z, 0.15 * k, 2 * k, P.tronc, { r2: 0.1 * k, seg: 7 });
  B.i(x, 3 * k, z, 1.3 * k, P.vert);
  B.i(x + 0.6 * k, 3.75 * k, z - 0.2, 0.85 * k, P.vertC);
  B.i(x - 0.6 * k, 3.4 * k, z + 0.25, 0.78 * k, P.vertS);
}

function banc(B, x, z) {
  B.b(x, 0.5, z, 1.7, 0.09, 0.5, P.bois);
  B.b(x, 0.72, z - 0.23, 1.7, 0.38, 0.07, P.bois);
  for (const dx of [-0.7, 0.7]) B.b(x + dx, 0.16, z, 0.09, 0.36, 0.45, P.acier);
}

function pot(B, x, z, c, k = 1) {
  B.c(x, 0.16, z, 0.3 * k, 0.55 * k, c, { r2: 0.4 * k, seg: 10 });
  B.i(x, 0.16 + 1.0 * k, z, 0.52 * k, P.vert);
  B.i(x + 0.18 * k, 0.16 + 1.45 * k, z - 0.05, 0.34 * k, P.vertC);
}

function lampadaire(B, halos, x, z, sens) {
  B.c(x, 0.16, z, 0.09, 4.4, P.acier, { r2: 0.06, seg: 8 });
  B.b(x, 4.46, z + sens * 0.45, 0.1, 0.1, 1.0, P.acier);
  B.c(x, 4.14, z + sens * 0.85, 0.2, 0.3, P.acier, { r2: 0.3, seg: 10 });
  B.s(x, 4.06, z + sens * 0.85, 0.27, 0, { cle: 'lampe' });
  halos.push([x, 4.06, z + sens * 0.85, 3.4, 'v'], [x, 0.2, z + sens * 1.3, 8, 'h']);
}

/* ---------- Les bâtiments des projets ---------- */

export function africana(T) {
  const B = new Batisseur();
  const TER = '#e0734f';
  const TS = '#c25a39';
  B.b(0, 0, -4, 11, 6.4, 8, TER).b(0, 6.4, -4, 11.5, 0.35, 8.5, P.papier).b(0, 0, 0.04, 11.1, 0.55, 0.1, TS);
  for (let i = 0; i < 4; i++) {
    fenetre(B, -3.9 + i * 2.6, 4.15, 1.4, 1.6, { croix: 1, cadre: P.papier, appui: P.papier, eteinte: i === 1 });
  }
  fenetre(B, -3.3, 0.75, 3.2, 2.1);
  fenetre(B, 3.3, 0.75, 3.2, 2.1);
  B.b(0, 0, 0.07, 1.7, 2.9, 0.14, P.encre).b(0, 0.1, 0.13, 1.35, 2.7, 0.1, P.vert);
  B.b(0, 1.4, 0.19, 0.85, 1.15, 0.04, 0, { cle: 'vitreA' }).s(0.48, 1.25, 0.22, 0.09, P.jaune);
  store(B, -5.4, 5.4, 3.75, 1.7, [P.papier, P.jaune], 9);
  // Enseigne sur le toit
  B.b(0, 6.75, -0.9, 6.7, 1.5, 0.25, P.encre);
  for (const x of [-2.6, 2.6]) B.b(x, 6.75, -1.25, 0.15, 1.1, 0.5, P.encre);
  // Plantes sur le toit
  for (const x of [-4.6, 4.6]) {
    B.c(x, 6.75, -0.8, 0.28, 0.42, TS, { r2: 0.36, seg: 10 }).i(x, 7.5, -0.8, 0.5, P.vert).i(x + 0.2, 7.9, -0.8, 0.3, P.vertC);
  }
  // Terrasse : tables, chaises et parasols
  for (const x of [-3.3, 3.3]) {
    B.c(x, 0.16, 1.9, 0.07, 0.75, P.acier, { seg: 8 }).c(x, 0.9, 1.9, 0.58, 0.07, P.papier, { seg: 18 });
    B.c(x, 0.97, 1.9, 0.045, 1.75, P.papier, { seg: 6 }).c(x, 2.6, 1.9, 1.3, 0.6, P.rouge, { r2: 0.04, seg: 8 });
    for (const s of [-1, 1]) {
      B.b(x + s * 0.9, 0.16, 1.9, 0.42, 0.45, 0.42, P.jaune).b(x + s * 1.08, 0.61, 1.9, 0.07, 0.5, 0.42, P.jaune);
    }
  }
  // Cheminée (la fumée est animée dans la scène) et deux clients attablés
  B.b(3.6, 6.75, -3.2, 0.8, 1.3, 0.8, TS).b(3.6, 8.05, -3.2, 1.0, 0.15, 1.0, P.papier);
  for (const [x, c] of [[-4.2, '#1d4ed8'], [2.4, P.vert]]) {
    B.c(x, 0.61, 1.9, 0.2, 0.62, c, { r2: 0.17, seg: 8 }).s(x, 1.42, 1.9, 0.19, '#7a4a2a', { seg: 8 });
  }
  // Ardoise du menu
  B.b(1.5, 0.16, 1.05, 0.8, 1.15, 0.08, P.encre).b(1.5, 0.16, 1.0, 0.9, 0.08, 0.3, P.bois);
  for (let i = 0; i < 4; i++) B.b(1.5 - (i % 2) * 0.06, 1.0 - i * 0.17, 1.1, 0.5 - (i % 2) * 0.12, 0.05, 0.02, P.papier);
  return {
    geo: B.fin(),
    boite: [11.6, 8.3, 8.6],
    enseignes: [{ t: T.restaurant, p: [0, 7.5, -0.77], w: 6.3, h: 1.15, fond: P.encre, encre: P.jaune }],
  };
}

export function sekou(T) {
  const B = new Batisseur();
  const BL = '#1d4ed8';
  const BF = '#12296e';
  B.b(0, 0, -4, 13, 6.4, 8, P.papier).b(0, 0, 0.04, 13.1, 0.9, 0.1, BL).b(0, 6.4, -4, 13.4, 0.3, 8.4, BF);
  // Avant-corps, fronton et horloge
  B.b(0, 0, 0.3, 3.8, 8, 1.4, BL).b(0, 6.05, 0.32, 3.9, 0.16, 1.46, P.jaune);
  B.g(prisme([[-2.15, 0], [2.15, 0], [0, 1.5]], 1.6), BF, { p: [0, 8, -0.45] });
  B.d(0, 7.05, 1.02, 0.94, 0.08, BF, { seg: 28 }).d(0, 7.05, 1.05, 0.8, 0.08, P.papier, { seg: 28 });
  B.d(0, 7.05, 1.12, 0.07, 0.04, P.rouge, { seg: 10 });
  // Porte et perron
  B.b(0, 0.5, 1.03, 2.3, 3.0, 0.1, BF);
  for (const s of [-1, 1]) {
    B.b(s * 0.53, 0.5, 1.08, 0.98, 2.8, 0.08, P.jaune).b(s * 0.53, 1.9, 1.13, 0.55, 0.95, 0.03, 0, { cle: 'vitreA' });
    B.s(s * 0.14, 1.75, 1.15, 0.07, BF);
  }
  B.b(0, 0.16, 1.55, 3.7, 0.12, 1.15, P.creme).b(0, 0.28, 1.4, 3.3, 0.12, 0.85, P.creme).b(0, 0.4, 1.25, 2.9, 0.1, 0.55, P.creme);
  fenetre(B, 0, 4.75, 1.3, 0.95, { cadre: P.papier, z: 1.0 });
  for (const y of [1.5, 4.05]) {
    for (const x of [-5.3, -3.35, 3.35, 5.3]) {
      fenetre(B, x, y, 1.25, 1.55, { croix: 1, cadre: BL, appui: BL, eteinte: x === -3.35 && y > 2 });
    }
  }
  // Mât du drapeau, marelle, banc
  B.c(0, 9.5, 0.35, 0.05, 2.3, P.papier, { seg: 6 }).s(0, 11.85, 0.35, 0.1, P.jaune);
  for (let k = 0; k < 5; k++) B.b(-6.1 + k * 0.56, 0.16, 2.3, 0.5, 0.012, 0.5, k % 2 ? P.jaune : P.papier);
  // Clocheton sur le toit (la cloche est animée dans la scène)
  for (const x of [3.5, 4.7]) B.b(x, 6.7, -1, 0.12, 1.4, 0.12, BF);
  B.b(4.1, 8.1, -1, 1.6, 0.14, 0.3, BF);
  // Panneau d'affichage : l'écran montre un vrai aperçu de Sekou
  for (const x of [3.05, 5.75]) B.b(x, 0.16, 2.5, 0.12, 0.9, 0.12, P.acier);
  B.b(4.4, 1.0, 2.5, 3.3, 2.75, 0.14, P.encre);
  banc(B, -4.4, 1.0);
  return {
    geo: B.fin(),
    boite: [13.4, 11.9, 9.4],
    enseignes: [{ t: T.ecole, p: [0, 4.0, 1.02], w: 2.6, h: 0.72, fond: P.jaune, encre: BF }],
  };
}

export function nolo(T) {
  const B = new Batisseur();
  const V1 = '#1f9d6b';
  const V2 = '#157a52';
  const BL = '#ffffff';
  B.b(0, 0, -3.5, 9.6, 5.6, 7, BL).b(0, 4.3, 0.06, 9.7, 1.3, 0.14, V1).b(0, 5.6, -3.5, 9.9, 0.25, 7.3, V2);
  B.b(0, 0, 0.04, 9.7, 0.5, 0.1, V2);
  fenetre(B, -1.7, 0.7, 5.2, 2.7, { cadre: V2 });
  for (const x of [-3.0, -0.4]) B.b(x, 0.7, 0.17, 0.08, 2.7, 0.04, V2);
  // Étagères visibles derrière la vitrine
  for (let k = 0; k < 2; k++) {
    B.b(-1.7, 1.45 + k * 0.9, 0.17, 5.0, 0.05, 0.03, BL);
    for (let j = 0; j < 9; j++) {
      const c = [V1, P.rouge, P.jaune, '#0a5ea8', BL][(j + k * 2) % 5];
      B.b(-3.9 + j * 0.55, 1.5 + k * 0.9, 0.17, 0.3, 0.3 + ((j * 3 + k) % 3) * 0.1, 0.03, c);
    }
  }
  // Porte vitrée
  B.b(3.2, 0, 0.07, 1.7, 3.0, 0.14, V2).b(3.2, 0.1, 0.14, 1.35, 2.75, 0.06, 0, { cle: 'vitreA' });
  B.b(3.2, 0.1, 0.18, 0.07, 2.75, 0.04, V2).b(2.95, 1.3, 0.2, 0.06, 0.5, 0.05, BL);
  store(B, -4.5, 1.1, 3.95, 1.1, [V1, BL], 7);
  // Croix sur le toit
  B.c(0, 5.85, -1.2, 0.09, 0.45, P.acier, { seg: 8 });
  B.b(0, 6.89, -1.2, 1.95, 0.65, 0.32, V1, { cle: 'croix' }).b(0, 6.24, -1.2, 0.65, 1.95, 0.32, V1, { cle: 'croix' });
  B.b(3, 5.85, -3, 1.4, 0.7, 1.0, P.creme).b(3, 6.0, -2.49, 1.0, 0.4, 0.02, P.acier);
  // Jardinières et banc
  for (const x of [-4.3, 4.45]) {
    B.b(x, 0.16, 0.5, 0.75, 0.5, 0.5, V2).i(x - 0.12, 0.98, 0.5, 0.4, P.vertC).i(x + 0.2, 0.9, 0.5, 0.33, P.vert);
  }
  banc(B, 0.4, 1.25);
  // Borne : l'écran montre un vrai aperçu de Nolo
  B.b(-3.9, 0.16, 2.4, 1.0, 0.22, 0.5, V2).b(-3.9, 0.38, 2.4, 1.45, 2.86, 0.16, P.encre);
  return {
    geo: B.fin(),
    boite: [10, 8.3, 8],
    enseignes: [{ t: T.pharmacie, p: [0, 4.95, 0.14], w: 5.2, h: 0.9, fond: V1, encre: BL }],
  };
}

export function ultron(T) {
  const B = new Batisseur();
  const N1 = '#22335e';
  const N2 = '#172446';
  const CY = '#4fd2ee';
  B.b(0, 0, -4, 10.6, 6.2, 8, N1).b(0, 6.2, -4, 10.9, 0.3, 8.3, N2).b(0, 0, 0.04, 10.7, 0.6, 0.1, N2);
  B.b(0, 5.3, 0.06, 10.62, 0.12, 0.12, CY, { cle: 'neon' });
  // Porte de garage entrouverte
  B.b(-2.5, 0, 0.06, 4.4, 3.95, 0.12, N2).b(-2.5, 0.16, 0.1, 4.0, 3.6, 0.04, '#0a1020', { cle: 'neon' });
  // L'intérieur de l'atelier : établi, écran, petite orbe (la porte est animée dans la scène)
  B.b(-2.5, 0.16, 0.13, 4.0, 0.05, 0.02, CY, { cle: 'neon' }).b(-3.4, 0.21, 0.13, 1.6, 0.9, 0.02, '#22335e', { cle: 'neon' });
  B.b(-3.4, 1.2, 0.13, 1.1, 0.7, 0.02, CY, { cle: 'neon' }).d(-1.5, 1.7, 0.14, 0.55, 0.02, '#7fe3f7', { cle: 'neon', seg: 24 });
  B.d(-1.5, 1.7, 0.15, 0.3, 0.02, '#e6fbff', { cle: 'neon', seg: 20 }).b(-1.5, 0.21, 0.13, 0.12, 0.95, 0.02, '#22335e', { cle: 'neon' });
  // Écran des barres sonores (les barres sont animées dans la scène)
  B.b(2.9, 1.45, 0.07, 3.9, 2.6, 0.14, N2).b(2.9, 1.6, 0.13, 3.6, 2.3, 0.04, P.nuit);
  fenetre(B, 1.9, 4.3, 1.3, 0.62, { cadre: N2 });
  fenetre(B, 3.9, 4.3, 1.3, 0.62, { cadre: N2, eteinte: 1 });
  // Toit : socle de l'orbe, antenne, boîtiers
  B.c(-1.2, 6.5, -3, 1.55, 0.35, N2, { seg: 22 }).c(-1.2, 6.85, -3, 0.95, 0.22, '#2c4175', { seg: 22 });
  B.c(-1.2, 7.07, -3, 0.6, 0.06, CY, { seg: 22, cle: 'neon' });
  B.c(3.8, 6.5, -2.5, 0.07, 3.2, P.acier, { seg: 6 }).b(3.8, 8.5, -2.5, 1.2, 0.06, 0.06, P.acier).b(3.8, 9.05, -2.5, 0.75, 0.06, 0.06, P.acier);
  B.b(1.6, 6.5, -4.6, 1.5, 0.8, 1.2, '#2c4175').b(1.6, 6.7, -3.99, 1.1, 0.4, 0.02, CY, { cle: 'neon' });
  // Câbles et caisses devant l'atelier
  B.b(4.4, 0.16, 0.9, 0.8, 0.8, 0.8, P.bois).b(4.55, 0.96, 0.95, 0.55, 0.55, 0.55, P.jaune);
  return {
    geo: B.fin(),
    boite: [10.9, 9.8, 8.6],
    enseignes: [{ t: T.atelier, p: [-2.5, 4.5, 0.07], w: 3.3, h: 0.8, fond: N1, encre: CY }],
  };
}

export function mariage(T) {
  const B = new Batisseur();
  const R2 = '#ec947f';
  B.b(0, 0, -4, 12.6, 6.2, 8, P.rose).b(0, 6.2, -4, 13, 0.35, 8.4, P.papier).b(0, 0, 0.04, 12.7, 0.5, 0.1, R2);
  // Trois arches : deux baies vitrées et la porte
  for (const x of [-4.1, 4.1]) {
    arche(B, x, 0, 2.9, 2.7, 0.16, 0.08, P.papier);
    arche(B, x, 0.5, 2.3, 2.2, 0.06, 0.16, 0, 'vitreA');
    B.b(x, 0.5, 0.2, 0.07, 3.3, 0.04, P.papier).b(x, 2.66, 0.2, 2.3, 0.07, 0.04, P.papier);
  }
  arche(B, 0, 0, 2.9, 2.7, 0.16, 0.08, P.papier);
  arche(B, 0, 0, 2.3, 2.7, 0.08, 0.17, P.rouge);
  B.b(0, 0, 0.22, 0.06, 2.7, 0.03, P.rougeS);
  for (const s of [-1, 1]) B.s(s * 0.2, 1.4, 0.24, 0.08, P.jaune);
  // Arche de fleurs autour de la porte
  const fleurs = [P.rouge, P.papier, P.jaune, P.vertC, P.papier, P.rouge, P.vert];
  let k = 0;
  for (let y = 0.45; y < 2.7; y += 0.42) {
    for (const s of [-1, 1]) B.s(s * 1.78, y, 0.3, 0.22 + (k % 3) * 0.03, fleurs[k++ % 7], { seg: 8 });
  }
  for (let j = 0; j <= 12; j++) {
    const a = (PI * j) / 12;
    B.s(Math.cos(a) * 1.78, 2.7 + Math.sin(a) * 1.78, 0.3, 0.22 + (j % 3) * 0.04, fleurs[k++ % 7], { seg: 8 });
  }
  for (const x of [-5.1, -3.2, 3.2, 5.1]) {
    fenetre(B, x, 4.5, 1.0, 1.2, { cadre: P.papier, appui: P.papier, eteinte: x === 3.2 });
  }
  // Tapis rouge et guirlandes lumineuses
  B.b(0, 0.16, 1.7, 1.9, 0.014, 3.0, P.rouge);
  const ampoules = [P.jaune, P.papier, '#ff8f7a'];
  const guirlande = (a, b, n, fleche) => {
    for (let j = 0; j <= n; j++) {
      const t = j / n;
      const y = a[1] + (b[1] - a[1]) * t - Math.sin(PI * t) * fleche;
      B.s(a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t, 0.11, ampoules[j % 3], { seg: 6, cle: 'neon' });
    }
  };
  for (const s of [-1, 1]) {
    B.c(s * 6.7, 0.16, 2.7, 0.07, 4.3, P.papier, { seg: 6 }).s(s * 6.7, 4.5, 2.7, 0.12, P.jaune);
    guirlande([s * 6.2, 6.15, 0.15], [s * 6.7, 4.4, 2.7], 8, 0.35);
  }
  guirlande([-6.7, 4.4, 2.7], [6.7, 4.4, 2.7], 30, 0.55);
  for (const x of [-6.0, 6.0]) pot(B, x, 0.6, P.papier, 0.9);
  // Totem : l'écran montre l'invitation Ngweha
  B.b(5.2, 0.16, 2.5, 1.0, 0.22, 0.5, '#4a150a').b(5.2, 0.38, 2.5, 1.45, 2.98, 0.16, '#4a150a');
  return {
    geo: B.fin(),
    boite: [13.6, 8.6, 9],
    enseignes: [{ t: T.fete, p: [0, 5.2, 0.02], w: 4.4, h: 0.78, fond: P.rose, encre: P.rougeS }],
  };
}

export function place(T) {
  const B = new Batisseur();
  B.b(0, 0, -4.7, 15.5, 0.17, 9.4, '#33466f');
  // Dallage en damier discret
  for (let ix = 0; ix < 7; ix++) {
    for (let iz = 0; iz < 4; iz++) {
      if ((ix + iz) % 2) B.b(-6.6 + ix * 2.2, 0.17, -1.3 - iz * 2.2, 2.2, 0.008, 2.2, '#3a4f7c');
    }
  }
  B.b(0, 0.17, -9.1, 15.5, 1.1, 0.5, P.creme).b(0, 1.27, -9.1, 15.5, 1.0, 0.9, P.vert);
  // Fontaine
  B.c(0, 0.17, -4.7, 2.3, 0.5, P.papier, { seg: 26 }).c(0, 0.67, -4.7, 2.0, 0.05, P.verre, { seg: 26 });
  B.c(0, 0.67, -4.7, 0.28, 1.5, P.papier, { seg: 10 }).c(0, 2.1, -4.7, 0.6, 0.18, P.papier, { r2: 1.0, seg: 18 });
  B.c(0, 2.28, -4.7, 0.85, 0.04, P.verre, { seg: 18 }).s(0, 2.55, -4.7, 0.24, P.jaune);
  // Poteau indicateur des services
  B.c(-4.4, 0.17, -0.9, 0.1, 4.7, P.papier, { seg: 8 }).s(-4.4, 4.95, -0.9, 0.17, P.jaune);
  const panneaux = [
    [T.services[0], P.jaune, P.encre],
    [T.services[1], P.rouge, P.papier],
    [T.services[2], P.papier, P.encre],
  ];
  const enseignes = panneaux.map(([t, fond, encre], j) => {
    const y = 3.85 - j * 0.85;
    B.b(-2.95, y, -0.78, 3.0, 0.64, 0.1, fond);
    B.g(prisme([[0, 0], [0, 0.64], [0.42, 0.32]], 0.1), fond, { p: [-1.45, y, -0.83] });
    return { t, p: [-2.95, y + 0.32, -0.72], w: 2.8, h: 0.56, fond, encre };
  });
  banc(B, 3.9, -1.3);
  banc(B, -0.2, -8.2);
  arbre(B, -6.1, -7.3, 1.2);
  arbre(B, 6.2, -7.1, 1.1);
  arbre(B, 5.9, -2.6, 0.85);
  pot(B, 2.2, -1.1, P.jaune, 0.8);
  return { geo: B.fin(), boite: [15.5, 6, 10], enseignes };
}

export function boutique(T) {
  const B = new Batisseur();
  // Les murs : la boutique est creuse, on y entre à la fin du parcours.
  B.b(-1.475, 0, -0.15, 7.05, 6.9, 0.3, P.papier).b(4.575, 0, -0.15, 0.85, 6.9, 0.3, P.papier).b(3.1, 4.95, -0.15, 2.1, 1.95, 0.3, P.papier);
  B.b(4.85, 0, -4, 0.3, 6.9, 8, P.papier).b(0, 0, -7.85, 10, 6.9, 0.3, P.papier);
  // Le mur gauche est percé d'une fenêtre qui donne sur la place.
  const mur = (x, ep, c, o) => {
    B.b(x, 0, -4, ep, 2.3, 8, c, o).b(x, 4.9, -4, ep, 2.0, 8, c, o);
    B.b(x, 2.3, -6.8, ep, 2.6, 2.4, c, o).b(x, 2.3, -1.3, ep, 2.6, 2.6, c, o);
  };
  mur(-4.85, 0.3, P.papier);
  B.b(4.575, 0, 0.02, 0.85, 6.9, 0.05, P.creme);
  // Barre du navigateur : trois pastilles et l'adresse
  B.b(0, 6.9, -4, 10.3, 1.4, 8.3, P.encre);
  [P.rouge, P.jaune, P.verre].forEach((c, i) => B.d(-4.35 + i * 0.6, 7.6, 0.2, 0.2, 0.1, c, { seg: 18 }));
  store(B, -5.45, 5.45, 6.9, 1.8, [P.rouge, P.papier], 8);
  // Vitrine et ce qu'elle expose
  fenetre(B, -1.9, 1.45, 5.0, 3.3);
  B.b(-1.9, 1.08, 0.32, 5.5, 0.3, 0.62, P.bois);
  B.s(-3.5, 1.74, 0.38, 0.36, P.rouge).s(-3.38, 2.16, 0.38, 0.13, P.vert, { e: [1.7, 0.5, 0.7] });
  B.c(-2.45, 1.38, 0.38, 0.25, 0.5, P.papier, { r2: 0.3 });
  B.g(new THREE.TorusGeometry(0.16, 0.05, 6, 12), P.papier, { p: [-2.1, 1.64, 0.38] });
  B.c(-1.45, 1.38, 0.38, 0.2, 0.95, P.encre).c(-1.45, 1.66, 0.38, 0.215, 0.3, P.jaune).c(-1.45, 2.33, 0.38, 0.09, 0.3, P.encre);
  B.c(-0.25, 1.38, 0.38, 0.22, 0.34, P.rouge, { r2: 0.28, seg: 10 }).i(-0.25, 2.0, 0.38, 0.36, P.vert).i(-0.1, 2.3, 0.38, 0.22, P.vertC);
  // Encadrement de la porte (le battant est animé dans la scène)
  B.b(1.98, 0, 0.07, 0.16, 5.0, 0.14, P.rougeS).b(4.22, 0, 0.07, 0.16, 5.0, 0.14, P.rougeS).b(3.1, 4.87, 0.07, 2.4, 0.16, 0.14, P.rougeS);
  B.b(3.1, 0.16, 0.55, 2.7, 0.12, 0.9, P.creme);
  pot(B, 1.45, 0.6, P.jaune);
  pot(B, 4.75, 0.6, P.jaune, 0.85);

  // L'intérieur : l'atelier du soir. Matière sans ombre, teintes chaudes.
  const I = { cle: 'neon' };
  const BOIS = '#b9791a';
  const BOISF = '#8a5a14';
  B.b(0, 0.02, -4, 9.4, 0.06, 7.4, '#c98a4a', I).b(0, 6.84, -4, 9.4, 0.06, 7.4, '#fff6e2', I);
  B.b(0, 0.08, -7.66, 9.4, 6.76, 0.06, '#fff1d6', I).b(4.66, 0.08, -4, 0.06, 6.76, 7.4, '#f4dfba', I);
  mur(-4.66, 0.06, '#f4dfba', I);
  B.b(-1.475, 0.08, -0.34, 6.4, 6.76, 0.06, '#efd8b0', I).b(4.44, 0.08, -0.34, 0.5, 6.76, 0.06, '#efd8b0', I);
  for (let k = 0; k < 6; k++) B.b(-4.0 + k * 1.6, 0.085, -4, 0.04, 0.005, 7.4, '#b57a3c', I);
  B.b(0, 0.08, -7.6, 9.4, 0.28, 0.06, BOISF, I);
  B.c(0.2, 0.09, -4.4, 2.0, 0.02, P.rouge, { ...I, seg: 30 }).c(0.2, 0.1, -4.4, 1.55, 0.02, '#f6b3a5', { ...I, seg: 30 }).c(0.2, 0.11, -4.4, 0.7, 0.02, P.jaune, { ...I, seg: 24 });

  // Fenêtre : encadrement, croisillons, appui, rideau
  B.b(-4.78, 2.2, -4.1, 0.34, 0.12, 3.3, BOISF, I).b(-4.78, 4.9, -4.1, 0.34, 0.12, 3.3, BOISF, I);
  for (const z of [-5.66, -2.54]) B.b(-4.78, 2.3, z, 0.34, 2.6, 0.12, BOISF, I);
  B.b(-4.78, 2.3, -4.1, 0.1, 2.6, 0.08, BOISF, I).b(-4.78, 3.56, -4.1, 0.1, 0.08, 3.0, BOISF, I);
  B.b(-4.45, 2.2, -4.1, 0.5, 0.1, 3.4, BOIS, I);
  B.b(-4.52, 2.6, -2.75, 0.06, 2.5, 0.5, P.rouge, I).b(-4.52, 5.05, -4.1, 0.08, 0.08, 3.5, P.encre, I);

  // Le bureau contre le mur du fond : plateau, caisson à tiroirs, pied
  B.b(-1.2, 0.95, -6.85, 4.6, 0.1, 1.35, BOIS, I).b(-1.2, 0.88, -6.85, 4.5, 0.07, 1.25, BOISF, I);
  B.b(0.55, 0.08, -6.85, 1.0, 0.82, 1.2, BOISF, I).b(-3.35, 0.08, -6.85, 0.12, 0.82, 1.2, BOISF, I);
  for (let k = 0; k < 3; k++) B.b(0.55, 0.14 + k * 0.26, -6.24, 0.86, 0.22, 0.02, BOIS, I).b(0.55, 0.23 + k * 0.26, -6.22, 0.22, 0.04, 0.03, P.jaune, I);
  // Deux écrans (leur image est posée dans la scène)
  for (const x of [-2.25, -0.3]) {
    B.b(x, 1.05, -7.05, 0.5, 0.05, 0.3, P.encre, I).b(x, 1.1, -7.1, 0.1, 0.34, 0.08, P.encre, I);
    B.b(x, 1.36, -7.08, 1.66, x < -1 ? 1.06 : 1.28, 0.08, P.nuit, I);
  }
  // Clavier, souris, carnet, casque, téléphone, CV, tasse
  B.b(-1.55, 1.05, -6.42, 1.15, 0.04, 0.36, P.encre, I).b(-1.55, 1.09, -6.42, 1.05, 0.012, 0.28, '#40558a', I);
  B.s(-0.72, 1.09, -6.4, 0.09, P.papier, { ...I, e: [1, 0.6, 1.4], seg: 8 });
  B.b(-3.0, 1.05, -6.45, 0.5, 0.05, 0.66, P.rouge, I).b(-3.0, 1.1, -6.45, 0.44, 0.01, 0.6, P.papier, I).b(-3.19, 1.05, -6.45, 0.06, 0.07, 0.66, P.encre, I);
  B.g(new THREE.TorusGeometry(0.22, 0.035, 6, 14, PI), P.encre, { p: [0.72, 1.2, -6.75], ...I });
  for (const dx of [-0.22, 0.22]) B.d(0.72 + dx, 1.18, -6.75, 0.1, 0.07, P.rouge, { ...I, seg: 12, r: [0, 0, PI / 2] });
  B.b(0.15, 1.05, -6.42, 0.22, 0.025, 0.42, P.encre, I).b(0.15, 1.076, -6.42, 0.18, 0.004, 0.36, '#25d366', I);
  B.b(-0.55, 1.05, -6.38, 0.36, 0.012, 0.5, '#ffffff', I);
  for (let k = 0; k < 4; k++) B.b(-0.55, 1.063, -6.56 + k * 0.09, 0.26 - (k % 2) * 0.06, 0.003, 0.03, P.encre, I);
  B.c(-3.05, 1.05, -7.05, 0.11, 0.22, P.papier, { ...I, seg: 12 }).c(-3.05, 1.24, -7.05, 0.095, 0.02, '#5a3311', { ...I, seg: 12 });
  B.g(new THREE.TorusGeometry(0.075, 0.022, 6, 10), P.papier, { p: [-2.92, 1.16, -7.05], ...I });
  // Lampe de bureau
  B.c(-3.3, 1.05, -7.2, 0.16, 0.04, P.encre, { ...I, seg: 12 }).b(-3.3, 1.09, -7.2, 0.04, 0.75, 0.04, P.encre, I);
  B.g(new THREE.BoxGeometry(0.04, 0.5, 0.04), P.encre, { p: [-3.14, 2.0, -7.14], r: [0.3, 0, -0.7], ...I });
  B.c(-2.98, 1.92, -7.06, 0.2, 0.22, P.jaune, { ...I, r2: 0.08, seg: 12 });

  // Au mur du fond : cadre du portrait, diplôme, tableau blanc, cadres des projets, carte
  B.b(-1.2, 3.2, -7.58, 2.1, 2.1, 0.1, '#d6a02e', I);
  B.b(-3.6, 3.35, -7.58, 1.36, 1.06, 0.08, BOISF, I);
  B.b(1.3, 3.02, -7.58, 2.06, 1.66, 0.08, '#c9ced8', I).b(1.3, 2.96, -7.52, 1.5, 0.06, 0.12, '#c9ced8', I);
  [P.rouge, '#1d4ed8', P.vert].forEach((c, k) => B.b(0.85 + k * 0.3, 3.02, -7.5, 0.22, 0.05, 0.05, c, I));
  B.b(0.72, 4.98, -7.58, 0.76, 1.44, 0.08, P.encre, I).b(1.72, 4.98, -7.58, 0.76, 1.48, 0.08, '#4a150a', I);
  B.b(3.75, 4.2, -7.58, 1.24, 1.64, 0.08, BOISF, I);
  B.d(2.85, 5.85, -7.57, 0.5, 0.08, P.encre, { ...I, seg: 28 }).d(2.85, 5.85, -7.54, 0.43, 0.06, '#ffffff', { ...I, seg: 28 });
  // Plante suspendue (elle se balance dans la scène) : le crochet
  B.b(-3.65, 6.6, -6.9, 0.05, 0.25, 0.05, P.encre, I);

  // Petit serveur et imprimante, à droite
  B.b(3.5, 0.08, -7.0, 1.2, 1.75, 1.0, P.nuit, I).b(3.5, 0.2, -6.49, 1.0, 1.5, 0.02, '#22335e', I);
  for (let k = 0; k < 5; k++) B.b(3.5, 0.32 + k * 0.28, -6.47, 0.9, 0.04, 0.02, '#364c85', I);
  B.b(3.5, 1.83, -6.95, 1.0, 0.36, 0.8, P.papier, I).b(3.5, 2.0, -6.54, 0.7, 0.04, 0.06, P.encre, I).b(3.5, 2.19, -7.1, 0.7, 0.02, 0.4, '#ffffff', I);

  // Étagères du mur de droite : une boîte par projet
  for (let e = 0; e < 3; e++) {
    B.b(4.35, 1.5 + e * 1.3, -3.6, 0.55, 0.08, 4.6, BOISF, I);
    ['#1d4ed8', '#1f9d6b', P.rose, '#e0734f', '#22335e'].forEach((c, k) => {
      B.b(4.35, 1.58 + e * 1.3, -5.5 + ((k + e) % 5) * 0.92, 0.4, 0.5 + ((k * 2 + e) % 3) * 0.14, 0.62, c, I);
    });
  }
  // Suspensions
  for (const x of [-2.6, 1.6]) B.b(x, 5.55, -3.6, 0.03, 1.3, 0.03, P.encre, I).c(x, 5.15, -3.6, 0.5, 0.4, P.jaune, { ...I, r2: 0.12, seg: 14 });
  return {
    geo: B.fin(),
    boite: [10.9, 8.4, 9],
    enseignes: [
      { t: T.adresse, p: [1.05, 7.6, 0.17], w: 6.6, h: 0.8, fond: P.encre, pilule: P.papier, encre: P.encre, graisse: 700 },
      { t: T.nom, p: [-1.2, 2.86, -7.5], w: 3.0, h: 0.42, fond: '#fff1d6', encre: P.encre, eclaire: true },
    ],
  };
}

// Le battant de la porte de la boutique : charnière à gauche, à l'origine.
export function porteBoutique() {
  const B = new Batisseur();
  B.b(1.0, 0.12, 0, 2.0, 4.75, 0.1, P.rouge).b(1.0, 0.12, 0.052, 1.7, 0.6, 0.01, P.rougeS);
  B.b(1.0, 2.0, 0.06, 1.3, 2.4, 0.04, 0, { cle: 'vitreA' }).s(1.76, 1.75, 0.1, 0.12, P.jaune);
  return B.fin();
}

// La chaise de bureau, pivot au sol.
export function chaise() {
  const B = new Batisseur();
  const I = { cle: 'neon' };
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * PI * 2;
    B.g(new THREE.BoxGeometry(0.62, 0.06, 0.09), P.encre, { p: [Math.cos(a) * 0.3, 0.12, Math.sin(a) * 0.3], r: [0, -a, 0], ...I });
    B.s(Math.cos(a) * 0.58, 0.08, Math.sin(a) * 0.58, 0.07, P.nuit, { ...I, seg: 6 });
  }
  B.c(0, 0.14, 0, 0.06, 0.62, P.acier, { ...I, seg: 8 }).b(0, 0.76, 0, 0.95, 0.14, 0.95, P.rouge, I);
  B.b(0, 0.9, 0.42, 0.9, 0.78, 0.12, P.rouge, I).b(0, 0.98, 0.49, 0.5, 0.42, 0.04, P.rougeS, I);
  return B.fin();
}

// Le chat endormi sur l'appui de la fenêtre.
export function chat() {
  const B = new Batisseur();
  const I = { cle: 'neon' };
  const R = '#e08a3c';
  B.c(0, 0, 0, 0.5, 0.12, P.rouge, { ...I, seg: 16, e: [0.75, 1, 1.25] });
  B.s(0, 0.3, 0, 0.3, R, { ...I, e: [0.85, 0.72, 1.35], seg: 12 }).s(0.02, 0.33, 0.42, 0.2, R, { ...I, seg: 10 });
  for (const dx of [-0.11, 0.11]) B.c(dx + 0.02, 0.46, 0.44, 0.06, 0.13, R, { ...I, r2: 0.005, seg: 5 });
  B.g(new THREE.TorusGeometry(0.26, 0.05, 6, 12, PI * 1.1), R, { p: [0.05, 0.16, -0.2], r: [PI / 2, 0, 2.4], ...I });
  B.s(0.02, 0.3, 0.6, 0.035, '#5a3311', { ...I, seg: 6 });
  return B.fin();
}

// La plante suspendue, accrochée à l'origine.
export function suspension() {
  const B = new Batisseur();
  const I = { cle: 'neon' };
  B.b(0, -0.9, 0, 0.02, 0.9, 0.02, P.encre, I).c(0, -1.25, 0, 0.2, 0.36, P.jaune, { ...I, r2: 0.3, seg: 10 });
  B.i(0, -0.82, 0, 0.36, P.vert, I).i(0.22, -1.0, 0.1, 0.24, P.vertC, I).i(-0.2, -1.05, -0.05, 0.22, P.vertS, I);
  for (const [dx, dy] of [[0.3, -1.5], [-0.28, -1.65], [0.1, -1.8]]) B.i(dx, dy, 0.08, 0.14, P.vertC, I);
  return B.fin();
}

/* Textures de l'atelier */

function toile(w, h) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return { cv, x: cv.getContext('2d'), tex };
}
const police = () => getComputedStyle(document.documentElement).getPropertyValue('--titres').trim() || 'sans-serif';

// Le tableau blanc : la méthode en quatre étapes.
export function texTableau(titre, etapes) {
  const { cv, x, tex } = toile(760, 600);
  const dessine = () => {
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, cv.width, cv.height);
    x.fillStyle = P.encre;
    x.font = `800 58px ${police()}, sans-serif`;
    x.fillText(titre, 44, 84);
    x.strokeStyle = P.rouge;
    x.lineWidth = 7;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(46, 108);
    x.quadraticCurveTo(200, 122, 44 + x.measureText(titre).width, 104);
    x.stroke();
    etapes.forEach((e, i) => {
      const y = 190 + i * 104;
      x.fillStyle = [P.rouge, '#1d4ed8', P.vert, P.encre][i % 4];
      x.beginPath();
      x.arc(82, y, 34, 0, PI * 2);
      x.fill();
      x.fillStyle = '#ffffff';
      x.font = `800 40px ${police()}, sans-serif`;
      x.textAlign = 'center';
      x.fillText(String(i + 1), 82, y + 14);
      x.textAlign = 'left';
      x.fillStyle = P.encre;
      let px = 44;
      x.font = `700 ${px}px ${police()}, sans-serif`;
      while (x.measureText(e).width > 560 && px > 26) x.font = `700 ${--px}px ${police()}, sans-serif`;
      x.fillText(e, 142, y + 15);
      if (i < etapes.length - 1) {
        x.strokeStyle = '#9aa3b5';
        x.lineWidth = 5;
        x.beginPath();
        x.moveTo(82, y + 42);
        x.lineTo(82, y + 62);
        x.stroke();
      }
    });
    tex.needsUpdate = true;
  };
  dessine();
  document.fonts?.load(`800 40px ${police()}`).then(dessine, () => {});
  return tex;
}

// Le diplôme encadré.
export function texDiplome(lignes) {
  const { cv, x, tex } = toile(640, 480);
  const dessine = () => {
    x.fillStyle = '#fffaf0';
    x.fillRect(0, 0, 640, 480);
    x.strokeStyle = '#d6a02e';
    x.lineWidth = 10;
    x.strokeRect(22, 22, 596, 436);
    x.lineWidth = 3;
    x.strokeRect(38, 38, 564, 404);
    x.fillStyle = P.encre;
    x.textAlign = 'center';
    x.font = `800 46px ${police()}, sans-serif`;
    x.fillText(lignes[0], 320, 150, 520);
    x.font = `700 40px ${police()}, sans-serif`;
    x.fillText(lignes[1], 320, 220, 520);
    x.font = `600 27px ${police()}, sans-serif`;
    x.fillText(lignes[2], 320, 286, 520);
    x.fillStyle = P.rouge;
    x.beginPath();
    x.arc(320, 372, 40, 0, PI * 2);
    x.fill();
    x.fillStyle = '#d6a02e';
    x.beginPath();
    x.arc(320, 372, 24, 0, PI * 2);
    x.fill();
    tex.needsUpdate = true;
  };
  dessine();
  document.fonts?.load(`800 40px ${police()}`).then(dessine, () => {});
  return tex;
}

// La carte du Cameroun, tracée à grands traits, avec un repère sur Yaoundé.
const CAMEROUN = [[8.5, 4.6], [8.9, 4.0], [9.7, 3.7], [9.8, 2.3], [11.3, 2.2], [13.3, 2.2], [14.5, 2.2], [16.1, 1.7], [16.1, 2.6], [15.1, 3.9], [14.5, 4.6], [14.6, 5.9], [15.3, 7.4], [15.0, 8.4], [13.9, 9.6], [14.6, 10.0], [15.5, 10.0], [15.1, 11.0], [14.9, 12.2], [14.2, 13.0], [14.1, 12.3], [13.8, 11.1], [13.2, 9.9], [12.8, 8.8], [12.2, 8.4], [11.8, 7.0], [11.1, 6.5], [10.5, 7.0], [10.1, 6.9], [9.6, 6.5], [8.9, 5.8]];
export function texCarte(pays, ville) {
  const { cv, x, tex } = toile(480, 640);
  const X = (lon) => 60 + ((lon - 8.3) / 8) * 360;
  const Y = (lat) => 560 - ((lat - 1.5) / 11.7) * 470;
  const dessine = () => {
    x.fillStyle = P.ciel;
    x.fillRect(0, 0, 480, 640);
    x.beginPath();
    CAMEROUN.forEach(([lon, lat], i) => (i ? x.lineTo(X(lon), Y(lat)) : x.moveTo(X(lon), Y(lat))));
    x.closePath();
    x.fillStyle = '#f2c85a';
    x.fill();
    x.strokeStyle = P.encre;
    x.lineWidth = 5;
    x.lineJoin = 'round';
    x.stroke();
    x.fillStyle = P.encre;
    x.font = `800 40px ${police()}, sans-serif`;
    x.textAlign = 'center';
    x.fillText(pays, 240, 56);
    const yx = X(11.52);
    const yy = Y(3.87);
    x.fillStyle = P.rouge;
    x.beginPath();
    x.arc(yx, yy - 22, 15, 0, PI * 2);
    x.moveTo(yx - 13, yy - 14);
    x.lineTo(yx, yy + 4);
    x.lineTo(yx + 13, yy - 14);
    x.fill();
    x.fillStyle = '#ffffff';
    x.beginPath();
    x.arc(yx, yy - 22, 6, 0, PI * 2);
    x.fill();
    x.fillStyle = P.encre;
    x.font = `700 28px ${police()}, sans-serif`;
    x.textAlign = 'left';
    x.fillText(ville, yx + 22, yy - 10);
    tex.needsUpdate = true;
  };
  dessine();
  document.fonts?.load(`800 40px ${police()}`).then(dessine, () => {});
  return tex;
}

// L'écran de code : des lignes colorées qui défilent.
export function texCode() {
  const { x, tex } = toile(512, 320);
  const teintes = ['#7fe3f7', '#ffc83d', '#f6b3a5', '#9fe6b0', '#c9ced8'];
  const lignes = Array.from({ length: 40 }, (_, i) => ({
    retrait: [0, 1, 2, 2, 1, 0, 1, 2, 3, 1][i % 10],
    mots: Array.from({ length: 2 + ((i * 7) % 4) }, (_, k) => [30 + ((i * 13 + k * 29) % 80), teintes[(i + k * 2) % 5]]),
  }));
  const dessine = (t) => {
    x.fillStyle = '#0d162b';
    x.fillRect(0, 0, 512, 320);
    x.fillStyle = '#172446';
    x.fillRect(0, 0, 512, 26);
    [P.rouge, P.jaune, '#9fe6b0'].forEach((c, k) => {
      x.fillStyle = c;
      x.beginPath();
      x.arc(18 + k * 20, 13, 6, 0, PI * 2);
      x.fill();
    });
    const decal = (t * 22) % (lignes.length * 24);
    for (let i = 0; i < lignes.length * 2; i++) {
      const y = 44 + i * 24 - decal;
      if (y < 30 || y > 330) continue;
      const l = lignes[i % lignes.length];
      let cx = 20 + l.retrait * 26;
      for (const [w, c] of l.mots) {
        x.fillStyle = c;
        x.fillRect(cx, y, w, 10);
        cx += w + 12;
      }
    }
    tex.needsUpdate = true;
  };
  dessine(0);
  return { tex, dessine };
}

// Le rideau de fer de l'atelier, base à l'origine.
export function porteGarage() {
  const B = new Batisseur();
  for (let k = 0; k < 8; k++) B.b(0, k * 0.45, 0, 4.0, 0.42, 0.08, k % 2 ? '#2c4175' : '#364c85');
  B.b(0, -0.06, 0.02, 4.0, 0.07, 0.1, '#4fd2ee', { cle: 'neon' });
  return B.fin();
}

// Un passant : corps, tête ; les jambes sont animées à part.
export function passant(habit, peau) {
  const B = new Batisseur();
  B.c(0, 0.62, 0, 0.21, 0.78, habit, { r2: 0.17, seg: 8 }).s(0, 1.6, 0, 0.19, peau, { seg: 8 });
  return B.fin().corps;
}

// La moto-taxi : deux roues, un pilote en gilet jaune, un passager.
export function moto() {
  const B = new Batisseur();
  for (const x of [-0.75, 0.75]) B.d(x, 0.34, 0, 0.34, 0.14, P.nuit, { seg: 14 }).d(x, 0.34, 0.08, 0.13, 0.04, P.creme, { seg: 8 });
  B.b(0, 0.42, 0, 1.3, 0.3, 0.28, P.rouge).b(-0.25, 0.72, 0, 0.95, 0.12, 0.3, P.nuit);
  B.g(new THREE.BoxGeometry(0.08, 0.75, 0.08), P.acier, { p: [0.68, 0.72, 0], r: [0, 0, -0.35] });
  B.b(0.82, 1.06, 0, 0.08, 0.06, 0.62, P.nuit).s(0.92, 0.78, 0, 0.1, '#fff3c4', { cle: 'neon', seg: 8 });
  // Pilote et passager
  B.c(0.05, 0.78, 0, 0.19, 0.62, P.jaune, { r2: 0.16, seg: 8 }).s(0.08, 1.56, 0, 0.19, P.rouge, { seg: 8 });
  B.g(new THREE.BoxGeometry(0.55, 0.09, 0.09), P.jaune, { p: [0.4, 1.12, 0.17], r: [0, 0, -0.3] });
  B.g(new THREE.BoxGeometry(0.55, 0.09, 0.09), P.jaune, { p: [0.4, 1.12, -0.17], r: [0, 0, -0.3] });
  B.c(-0.45, 0.78, 0, 0.18, 0.58, '#1d4ed8', { r2: 0.15, seg: 8 }).s(-0.45, 1.5, 0, 0.18, '#7a4a2a', { seg: 8 });
  return B.fin();
}

/* ---------- Le décor : chaussée, maisons voisines, mobilier, horizon ---------- */

function hasard(graine) {
  let a = graine;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function maison(B, x, w, h, c, r) {
  const sombre = '#' + C.set(c).multiplyScalar(0.72).getHexString();
  B.b(x, 0, -3.5, w, h, 7, c).b(x, 0, 0.03, w + 0.06, 0.45, 0.08, sombre);
  if (r() > 0.5) {
    B.g(prisme([[-w / 2 - 0.2, 0], [w / 2 + 0.2, 0], [0, 1.5]], 7.2), sombre, { p: [x, h, -7.1] });
  } else {
    B.b(x, h, -3.5, w + 0.3, 0.28, 7.3, sombre);
  }
  const n = w > 6.4 ? 3 : 2;
  const pas = w / n;
  const etages = Math.max(1, Math.round((h - 2.4) / 2.1));
  for (let e = 0; e < etages; e++) {
    for (let j = 0; j < n; j++) {
      fenetre(B, x - w / 2 + pas * (j + 0.5), 3.05 + e * 2.05, 1.0, 1.25, { cadre: P.papier, eteinte: r() > 0.55 });
    }
  }
  const px = x - w / 2 + pas * 0.5;
  B.b(px, 0, 0.06, 1.2, 2.3, 0.1, P.papier).b(px, 0.08, 0.1, 0.95, 2.1, 0.08, sombre);
  for (let j = 1; j < n; j++) fenetre(B, x - w / 2 + pas * (j + 0.5), 0.95, 1.1, 1.3, { cadre: P.papier, eteinte: r() > 0.6 });
}

export function decor() {
  const B = new Batisseur();
  const halos = [];
  const r = hasard(7);
  // Trottoirs, bordures, marquage
  B.b(55, 0, 1.6, 240, 0.16, 3.2, P.trottoir).b(55, 0, 3.3, 240, 0.17, 0.22, P.bordure);
  B.b(55, 0, 11.7, 240, 0.16, 2.6, P.trottoir).b(55, 0, 10.3, 240, 0.17, 0.22, P.bordure);
  for (let x = -62; x < 174; x += 4) B.b(x, 0, 6.85, 1.7, 0.02, 0.14, '#6d7ba3');
  for (const x of [9.2, 84]) {
    for (let k = 0; k < 7; k++) B.b(x, 0, 3.95 + k * 0.95, 2.6, 0.022, 0.5, '#aab4cf');
  }
  // Maisons voisines, entre et autour des projets
  const tons = ['#e6d3b3', '#d7c29f', '#b9d7e0', '#e9b9a6', '#cfd9b8', '#e2ddd0'];
  const voisines = [[10.3, 5.6], [27.6, 6], [48, 5.6], [66.9, 5.8], [120.6, 7], [129.2, 7.4], [138, 7], [147, 8], [156, 7]];
  voisines.forEach(([x, w], j) => maison(B, x, w, 3.9 + r() * 1.5, tons[(j * 5 + 2) % 6], r));
  // Arbres, lampadaires, bancs
  for (const x of [83.3, 102.9]) arbre(B, x, 1.5, 0.85 + r() * 0.2);
  // Un petit jardin à l'entrée de la rue
  B.b(-33, 0, -6, 54, 0.12, 12, '#2f7d54').b(-33, 0.12, -0.3, 54, 0.55, 0.6, P.vert);
  for (const [x, z, k] of [[-9.5, -7, 0.9], [-17, -9.5, 0.75], [-27, -8, 0.85], [-38, -9.5, 0.8], [-49, -8, 0.85]]) arbre(B, x, z, k);
  banc(B, -12, 0.9);
  for (const x of [-9.6, 12, 28.5, 47.2, 65.5, 85.3, 101.2, 117.3, 134]) lampadaire(B, halos, x, 2.75, 1);
  for (const x of [9.5, 46.8, 84.4, 122]) lampadaire(B, halos, x, 10.9, -1);
  for (const x of [27.5, 65.3, 101.5, 139]) arbre(B, x, 11.9, 0.8 + r() * 0.25);
  banc(B, 30, 0.9);
  banc(B, 66, 0.9);
  // Charrette d'un vendeur ambulant
  B.b(68.9, 0.5, 1.7, 1.7, 0.5, 0.9, P.bois).b(68.9, 1.0, 1.7, 1.8, 0.06, 1.0, P.papier);
  for (const dx of [-0.55, 0.55]) B.d(68.9 + dx, 0.42, 2.18, 0.28, 0.08, P.nuit, { seg: 12 });
  B.c(68.9, 1.06, 1.7, 0.04, 1.5, P.papier, { seg: 6 }).c(68.9, 2.5, 1.7, 1.2, 0.5, P.jaune, { r2: 0.04, seg: 8 });
  [P.rouge, P.jaune, P.vert, P.rouge, P.jaune].forEach((c, k) => B.s(68.35 + k * 0.28, 1.17, 1.7 + (k % 2) * 0.2, 0.13, c, { seg: 6 }));
  // Reflets des vitrines sur la chaussée, la nuit
  for (const x of [0, 19, 38, 57.5, 76, 110]) halos.push([x, 0.03, 5.4, 9, 'h']);
  // Horizon : deux rangées de silhouettes
  for (let x = -110; x < 230; ) {
    const w = 5 + r() * 5;
    const h = 5 + r() * 6;
    B.b(x + w / 2, 0, -27, w, h, 4, '#fff', { cle: 'fond1' });
    if (r() > 0.6) B.b(x + w / 2, h, -27, 0.2, 1.5 + r() * 2, 0.2, '#fff', { cle: 'fond1' });
    x += w + r() * 2.5;
  }
  for (let x = -140; x < 260; ) {
    const w = 8 + r() * 8;
    const h = 9 + r() * 9;
    B.b(x + w / 2, 0, -50, w, h, 4, '#fff', { cle: 'fond2' });
    x += w + r() * 3;
  }
  // Deux réverbères éclairent la place des services
  for (const x of [88.6, 97.6]) {
    B.c(x, 0.17, -2.2, 0.08, 3.1, P.acier, { seg: 8 }).s(x, 3.45, -2.2, 0.32, 0, { cle: 'lampe' });
    halos.push([x, 3.45, -2.2, 4.2, 'v'], [x, 0.24, -2.4, 9, 'h']);
  }
  const quads = halos.map(([x, y, z, t, sens]) => {
    const g = new THREE.PlaneGeometry(t, t);
    if (sens === 'h') g.rotateX(-PI / 2);
    g.translate(x, y, z + (sens === 'v' ? 0.3 : 0));
    return g;
  });
  return { geo: B.fin(), halos: mergeGeometries(quads) };
}

/* ---------- Petites pièces animées ---------- */

export function taxi(couleur) {
  const B = new Batisseur();
  B.b(0, 0.34, 0, 3.7, 0.72, 1.6, couleur).b(-0.15, 1.06, 0, 2.05, 0.62, 1.46, couleur);
  B.b(-0.15, 1.13, 0, 1.75, 0.42, 1.5, P.encre).b(-0.15, 1.13, 0, 2.09, 0.42, 1.2, P.encre);
  B.b(0, 0.6, 0, 3.72, 0.12, 1.63, P.encre);
  for (const x of [-1.2, 1.2]) {
    for (const z of [-0.78, 0.78]) B.d(x, 0.36, z, 0.36, 0.26, P.nuit, { seg: 14 }).d(x, 0.36, z + Math.sign(z) * 0.12, 0.16, 0.05, P.creme, { seg: 10 });
  }
  B.b(-0.15, 1.68, 0, 0.62, 0.24, 0.3, P.papier, { cle: 'neon' });
  for (const z of [-0.52, 0.52]) {
    B.s(1.84, 0.66, z, 0.13, '#fff3c4', { cle: 'neon', seg: 8 }).b(-1.86, 0.6, z, 0.04, 0.16, 0.3, P.rouge, { cle: 'neon' });
  }
  return B.fin();
}

export function nuage() {
  const B = new Batisseur();
  B.s(0, 0, 0, 1.5, '#fff', { e: [1, 0.75, 0.8], seg: 12 }).s(1.5, -0.15, 0, 1.1, '#fff', { e: [1, 0.75, 0.8], seg: 12 });
  B.s(-1.5, -0.2, 0, 1.0, '#fff', { e: [1, 0.75, 0.8], seg: 12 }).s(0.5, 0.55, 0, 0.95, '#fff', { e: [1, 0.8, 0.8], seg: 12 });
  B.b(0, -0.95, 0, 4.4, 0.5, 1.2, '#fff');
  return B.fin().corps;
}

export function drapeau() {
  const B = new Batisseur();
  B.b(0.72, -0.45, 0, 1.4, 0.9, 0.04, '#1d4ed8').b(0.72, -0.1, 0.005, 1.4, 0.2, 0.05, P.jaune);
  return B.fin().corps;
}

export function coeur(t = 1) {
  const s = new THREE.Shape();
  s.moveTo(0, -0.9 * t);
  s.bezierCurveTo(-1.7 * t, 0.15 * t, -0.9 * t, 1.25 * t, 0, 0.45 * t);
  s.bezierCurveTo(0.9 * t, 1.25 * t, 1.7 * t, 0.15 * t, 0, -0.9 * t);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.32 * t, bevelEnabled: false, curveSegments: 16 });
  g.translate(0, 0, -0.16 * t);
  return g;
}

// La flèche de souris de l'illustration d'accueil, en volume.
export function curseur() {
  const k = 0.03;
  const pts = [[0, 0], [0, -62], [15, -49], [26, -74], [39, -68], [28, -44], [48, -45]].map(([x, y]) => [x * k, y * k]);
  const blanc = prisme(pts, 0.14);
  const contour = prisme(pts, 0.1);
  blanc.computeBoundingBox();
  const c = blanc.boundingBox.getCenter(new THREE.Vector3());
  blanc.translate(-c.x, -c.y, 0);
  contour.translate(-c.x, -c.y, 0);
  contour.scale(1.24, 1.2, 1);
  contour.translate(0, 0, -0.06);
  return { blanc, contour };
}

export function etoiles() {
  const r = hasard(21);
  const n = 260;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = r() * PI * 2;
    const e = 0.1 + r() * 1.25;
    pos[i * 3] = Math.cos(a) * Math.cos(e) * 300;
    pos[i * 3 + 1] = Math.sin(e) * 300;
    pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * 300;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return g;
}

/* ---------- Textures dessinées ---------- */

export function texHalo() {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const x = cv.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,.45)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Une enseigne : du texte dessiné avec la police du site, sur un fond uni.
export function texEnseigne({ t, w, h, fond, encre, pilule, graisse = 800 }) {
  const k = 150;
  const cv = document.createElement('canvas');
  cv.width = Math.round(w * k);
  cv.height = Math.round(h * k);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const famille = getComputedStyle(document.documentElement).getPropertyValue('--titres').trim() || 'sans-serif';
  const dessine = () => {
    const x = cv.getContext('2d');
    x.fillStyle = fond;
    x.fillRect(0, 0, cv.width, cv.height);
    if (pilule) {
      x.fillStyle = pilule;
      x.beginPath();
      x.roundRect(4, 4, cv.width - 8, cv.height - 8, cv.height / 2);
      x.fill();
    }
    let px = cv.height * 0.66;
    x.font = `${graisse} ${px}px ${famille}, sans-serif`;
    const large = x.measureText(t).width;
    const max = cv.width * (pilule ? 0.78 : 0.9);
    if (large > max) px *= max / large;
    x.font = `${graisse} ${px}px ${famille}, sans-serif`;
    x.fillStyle = encre;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText(t, cv.width / 2, cv.height / 2 + px * 0.05);
    tex.needsUpdate = true;
  };
  dessine();
  document.fonts?.load(`${graisse} 40px ${famille}`).then(dessine, () => {});
  return tex;
}
