'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { FOV, pose } from './camera';
import { quitter } from '../Rue';
import { ui } from '../textes';
import { aller, etat } from './etat';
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

const POSE = { cible: new THREE.Vector3(), position: new THREE.Vector3(), cx: 0.5, cy: 0.5, d: 0 };

// Si l'appareil peine, on allège d'abord l'image, puis on revient à la version simple.
function Vigie() {
  const setDpr = useThree((s) => s.setDpr);
  const m = useRef({ t: -2.5, n: 0, lent: 0, allege: false });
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
    if (moyenne > 0.05 && !v.allege) {
      v.allege = true;
      setDpr(1);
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

  useEffect(() => {
    scene.add(soleil.current.target);
    return () => document.documentElement.classList.remove('nuit');
  }, [scene]);

  useFrame((_, dt) => {
    p.current += (etat.p - p.current) * (1 - Math.exp(-Math.min(dt, 0.1) * 4.2));
    const { width: W, height: H } = size;
    pose(p.current, W / H, POSE);
    camera.position.copy(POSE.position);
    camera.lookAt(POSE.cible);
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
    return new THREE.MeshLambertMaterial({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0 });
  }, [spec]);
  useEffect(() => {
    enseignes.add(mat);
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

// Un bâtiment cliquable : il mène à la fiche du projet.
function Lot({ nom, x, fabrique, T, children }) {
  const { geo, boite, enseignes: liste } = useMemo(() => fabrique(T), [fabrique, T]);
  const groupe = useRef();
  const survol = useRef(0);
  const cible = useRef(0);
  useFrame((_, dt) => {
    survol.current += (cible.current - survol.current) * Math.min(1, dt * 9);
    const s = 1 + survol.current * 0.025;
    groupe.current.scale.set(s, s, s);
  });
  const sur = (v) => (e) => {
    e.stopPropagation();
    cible.current = v;
    document.body.style.cursor = v ? 'pointer' : '';
  };
  return (
    <group ref={groupe} position={[x, 0, 0]}>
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
  });
  return <mesh ref={g} geometry={geo} material={MAT.corps} position={[0.05, 11.7, 0.35]} castShadow />;
}

function Croix() {
  useFrame(({ clock }) => {
    MAT.croix.emissiveIntensity = etat.n * (0.75 + Math.sin(clock.elapsedTime * 2.4) * 0.25);
  });
  return <Halo couleur="#2fe39a" taille={7} base={0} nuit={0.5} position={[0, 7.2, -0.9]} />;
}

function Orbe() {
  const g = useRef();
  const anneau = useRef();
  const anneau2 = useRef();
  const coeur = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    g.current.position.y = 8.45 + Math.sin(t * 1.3) * 0.13;
    anneau.current.rotation.set(1.2 + Math.sin(t * 0.5) * 0.2, t * 0.7, 0);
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

function Voiture({ couleur, z, vitesse, depart }) {
  const g = useRef();
  const geo = useMemo(() => monde.taxi(couleur), [couleur]);
  useFrame(({ clock }) => {
    const L = 250;
    const x = (((clock.elapsedTime * vitesse + depart) % L) + L) % L;
    g.current.position.x = vitesse > 0 ? x - 70 : 180 - x;
    g.current.position.y = Math.sin(clock.elapsedTime * 9 + depart) * 0.012;
  });
  return (
    <group ref={g} position={[0, 0, z]} rotation={[0, vitesse > 0 ? 0 : Math.PI, 0]}>
      <Maillages geo={geo} />
    </group>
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

function Monde({ langue }) {
  const T = ui[langue].enseignes;
  return (
    <>
      <Chef />
      <Vigie />
      <Decor />
      <Nuages />
      <Lot nom="africana" x={57.5} fabrique={monde.africana} T={T} />
      <Lot nom="sekou" x={0} fabrique={monde.sekou} T={T}>
        <Drapeau />
      </Lot>
      <Lot nom="nolo" x={19} fabrique={monde.nolo} T={T}>
        <Croix />
      </Lot>
      <Lot nom="ultron" x={76} fabrique={monde.ultron} T={T}>
        <Orbe />
        <Barres />
        <Balise />
      </Lot>
      <Lot nom="mariage" x={38} fabrique={monde.mariage} T={T}>
        <CoeurToit />
        <Ballons />
      </Lot>
      <Lot nom="services" x={93} fabrique={monde.place} T={T}>
        <Fontaine />
      </Lot>
      <Lot nom="contact" x={110} fabrique={monde.boutique} T={T}>
        <Curseur />
      </Lot>
      <Voiture couleur={P.jaune} z={8.6} vitesse={3.2} depart={40} />
      <Voiture couleur={P.rouge} z={5.1} vitesse={-2.6} depart={150} />
    </>
  );
}

export default function Scene({ pret, langue }) {
  const leger = useMemo(() => {
    const n = navigator;
    return matchMedia('(pointer: coarse)').matches || (n.hardwareConcurrency || 4) < 6;
  }, []);
  return (
    <Canvas
      flat
      shadows={!leger}
      dpr={leger ? [1, 1.6] : [1, 2]}
      camera={{ fov: FOV, near: 1, far: 900, position: [-30, 12, 40] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ touchAction: 'pan-y' }}
      onCreated={pret}
    >
      <Monde langue={langue} />
    </Canvas>
  );
}
