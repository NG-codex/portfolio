'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { FOV, pose } from './camera';
import { quitter } from '../Rue';
import { contenu } from '../contenu';
import { ui } from '../textes';
import { aller, etat, presence } from './etat';
import * as monde from './monde';

const { P } = monde;

/* ---------- Matières partagées ---------- */

const MAT = {
  corps: new THREE.MeshLambertMaterial({ vertexColors: true }),
  vitreA: new THREE.MeshLambertMaterial({ color: P.verre, emissive: '#ffb648', emissiveIntensity: 0 }),
  vitreB: new THREE.MeshLambertMaterial({ color: P.verre }),
  neon: new THREE.MeshBasicMaterial({ vertexColors: true }),
  lampe: new THREE.MeshLambertMaterial({ color: '#fff6d8', emissive: '#ffd27a', emissiveIntensity: 0 }),
  croix: new THREE.MeshLambertMaterial({ color: '#1f9d6b', emissive: '#2fe39a', emissiveIntensity: 0 }),
  fond1: new THREE.MeshBasicMaterial({ fog: false }),
  fond2: new THREE.MeshBasicMaterial({ fog: false }),
  sol: new THREE.MeshLambertMaterial({ color: P.encre }),
  nuage: new THREE.MeshBasicMaterial({ fog: false }),
  disque: new THREE.MeshBasicMaterial({ color: '#fff0bd', fog: false }),
  aiguille: new THREE.MeshBasicMaterial({ color: P.encre }),
  jambe: new THREE.MeshLambertMaterial({ color: P.nuit }),
  cloche: new THREE.MeshLambertMaterial({ color: P.jaune }),
  etoiles: new THREE.PointsMaterial({ color: P.papier, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }),
};
const enseignes = new Set();

const couleurs = (liste) => liste.map((c) => new THREE.Color(c));
const JOUR = {
  haut: couleurs(['#ffc83d', '#f9a04b', '#a8527c', '#1a2750']),
  bas: couleurs(['#ffdc73', '#ffc071', '#f08f6c', '#4a4184']),
  fond1: couleurs(['#f2ac22', '#e2823a', '#7d3f62', '#111a35']),
  fond2: couleurs(['#f8bd3c', '#f0924a', '#9a4b70', '#182244']),
  nuage: couleurs(['#fff0bd', '#ffd9a8', '#f3a58c', '#3b427c']),
  soleil: couleurs(['#fff4dc', '#ffd2a0', '#ff9f80', '#8796dc']),
  ambiance: couleurs(['#fff6e0', '#ffe2c0', '#e6b0c0', '#7684c4']),
  sol: couleurs(['#cdbb9a', '#c9a488', '#8a6a86', '#2a3560']),
};
const CLES = [0, 0.4, 0.7, 1];
const VERRE_JOUR = new THREE.Color(P.verre);
const VERRE_NUIT = new THREE.Color('#ffd88a');
const VERRE_SOMBRE = new THREE.Color('#33446f');

function degrade(cible, cles, d) {
  let i = 0;
  while (i < CLES.length - 2 && d > CLES[i + 1]) i++;
  const t = Math.min(1, Math.max(0, (d - CLES[i]) / (CLES[i + 1] - CLES[i])));
  return cible.lerpColors(cles[i], cles[i + 1], t);
}
const lisse = (x, a, b) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const CIEL = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  fog: false,
  uniforms: { haut: { value: new THREE.Color() }, bas: { value: new THREE.Color() } },
  vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader:
    'uniform vec3 haut; uniform vec3 bas; varying vec3 v; void main(){ float h = normalize(v).y; gl_FragColor = vec4(mix(bas, haut, smoothstep(0.0, 0.42, h)), 1.0); \n#include <colorspace_fragment>\n }',
});

/* ---------- Le chef d'orchestre : caméra, lumière, heure du jour ---------- */

const POSE = { cible: new THREE.Vector3(), position: new THREE.Vector3(), cx: 0.5, cy: 0.5, d: 0, dist: 30, fov: FOV };
const DROITE = new THREE.Vector3();
const HAUT = new THREE.Vector3(0, 1, 0);
const borne = (x) => Math.min(1, Math.max(-1, x));

// Si l'appareil peine, on allège d'abord l'image, puis on revient à la version simple.
function Vigie() {
  const setDpr = useThree((s) => s.setDpr);
  const m = useRef({ t: -2.5, n: 0, lent: 0, cran: 0 });
  useFrame((_, dt) => {
    const v = m.current;
    if (navigator.webdriver || dt > 0.5 || document.visibilityState !== 'visible') return;
    v.t += dt;
    if (v.t < 0) return;
    v.n++;
    if (v.t < 2) return;
    const moyenne = v.t / v.n;
    v.t = 0;
    v.n = 0;
    // Sous 36 images par seconde environ, on allège d'un cran : image un peu moins fine, mais défilement fluide.
    if (moyenne > 0.028 && v.cran < 2) {
      v.cran++;
      setDpr(v.cran === 1 ? Math.min(1.25, window.devicePixelRatio || 1) : 1);
      v.t = -1;
    } else if (moyenne > 0.125 && ++v.lent >= 2) quitter();
    else if (moyenne <= 0.125) v.lent = 0;
  });
  return null;
}

function Chef() {
  const { camera, size, scene } = useThree();
  const soleil = useRef();
  const hemi = useRef();
  const dome = useRef();
  const ciel = useRef();
  const disque = useRef();
  const p = useRef(etat.p);
  const nuit = useRef(false);

  const vue = useRef({ x: 0, y: 0 });

  useEffect(() => {
    scene.add(soleil.current.target);
    // La vue suit légèrement la souris, ou l'inclinaison du téléphone.
    const bouge = (e) => {
      if (e.pointerType !== 'mouse') return;
      etat.sx = (e.clientX / innerWidth) * 2 - 1;
      etat.sy = (e.clientY / innerHeight) * 2 - 1;
    };
    const penche = (e) => {
      if (e.gamma == null || e.beta == null) return;
      etat.sx = borne(e.gamma / 28);
      etat.sy = borne((e.beta - 45) / 32);
    };
    addEventListener('pointermove', bouge);
    addEventListener('deviceorientation', penche);
    return () => {
      removeEventListener('pointermove', bouge);
      removeEventListener('deviceorientation', penche);
      document.documentElement.classList.remove('nuit');
    };
  }, [scene]);

  useFrame((_, dt) => {
    p.current += (etat.p - p.current) * (1 - Math.exp(-Math.min(dt, 0.1) * 4.2));
    const { width: W, height: H } = size;
    etat.pl = p.current;
    pose(p.current, W / H, POSE);
    const k = Math.min(1, dt * 3);
    vue.current.x += (etat.sx - vue.current.x) * k;
    vue.current.y += (etat.sy - vue.current.y) * k;
    DROITE.subVectors(POSE.cible, POSE.position).cross(HAUT).normalize();
    camera.position.copy(POSE.position).addScaledVector(DROITE, vue.current.x * POSE.dist * 0.028);
    camera.position.y = Math.max(0.8, camera.position.y - vue.current.y * POSE.dist * 0.012);
    camera.lookAt(POSE.cible);
    camera.fov = POSE.fov;
    camera.setViewOffset(W, H, -(POSE.cx - 0.5) * W, -(POSE.cy - 0.5) * H, W, H);

    const d = POSE.d;
    const n = lisse(d, 0.45, 0.84);
    etat.d = d;
    etat.n = n;
    if (d > 0.64 !== nuit.current) {
      nuit.current = d > 0.64;
      document.documentElement.classList.toggle('nuit', nuit.current);
    }

    degrade(CIEL.uniforms.haut.value, JOUR.haut, d);
    degrade(CIEL.uniforms.bas.value, JOUR.bas, d);
    scene.fog.color.copy(CIEL.uniforms.bas.value);
    degrade(MAT.fond1.color, JOUR.fond1, d);
    degrade(MAT.fond2.color, JOUR.fond2, d);
    degrade(MAT.nuage.color, JOUR.nuage, d);
    degrade(soleil.current.color, JOUR.soleil, d);
    degrade(hemi.current.color, JOUR.ambiance, d);
    degrade(hemi.current.groundColor, JOUR.sol, d);
    soleil.current.intensity = 2.0 - 1.4 * lisse(d, 0.3, 1);
    hemi.current.intensity = 1.75 - 0.8 * lisse(d, 0.35, 1);
    soleil.current.position.set(POSE.cible.x - 16, 30 - 15 * d, 26);
    soleil.current.target.position.set(POSE.cible.x, 0, 0);
    dome.current.position.set(camera.position.x, 0, camera.position.z);
    ciel.current.position.copy(dome.current.position);
    disque.current.position.y = 27 - 22 * lisse(d, 0, 1);

    MAT.vitreA.color.lerpColors(VERRE_JOUR, VERRE_NUIT, n);
    MAT.vitreA.emissiveIntensity = n * 0.95;
    MAT.vitreB.color.lerpColors(VERRE_JOUR, VERRE_SOMBRE, n);
    MAT.lampe.emissiveIntensity = n * 1.4;
    MAT.etoiles.opacity = lisse(d, 0.72, 1) * 0.9;
    for (const m of enseignes) m.emissiveIntensity = n * 0.85;
  });

  return (
    <>
      <fog attach="fog" args={['#ffdc73', 110, 360]} />
      <hemisphereLight ref={hemi} args={['#fff6e0', '#cdbb9a', 1.75]} />
      <directionalLight
        ref={soleil}
        castShadow
        intensity={2}
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0005}
        shadow-normalBias={0.05}
        shadow-camera-left={-36}
        shadow-camera-right={36}
        shadow-camera-top={28}
        shadow-camera-bottom={-22}
        shadow-camera-near={1}
        shadow-camera-far={110}
      />
      <mesh ref={dome} material={CIEL} frustumCulled={false}>
        <sphereGeometry args={[380, 24, 16]} />
      </mesh>
      <points ref={ciel} geometry={useMemo(() => monde.etoiles(), [])} material={MAT.etoiles} frustumCulled={false} />
      <mesh ref={disque} position={[115.5, 27, -13]} material={MAT.disque}>
        <circleGeometry args={[5.2, 48]} />
      </mesh>
    </>
  );
}

/* ---------- Briques de la scène ---------- */

function Maillages({ geo }) {
  return Object.entries(geo).map(([cle, g]) => (
    <mesh key={cle} geometry={g} material={MAT[cle]} castShadow={cle === 'corps'} receiveShadow={cle === 'corps'} />
  ));
}

function Enseigne({ spec }) {
  const mat = useMemo(() => {
    const map = monde.texEnseigne(spec);
    if (spec.eclaire) return new THREE.MeshBasicMaterial({ map });
    return new THREE.MeshLambertMaterial({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0 });
  }, [spec]);
  useEffect(() => {
    if (!spec.eclaire) enseignes.add(mat);
    return () => {
      enseignes.delete(mat);
      mat.map.dispose();
      mat.dispose();
    };
  }, [mat]);
  return (
    <mesh position={spec.p} material={mat}>
      <planeGeometry args={[spec.w, spec.h]} />
    </mesh>
  );
}

const INVISIBLE = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
const COQUE = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.BackSide });

// Un bâtiment cliquable : il mène à la fiche du projet.
function Lot({ nom, x, rang = 0, fabrique, T, children }) {
  const { geo, boite, enseignes: liste } = useMemo(() => fabrique(T), [fabrique, T]);
  const groupe = useRef();
  const survol = useRef(0);
  const cible = useRef(0);
  const ne = useRef(null);
  const images = useRef(0);
  useFrame(({ clock }, dt) => {
    survol.current += (cible.current - survol.current) * Math.min(1, dt * 9);
    const s = 1 + survol.current * 0.025;
    // Entrée en scène : chaque bâtiment pousse à son tour, avec un léger rebond.
    // On attend quelques images : la toute première est lente, le temps de préparer la scène.
    if (ne.current === null && ++images.current > 3) ne.current = clock.elapsedTime + 0.2 + rang * 0.16;
    const u = ne.current === null ? 0 : Math.min(1, Math.max(0, (clock.elapsedTime - ne.current) / 0.8));
    const m = u >= 1 ? 1 : Math.max(0.001, 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2);
    groupe.current.scale.set(s, s * m, s);
  });
  const sur = (v) => (e) => {
    e.stopPropagation();
    cible.current = v;
    document.body.style.cursor = v ? 'pointer' : '';
  };
  return (
    <group ref={groupe} position={[x, 0, 0]} scale={[1, 0.001, 1]}>
      <Maillages geo={geo} />
      {liste.map((s) => (
        <Enseigne key={s.t} spec={s} />
      ))}
      <mesh
        position={[0, boite[1] / 2, 2.6 - boite[2] / 2]}
        material={INVISIBLE}
        onClick={(e) => {
          e.stopPropagation();
          aller(nom);
        }}
        onPointerOver={sur(1)}
        onPointerOut={sur(0)}
      >
        <boxGeometry args={boite} />
      </mesh>
      {children}
    </group>
  );
}

function Halo({ couleur, taille, base = 0.12, nuit = 0.6, ...props }) {
  const tex = useMemo(() => monde.texHalo(), []);
  const mat = useRef();
  useFrame(() => {
    mat.current.opacity = base + etat.n * nuit;
  });
  return (
    <mesh {...props}>
      <planeGeometry args={[taille, taille]} />
      <meshBasicMaterial ref={mat} map={tex} color={couleur} transparent blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
    </mesh>
  );
}

/* ---------- Pièces animées ---------- */

function Drapeau() {
  const g = useRef();
  const geo = useMemo(() => monde.drapeau(), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    g.current.rotation.y = Math.sin(t * 1.7) * 0.28 + Math.sin(t * 4.1) * 0.06;
    g.current.position.y = 10.45 + presence(1) * 1.25;
  });
  return <mesh ref={g} geometry={geo} material={MAT.corps} position={[0.05, 11.7, 0.35]} castShadow />;
}

function Croix() {
  const tex = useMemo(() => monde.texHalo(), []);
  const halo = useRef();
  useFrame(({ clock }) => {
    const force = Math.max(etat.n, presence(2)) * (0.75 + Math.sin(clock.elapsedTime * 2.6) * 0.25);
    MAT.croix.emissiveIntensity = force;
    halo.current.opacity = force * 0.5;
  });
  return (
    <mesh position={[0, 7.2, -0.9]}>
      <planeGeometry args={[7, 7]} />
      <meshBasicMaterial ref={halo} map={tex} color="#2fe39a" transparent blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
    </mesh>
  );
}

function Orbe() {
  const g = useRef();
  const anneau = useRef();
  const anneau2 = useRef();
  const coeur = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const a = presence(5);
    g.current.position.y = 8.45 + Math.sin(t * 1.3) * 0.13 + a * 0.55;
    anneau.current.rotation.set(1.2 + Math.sin(t * 0.5) * 0.2, t * (0.7 + a * 1.6), 0);
    anneau2.current.rotation.set(0.5, -t * 0.45, 1.1);
    const s = 1 + Math.sin(t * 2.3) * 0.035;
    coeur.current.scale.set(s, s, s);
    coeur.current.material.emissiveIntensity = 0.55 + etat.n * 0.5 + Math.sin(t * 2.3) * 0.1;
  });
  return (
    <group ref={g} position={[-1.2, 8.45, -3]}>
      <mesh ref={coeur} castShadow>
        <sphereGeometry args={[1.1, 28, 20]} />
        <meshLambertMaterial color="#7fe3f7" emissive="#1c9fd0" emissiveIntensity={0.6} />
      </mesh>
      <mesh ref={anneau}>
        <torusGeometry args={[1.7, 0.045, 8, 56]} />
        <meshBasicMaterial color={P.ciel} />
      </mesh>
      <mesh ref={anneau2}>
        <torusGeometry args={[1.45, 0.03, 8, 56]} />
        <meshBasicMaterial color={P.jaune} />
      </mesh>
      <Halo couleur="#4fd2ee" taille={8.5} base={0.18} nuit={0.6} position={[0, 0, 0.4]} />
    </group>
  );
}

const BARRES = [0.3, 0.5, 0.85, 0.45, 1, 0.7, 0.95, 0.5, 0.75, 0.35, 0.2];
function Barres() {
  const refs = useRef([]);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: P.jaune }), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    refs.current.forEach((m, i) => {
      const h = BARRES[i] * (0.55 + 0.45 * Math.abs(Math.sin(t * (1.6 + (i % 4) * 0.5) + i * 1.3)));
      m.scale.y = 0.2 + h * 1.6;
    });
  });
  return BARRES.map((_, i) => (
    <mesh key={i} ref={(m) => (refs.current[i] = m)} position={[2.9 + (i - 5) * 0.29, 2.75, 0.17]} material={mat}>
      <boxGeometry args={[0.15, 1, 0.04]} />
    </mesh>
  ));
}

function Balise() {
  const mat = useRef();
  useFrame(({ clock }) => {
    mat.current.opacity = clock.elapsedTime % 1.6 < 0.5 ? 1 : 0.15;
  });
  return (
    <mesh position={[3.8, 9.8, -2.5]}>
      <sphereGeometry args={[0.13, 10, 8]} />
      <meshBasicMaterial ref={mat} color="#ff5a4a" transparent />
    </mesh>
  );
}

function CoeurToit() {
  const m = useRef();
  const geo = useMemo(() => monde.coeur(1), []);
  useFrame(({ clock }) => {
    const b = Math.max(0, Math.sin(clock.elapsedTime * 3.2));
    const s = 1 + b * b * 0.07;
    m.current.scale.set(s, s, 1);
    m.current.material.emissiveIntensity = etat.n * 0.7;
  });
  return (
    <group position={[0, 7.75, -0.8]}>
      <mesh position={[0, -1.0, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.6, 6]} />
        <meshLambertMaterial color={P.papier} />
      </mesh>
      <mesh ref={m} geometry={geo} castShadow>
        <meshLambertMaterial color={P.rouge} emissive="#ff4a3a" emissiveIntensity={0} />
      </mesh>
    </group>
  );
}

const BALLONS = [
  [-2.55, 3.2, 0.9, P.rouge, 0],
  [-2.95, 2.75, 1.0, P.jaune, 1.3],
  [-2.2, 2.65, 1.05, P.papier, 2.1],
  [2.55, 3.2, 0.9, P.jaune, 0.7],
  [2.95, 2.75, 1.0, P.rouge, 2.6],
  [2.2, 2.65, 1.05, P.papier, 3.4],
];
function Ballons() {
  const refs = useRef([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    refs.current.forEach((g, i) => {
      const [x, y, , , ph] = BALLONS[i];
      g.position.y = y + Math.sin(t * 1.1 + ph) * 0.1;
      g.position.x = x + Math.sin(t * 0.7 + ph * 2) * 0.06;
      g.rotation.z = Math.sin(t * 0.9 + ph) * 0.08;
    });
  });
  return BALLONS.map(([x, y, z, c], i) => (
    <group key={i} ref={(g) => (refs.current[i] = g)} position={[x, y, z]}>
      <mesh scale={[1, 1.18, 1]} castShadow>
        <sphereGeometry args={[0.36, 16, 12]} />
        <meshLambertMaterial color={c} />
      </mesh>
      <mesh position={[0, -1.35, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 1.9, 4]} />
        <meshBasicMaterial color={P.papier} />
      </mesh>
    </group>
  ));
}

function Curseur() {
  const g = useRef();
  const { blanc, contour } = useMemo(() => monde.curseur(), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    g.current.position.y = 1.55 + Math.sin(t * 2) * 0.09;
    g.current.position.z = 1.15 + Math.sin(t * 2 + 1) * 0.06;
    g.current.scale.setScalar(Math.max(0.001, 1 - lisse(etat.pl, 7.05, 7.3)));
  });
  return (
    <group ref={g} position={[4.15, 1.55, 1.15]} rotation={[0, -0.25, 0]}>
      <mesh geometry={contour} castShadow>
        <meshBasicMaterial color={P.encre} />
      </mesh>
      <mesh geometry={blanc}>
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

function Fontaine() {
  const refs = useRef([]);
  useFrame(({ clock }) => {
    refs.current.forEach((m, i) => {
      const t = (clock.elapsedTime * 0.5 + i / 3) % 1;
      m.scale.setScalar(0.4 + t * 1.5);
      m.material.opacity = (1 - t) * 0.55;
    });
  });
  return [0, 1, 2].map((i) => (
    <mesh key={i} ref={(m) => (refs.current[i] = m)} position={[0, 0.74, -4.7]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.9, 1.0, 32]} />
      <meshBasicMaterial color="#ffffff" transparent depthWrite={false} />
    </mesh>
  ));
}

function Nuages() {
  const geo = useMemo(() => monde.nuage(), []);
  const refs = useRef([]);
  const liste = useMemo(
    () => [
      [-30, 21, -30, 2.2], [8, 26, -45, 3], [40, 19, -28, 1.8], [70, 25, -42, 2.6], [98, 20, -30, 2], [135, 24, -46, 3], [165, 20, -32, 2.1],
    ],
    [],
  );
  useFrame((_, dt) => {
    refs.current.forEach((m, i) => {
      m.position.x += dt * (0.35 + (i % 3) * 0.12);
      if (m.position.x > 210) m.position.x = -90;
    });
  });
  return liste.map(([x, y, z, s], i) => (
    <mesh key={i} ref={(m) => (refs.current[i] = m)} geometry={geo} material={MAT.nuage} position={[x, y, z]} scale={s} />
  ));
}

function Voiture({ couleur, z, vitesse, depart, moto = false }) {
  const g = useRef();
  const geo = useMemo(() => (moto ? monde.moto() : monde.taxi(couleur)), [couleur, moto]);
  useFrame(({ clock }) => {
    const L = 250;
    const x = (((clock.elapsedTime * vitesse + depart) % L) + L) % L;
    g.current.position.x = vitesse > 0 ? x - 70 : 180 - x;
    g.current.position.y = Math.sin(clock.elapsedTime * 9 + depart) * 0.012;
  });
  return (
    <group ref={g} position={[0, 0, z]} rotation={[0, vitesse > 0 ? 0 : Math.PI, 0]} scale={moto ? 1.2 : 1}>
      <Maillages geo={geo} />
    </group>
  );
}

/* ---------- La rue qui réagit ---------- */

// Ce qu'on peut toucher dans la scène : le curseur devient une main.
const touche = (action) => ({
  onClick: (e) => {
    e.stopPropagation();
    action();
  },
  onPointerOver: (e) => {
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
  },
  onPointerOut: () => {
    document.body.style.cursor = '';
  },
});
const ouvrirGalerie = (cle) => () => document.querySelector(`[data-arret="${cle}"] .apercu`)?.click();
const ouvrirWhatsApp = () => document.querySelector('.contact a.bouton')?.click();
const telechargerCv = () =>
  (document.querySelector(`.contact a[download][lang="${document.documentElement.lang}"]`) || document.querySelector('.contact a[download]'))?.click();

// Un écran : il affiche un vrai aperçu du projet. Avec « action », on peut le toucher.
function Ecran({ src, position, taille, action }) {
  const mat = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({ color: '#dfe6f2' });
    new THREE.TextureLoader().load(src, (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      m.map = t;
      m.color.set('#ffffff');
      m.needsUpdate = true;
    });
    return m;
  }, [src]);
  return (
    <mesh position={position} material={mat} {...(action ? touche(action) : {})}>
      <planeGeometry args={taille} />
    </mesh>
  );
}

// Une image dessinée (tableau blanc, diplôme, carte) posée sur un mur.
function Affiche({ texture, position, taille }) {
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: texture }), [texture]);
  return (
    <mesh position={position} material={mat}>
      <planeGeometry args={taille} />
    </mesh>
  );
}

// Une zone invisible que l'on peut toucher (téléphone, CV).
function Zone({ position, taille, action }) {
  return (
    <mesh position={position} material={INVISIBLE} {...touche(action)}>
      <boxGeometry args={taille} />
    </mesh>
  );
}

function Horloge() {
  const minutes = useRef();
  const heures = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * (0.5 + presence(1) * 2.5);
    minutes.current.rotation.z = -t;
    heures.current.rotation.z = -t / 12 - 1;
  });
  return (
    <group position={[0, 7.05, 1.12]}>
      <group ref={minutes}>
        <mesh position={[0, 0.28, 0]} material={MAT.aiguille}>
          <boxGeometry args={[0.07, 0.6, 0.03]} />
        </mesh>
      </group>
      <group ref={heures}>
        <mesh position={[0, 0.2, 0]} material={MAT.aiguille}>
          <boxGeometry args={[0.09, 0.42, 0.03]} />
        </mesh>
      </group>
    </group>
  );
}

// La cloche de l'école sonne à l'arrivée.
function Cloche() {
  const g = useRef();
  useFrame(({ clock }) => {
    g.current.rotation.z = Math.sin(clock.elapsedTime * 7) * 0.55 * presence(1);
  });
  return (
    <group ref={g} position={[4.1, 8.05, -1]}>
      <mesh position={[0, -0.36, 0]} material={MAT.cloche} castShadow>
        <cylinderGeometry args={[0.1, 0.36, 0.52, 12]} />
      </mesh>
      <mesh position={[0, -0.68, 0]} material={MAT.aiguille}>
        <sphereGeometry args={[0.08, 8, 6]} />
      </mesh>
    </group>
  );
}

// Des confettis tombent sur la salle des fêtes à l'arrivée.
function Confettis() {
  const N = 130;
  const pts = useRef();
  const { geo, vitesses } = useMemo(() => {
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const vit = new Float32Array(N);
    const teintes = [P.rouge, P.jaune, P.papier, '#ff8f7a', P.vertC].map((c) => new THREE.Color(c));
    for (let i = 0; i < N; i++) {
      pos[i * 3] = -6.2 + ((i * 37) % 124) / 10;
      pos[i * 3 + 1] = ((i * 53) % 90) / 10;
      pos[i * 3 + 2] = 0.6 + ((i * 17) % 30) / 10;
      vit[i] = 1.1 + ((i * 29) % 10) / 9;
      const c = teintes[i % 5];
      col.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return { geo: g, vitesses: vit };
  }, []);
  useFrame(({ clock }, dt) => {
    const a = presence(3);
    pts.current.visible = a > 0.02;
    if (!pts.current.visible) return;
    pts.current.material.opacity = a;
    const pos = geo.attributes.position;
    const t = clock.elapsedTime;
    for (let i = 0; i < N; i++) {
      let y = pos.getY(i) - vitesses[i] * dt;
      if (y < 0.25) y = 8.6 + (i % 7) * 0.2;
      pos.setY(i, y);
      pos.setX(i, pos.getX(i) + Math.sin(t * 2.2 + i) * dt * 0.5);
    }
    pos.needsUpdate = true;
  });
  return (
    <points ref={pts} geometry={geo} frustumCulled={false}>
      <pointsMaterial size={0.2} vertexColors transparent depthWrite={false} fog={false} />
    </points>
  );
}

// La fumée de la cheminée du restaurant, plus dense à l'arrivée.
function Fumee() {
  const refs = useRef([]);
  useFrame(({ clock }) => {
    const a = 0.3 + presence(4) * 0.45;
    refs.current.forEach((m, i) => {
      const u = (clock.elapsedTime * 0.22 + i / 5) % 1;
      m.position.set(3.6 + u * 0.9 + Math.sin(u * 6 + i) * 0.12, 8.3 + u * 3.2, -3.2);
      m.scale.setScalar(0.32 + u * 0.85);
      m.material.opacity = (1 - u) * a;
    });
  });
  return [0, 1, 2, 3, 4].map((i) => (
    <mesh key={i} ref={(m) => (refs.current[i] = m)}>
      <sphereGeometry args={[0.6, 10, 8]} />
      <meshBasicMaterial color="#fff6e0" transparent depthWrite={false} />
    </mesh>
  ));
}

// Le rideau de fer de l'atelier se lève à l'arrivée.
function PorteGarage() {
  const g = useRef();
  const geo = useMemo(() => monde.porteGarage(), []);
  useFrame(() => {
    g.current.scale.y = 1 - presence(5) * 0.82;
  });
  return (
    <group ref={g} position={[-2.5, 3.78, 0.2]}>
      <group position={[0, -3.6, 0]}>
        <Maillages geo={geo} />
      </group>
    </group>
  );
}

// La porte de la boutique s'ouvre quand on approche du contact.
function PorteBoutique({ T }) {
  const g = useRef();
  const geo = useMemo(() => monde.porteBoutique(), []);
  const spec = useMemo(() => ({ t: T.ouvert, p: [1.0, 3.55, 0.09], w: 1.0, h: 0.5, fond: P.papier, encre: P.encre }), [T]);
  useFrame(() => {
    // Elle s'ouvre en grand, jusqu'à se plaquer contre le mur, pour dégager la vue de la pièce.
    g.current.rotation.y = lisse(etat.pl, 7.05, 7.5) * 2.7;
  });
  return (
    <group ref={g} position={[2.1, 0, 0.14]}>
      <Maillages geo={geo} />
      <Enseigne spec={spec} />
    </group>
  );
}

/* ---------- L'atelier du soir, dans la boutique ---------- */

function EcranCode() {
  const tex = useMemo(() => monde.texCode(), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: tex }), [tex]);
  useFrame((_, dt) => {
    // Le code défile en faisant glisser l'image : rien n'est redessiné, donc aucun à-coup.
    if (etat.pl > 6.8) tex.offset.y = (tex.offset.y - Math.min(dt, 0.1) * 0.045 + 1) % 1;
  });
  return (
    <mesh position={[-2.25, 1.89, -7.03]} material={mat}>
      <planeGeometry args={[1.54, 0.95]} />
    </mesh>
  );
}

// L'horloge murale donne l'heure du visiteur.
function HorlogeMurale() {
  const minutes = useRef();
  const heures = useRef();
  const secondes = useRef();
  useFrame(() => {
    if (etat.pl < 6.4) return;
    const d = new Date();
    const s = d.getSeconds() + d.getMilliseconds() / 1000;
    const m = d.getMinutes() + s / 60;
    secondes.current.rotation.z = -(s / 60) * Math.PI * 2;
    minutes.current.rotation.z = -(m / 60) * Math.PI * 2;
    heures.current.rotation.z = -(((d.getHours() % 12) + m / 60) / 12) * Math.PI * 2;
  });
  const aiguille = (ref, long, large, couleur) => (
    <group ref={ref}>
      <mesh position={[0, long / 2, 0]}>
        <boxGeometry args={[large, long, 0.02]} />
        <meshBasicMaterial color={couleur} />
      </mesh>
    </group>
  );
  return (
    <group position={[2.85, 5.85, -7.5]}>
      {aiguille(heures, 0.22, 0.05, P.encre)}
      {aiguille(minutes, 0.34, 0.035, P.encre)}
      {aiguille(secondes, 0.38, 0.015, P.rouge)}
    </group>
  );
}

function Chaise() {
  const g = useRef();
  const geo = useMemo(() => monde.chaise(), []);
  useFrame(({ clock }) => {
    if (etat.pl < 6.4) return;
    g.current.rotation.y = 0.9 + Math.sin(clock.elapsedTime * 0.45) * 0.35;
  });
  return (
    <group ref={g} position={[1.1, 0.08, -5.5]}>
      <Maillages geo={geo} />
    </group>
  );
}

function Chat() {
  const g = useRef();
  const geo = useMemo(() => monde.chat(), []);
  useFrame(({ clock }) => {
    if (etat.pl < 6.4) return;
    const r = 1 + Math.sin(clock.elapsedTime * 1.5) * 0.035;
    g.current.scale.set(1, r, 1);
  });
  return (
    <group ref={g} position={[-4.42, 2.3, -4.75]} rotation={[0, Math.PI / 2, 0]}>
      <Maillages geo={geo} />
    </group>
  );
}

function PlanteSuspendue() {
  const g = useRef();
  const geo = useMemo(() => monde.suspension(), []);
  useFrame(({ clock }) => {
    if (etat.pl < 6.4) return;
    g.current.rotation.z = Math.sin(clock.elapsedTime * 0.9) * 0.07;
  });
  return (
    <group ref={g} position={[-3.65, 6.6, -6.9]}>
      <Maillages geo={geo} />
    </group>
  );
}

// La vapeur du café.
function Vapeur() {
  const refs = useRef([]);
  useFrame(({ clock }) => {
    refs.current.forEach((m, i) => {
      if (etat.pl < 6.4) return;
      const u = (clock.elapsedTime * 0.35 + i / 3) % 1;
      m.position.set(-3.05 + Math.sin(u * 5 + i) * 0.05, 1.3 + u * 0.6, -7.05);
      m.scale.setScalar(0.5 + u);
      m.material.opacity = (1 - u) * 0.6;
    });
  });
  return [0, 1, 2].map((i) => (
    <mesh key={i} ref={(m) => (refs.current[i] = m)}>
      <sphereGeometry args={[0.07, 8, 6]} />
      <meshBasicMaterial color="#ffffff" transparent depthWrite={false} />
    </mesh>
  ));
}

// Les voyants du petit serveur clignotent.
function Voyants() {
  const refs = useRef([]);
  useFrame(({ clock }) => {
    refs.current.forEach((m, i) => {
      if (etat.pl < 6.4) return;
      m.material.opacity = Math.sin(clock.elapsedTime * (3 + i * 1.7) + i * 2) > 0.1 ? 1 : 0.18;
    });
  });
  return [0, 1, 2, 3, 4, 5].map((i) => (
    <mesh key={i} ref={(m) => (refs.current[i] = m)} position={[3.12 + (i % 3) * 0.13, 0.5 + Math.floor(i / 3) * 0.56, -6.46]}>
      <boxGeometry args={[0.07, 0.07, 0.02]} />
      <meshBasicMaterial color={i % 2 ? '#25d366' : '#7fe3f7'} transparent />
    </mesh>
  ));
}

function Atelier({ T, etapes }) {
  const tableau = useMemo(() => monde.texTableau(T.methode, etapes), [T, etapes]);
  const diplome = useMemo(() => monde.texDiplome(T.diplome), [T]);
  const carte = useMemo(() => monde.texCarte(T.pays, T.ville), [T]);
  const g = useRef();
  useFrame(() => {
    // Loin de la boutique, la pièce n'est ni dessinée ni animée.
    g.current.visible = etat.pl > 6.4;
  });
  return (
    <group ref={g} visible={false}>
      <Ecran src="/photo.webp" position={[-1.2, 4.25, -7.52]} taille={[1.86, 1.86]} />
      <EcranCode />
      <Ecran src="/projets/sekou/1.webp" position={[-0.3, 2.0, -7.03]} taille={[1.54, 1.26]} action={ouvrirGalerie('sekou')} />
      <Ecran src="/projets/nolo/2.webp" position={[0.72, 5.7, -7.53]} taille={[0.64, 1.31]} action={ouvrirGalerie('nolo')} />
      <Ecran src="/projets/mariage/1.webp" position={[1.72, 5.72, -7.53]} taille={[0.63, 1.36]} action={ouvrirGalerie('mariage')} />
      <Affiche texture={tableau} position={[1.3, 3.85, -7.53]} taille={[1.94, 1.53]} />
      <Affiche texture={diplome} position={[-3.6, 3.88, -7.53]} taille={[1.24, 0.93]} />
      <Affiche texture={carte} position={[3.75, 5.02, -7.53]} taille={[1.1, 1.47]} />
      <HorlogeMurale />
      <Chaise />
      <Chat />
      <PlanteSuspendue />
      <Vapeur />
      <Voyants />
      {/* Une coque invisible : de l'intérieur, un clic sur un mur ne traverse pas vers la rue. */}
      <mesh position={[0, 3.45, -4]} material={COQUE} onClick={(e) => e.stopPropagation()} onPointerOver={(e) => e.stopPropagation()}>
        <boxGeometry args={[9.6, 6.9, 7.6]} />
      </mesh>
      <Zone position={[0.15, 1.2, -6.42]} taille={[0.5, 0.4, 0.6]} action={ouvrirWhatsApp} />
      <Zone position={[-0.55, 1.2, -6.38]} taille={[0.55, 0.4, 0.65]} action={telechargerCv} />
      <Halo couleur="#ffd27a" taille={2.6} base={0.6} nuit={0} position={[-2.98, 1.85, -6.9]} />
      {!etat.leger && <Halo couleur="#ffd27a" taille={3.4} base={0.5} nuit={0} position={[-2.6, 5.1, -3.4]} />}
      {!etat.leger && <Halo couleur="#ffd27a" taille={3.4} base={0.5} nuit={0} position={[1.6, 5.1, -3.4]} />}
    </group>
  );
}

/* ---------- Les habitants ---------- */

const JAMBE = new THREE.BoxGeometry(0.13, 0.62, 0.14).translate(0, -0.31, 0);
const BRAS = new THREE.BoxGeometry(0.11, 0.6, 0.11).translate(0, -0.3, 0);

// Une silhouette qui marche : on anime seulement les jambes et un léger rebond.
function Silhouette({ habit, peau, allure, salut = false, echelle = 1, refGroupe }) {
  const geo = useMemo(() => monde.passant(habit, peau), [habit, peau]);
  const gauche = useRef();
  const droite = useRef();
  const bras = useRef();
  const corps = useRef();
  useFrame(({ clock }) => {
    const a = allure.current;
    const t = clock.elapsedTime * 7.5;
    gauche.current.rotation.z = Math.sin(t) * 0.55 * a;
    droite.current.rotation.z = -Math.sin(t) * 0.55 * a;
    corps.current.position.y = Math.abs(Math.sin(t)) * 0.04 * a;
    if (bras.current) bras.current.rotation.z = a < 0.2 ? 2.5 + Math.sin(clock.elapsedTime * 6) * 0.35 : 0.1;
  });
  return (
    <group ref={refGroupe} scale={echelle}>
      <group ref={corps}>
        <mesh geometry={geo} material={MAT.corps} castShadow />
        {salut ? (
          <group ref={bras} position={[0.24, 1.32, 0]}>
            <mesh geometry={BRAS} material={MAT.corps} />
          </group>
        ) : null}
      </group>
      <group ref={gauche} position={[0, 0.62, 0.08]}>
        <mesh geometry={JAMBE} material={MAT.jambe} />
      </group>
      <group ref={droite} position={[0, 0.62, -0.08]}>
        <mesh geometry={JAMBE} material={MAT.jambe} />
      </group>
    </group>
  );
}

const PASSANTS = [
  [P.rouge, '#7a4a2a', 2.1, 1.0, 5],
  [P.jaune, '#5c3a21', 1.5, -0.85, 60],
  ['#1f9d6b', '#8d5a3b', 2.4, 1.2, 96],
  [P.rose, '#5c3a21', 11.3, -1.05, 30],
  ['#22335e', '#7a4a2a', 11.9, 0.9, 80],
  ['#e0734f', '#8d5a3b', 1.8, -1.15, 118],
  [P.papier, '#5c3a21', 11.5, 1.1, 132],
  [P.vertC, '#7a4a2a', 2.3, 0.75, 40],
];

function Passant({ habit, peau, z, vitesse, depart }) {
  const g = useRef();
  const allure = useRef(1);
  useFrame(({ clock }) => {
    const L = 150;
    const x = (((depart + clock.elapsedTime * vitesse) % L) + L) % L;
    g.current.position.set(x - 22, 0.16, z);
  });
  return <Silhouette refGroupe={g} habit={habit} peau={peau} allure={allure} />;
}

const GUIDE = [2.6, -2.9, 21.1, 35.6, 56.2, 76.3, 90.5, 108.3, 108.3];

// Le guide : il avance avec le visiteur et salue à chaque arrêt.
function Guide() {
  const g = useRef();
  const allure = useRef(0);
  const x = useRef(null);
  useFrame((_, dt) => {
    // Devant chaque arrêt, il se place à côté de l'entrée, sans cacher les écrans.
    const i = Math.min(GUIDE.length - 2, Math.max(0, Math.floor(etat.pl)));
    const cible = GUIDE[i] + (GUIDE[i + 1] - GUIDE[i]) * Math.min(1, Math.max(0, etat.pl - i));
    if (x.current === null) x.current = cible;
    const avant = x.current;
    x.current += (cible - avant) * (1 - Math.exp(-Math.min(dt, 0.1) * 2.6));
    const vitesse = Math.abs(x.current - avant) / Math.max(dt, 0.001);
    allure.current += (Math.min(1, vitesse / 1.5) - allure.current) * Math.min(1, dt * 6);
    g.current.position.set(x.current, 0.16, 2.95);
  });
  return <Silhouette refGroupe={g} habit="#1e9be0" peau="#5c3a21" allure={allure} echelle={1.18} salut />;
}

function Oiseaux() {
  const g = useRef();
  const ailes = useRef([]);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: P.encre, transparent: true, fog: false }), []);
  const aile = useMemo(() => new THREE.BoxGeometry(0.2, 0.02, 0.55).translate(0, 0, 0.275), []);
  const places = [[0, 0, 0], [-1.3, 0.3, 0.9], [-1.4, -0.2, -0.9], [-2.7, 0.5, 1.7], [-2.8, 0.1, -1.8]];
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    g.current.position.set(((t * 2.4 + 60) % 230) - 60, 16.5 + Math.sin(t * 0.5) * 1.2, -10);
    mat.opacity = 1 - etat.n * 0.9;
    ailes.current.forEach((m, i) => {
      if (m) m.rotation.x = (i % 2 ? -1 : 1) * (0.25 + Math.sin(t * 9 + Math.floor(i / 2)) * 0.6) + (i % 2 ? Math.PI : 0);
    });
  });
  return (
    <group ref={g}>
      {places.map((p, i) => (
        <group key={i} position={p}>
          <mesh ref={(m) => (ailes.current[i * 2] = m)} geometry={aile} material={mat} />
          <mesh ref={(m) => (ailes.current[i * 2 + 1] = m)} geometry={aile} material={mat} />
        </group>
      ))}
    </group>
  );
}

/* ---------- La nuit ---------- */

function Lucioles() {
  const N = 42;
  const tex = useMemo(() => monde.texHalo(), []);
  const pts = useRef();
  const { geo, base } = useMemo(() => {
    const b = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const jardin = i % 3 === 0;
      b[i * 3] = jardin ? -40 + ((i * 41) % 320) / 10 : 84 + ((i * 29) % 300) / 10;
      b[i * 3 + 1] = 0.7 + ((i * 13) % 32) / 10;
      b[i * 3 + 2] = -8.5 + ((i * 23) % 110) / 10;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(b.slice(), 3));
    return { geo: g, base: b };
  }, []);
  useFrame(({ clock }) => {
    pts.current.visible = etat.n > 0.05;
    if (!pts.current.visible) return;
    const t = clock.elapsedTime;
    const pos = geo.attributes.position;
    for (let i = 0; i < N; i++) {
      pos.setXYZ(i, base[i * 3] + Math.sin(t * 0.6 + i) * 0.7, base[i * 3 + 1] + Math.sin(t * 0.9 + i * 2) * 0.45, base[i * 3 + 2] + Math.cos(t * 0.5 + i) * 0.6);
    }
    pos.needsUpdate = true;
    pts.current.material.opacity = etat.n * (0.65 + Math.sin(t * 3) * 0.25);
  });
  return (
    <points ref={pts} geometry={geo} frustumCulled={false}>
      <pointsMaterial map={tex} size={0.55} color="#e9ff9a" transparent blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
    </points>
  );
}

function EtoileFilante() {
  const tex = useMemo(() => monde.texHalo(), []);
  const m = useRef();
  useFrame(({ clock, camera }) => {
    const u = (clock.elapsedTime % 9) / 1.1;
    m.current.visible = u < 1 && etat.n > 0.6;
    if (!m.current.visible) return;
    m.current.position.set(camera.position.x + 55 - u * 70, 74 - u * 24, -170);
    m.current.material.opacity = Math.sin(Math.PI * u) * etat.n;
  });
  return (
    <mesh ref={m} rotation={[0, 0, 0.33]} frustumCulled={false}>
      <planeGeometry args={[22, 1.1]} />
      <meshBasicMaterial map={tex} color="#fff6d8" transparent blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
    </mesh>
  );
}

/* ---------- La rue ---------- */

function Decor() {
  const { geo, halos } = useMemo(() => monde.decor(), []);
  const tex = useMemo(() => monde.texHalo(), []);
  const mat = useRef();
  useFrame(() => {
    mat.current.opacity = etat.n * 0.55;
    mat.current.visible = etat.n > 0.01;
  });
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[55, 0, 40]} material={MAT.sol} receiveShadow>
        <planeGeometry args={[900, 420]} />
      </mesh>
      <Maillages geo={geo} />
      <mesh geometry={halos}>
        <meshBasicMaterial ref={mat} map={tex} color="#ffcf7a" transparent blending={THREE.AdditiveBlending} depthWrite={false} fog={false} />
      </mesh>
    </>
  );
}

// Ce qui reste derrière les murs une fois dans l'atelier : on ne le dessine plus.
function Loin({ children }) {
  const g = useRef();
  useFrame(() => {
    g.current.visible = etat.pl < 7.8;
  });
  return <group ref={g}>{children}</group>;
}

function Monde({ langue }) {
  const T = ui[langue].enseignes;
  const etapes = useMemo(() => contenu(langue).profil.etapes, [langue]);
  const passants = etat.leger ? PASSANTS.slice(0, 4) : PASSANTS;
  return (
    <>
      <Chef />
      <Vigie />
      <Decor />
      <Nuages />
      <Oiseaux />
      <Lucioles />
      <EtoileFilante />
      <Loin>
      <Lot nom="sekou" x={0} rang={0} fabrique={monde.sekou} T={T}>
        <Drapeau />
        <Horloge />
        <Cloche />
        <Ecran src="/projets/sekou/1.webp" position={[4.4, 2.375, 2.58]} taille={[3.05, 2.5]} />
      </Lot>
      <Lot nom="nolo" x={19} rang={1} fabrique={monde.nolo} T={T}>
        <Croix />
        <Ecran src="/projets/nolo/2.webp" position={[-3.9, 1.81, 2.49]} taille={[1.25, 2.56]} />
      </Lot>
      <Lot nom="mariage" x={38} rang={2} fabrique={monde.mariage} T={T}>
        <CoeurToit />
        <Ballons />
        <Confettis />
        <Ecran src="/projets/mariage/1.webp" position={[5.2, 1.87, 2.59]} taille={[1.25, 2.7]} />
      </Lot>
      <Lot nom="africana" x={57.5} rang={3} fabrique={monde.africana} T={T}>
        <Fumee />
      </Lot>
      <Lot nom="ultron" x={76} rang={4} fabrique={monde.ultron} T={T}>
        <Orbe />
        <Barres />
        <Balise />
        <PorteGarage />
      </Lot>
      </Loin>
      <Lot nom="services" x={93} rang={5} fabrique={monde.place} T={T}>
        <Fontaine />
      </Lot>
      <Lot nom="contact" x={110} rang={6} fabrique={monde.boutique} T={T}>
        <Curseur />
        <PorteBoutique T={T} />
        <Atelier T={T} etapes={etapes} />
      </Lot>
      <Loin>
      <Guide />
      {passants.map(([habit, peau, z, vitesse, depart]) => (
        <Passant key={depart} habit={habit} peau={peau} z={z} vitesse={vitesse} depart={depart} />
      ))}
      <Voiture couleur={P.jaune} z={8.6} vitesse={3.2} depart={40} />
      <Voiture moto z={5.1} vitesse={-3.4} depart={150} />
      </Loin>
    </>
  );
}

export default function Scene({ pret, langue }) {
  const leger = useMemo(() => {
    const n = navigator;
    return matchMedia('(pointer: coarse)').matches || (n.hardwareConcurrency || 4) < 6;
  }, []);
  etat.leger = leger;
  return (
    <Canvas
      flat
      shadows={!leger}
      dpr={leger ? [1, 1.5] : [1, 2]}
      camera={{ fov: FOV, near: 1, far: 900, position: [-30, 12, 40] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ touchAction: 'pan-y' }}
      onCreated={pret}
    >
      <Monde langue={langue} />
    </Canvas>
  );
}
