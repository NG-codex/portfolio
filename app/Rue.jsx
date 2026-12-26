'use client';

import dynamic from 'next/dynamic';
import { Component, useEffect, useRef, useState } from 'react';
import { ARRETS, aller, etat } from './rue/etat';

const Scene = dynamic(() => import('./rue/Scene'), { ssr: false });

const NOMS = {
  accueil: 'Accueil',
  africana: 'Africana',
  sekou: 'Sekou',
  nolo: 'Nolo',
  ultron: 'Ultron',
  mariage: 'Mariage',
  services: 'Services',
  apropos: 'À propos',
  contact: 'Contact',
};

// Revient à la version simple, sans la 3D.
export function quitter() {
  const d = document.documentElement;
  d.classList.remove('rue', 'nuit');
  dispatchEvent(new Event('rue:mode'));
}

class Garde extends Component {
  state = { erreur: false };
  static getDerivedStateFromError() {
    return { erreur: true };
  }
  componentDidCatch() {
    quitter();
  }
  render() {
    return this.state.erreur ? null : this.props.children;
  }
}

export default function Rue() {
  const [actif, setActif] = useState(false);
  const [pret, setPret] = useState(false);
  const [ici, setIci] = useState(0);
  const barre = useRef(null);

  useEffect(() => {
    const maj = () => setActif(document.documentElement.classList.contains('rue'));
    maj();
    addEventListener('rue:mode', maj);
    return () => removeEventListener('rue:mode', maj);
  }, []);

  useEffect(() => {
    if (!actif) {
      setPret(false);
      return;
    }
    const els = ARRETS.map((n) => document.querySelector(`[data-arret="${n}"]`));
    if (els.some((e) => !e)) return;
    const fiches = els.map((e) => e.querySelector('.fiche'));
    let hauts = [];
    let tailles = [];
    let H = innerHeight;

    // Mesure où commence chaque arrêt, et la partie de l'écran que sa fiche laisse libre.
    const mesure = () => {
      const W = innerWidth;
      H = innerHeight;
      const large = W >= 800 && W >= H;
      const toile = document.querySelector('.scene')?.clientHeight || H;
      hauts = els.map((e) => e.getBoundingClientRect().top + scrollY);
      tailles = els.map((e) => e.offsetHeight);
      etat.zones = els.map((e) => {
        const pose = e.querySelector('.pose');
        const f = e.querySelector('.fiche');
        let x0 = 0;
        let x1 = W;
        let y0 = 64;
        let y1 = pose.offsetHeight;
        if (e.dataset.pos === 'haut' && large) {
          // Accueil sur grand écran : le texte en haut à gauche, la rue en bas à droite.
          x0 = f.offsetLeft + f.offsetWidth + 28;
          y0 = 0.34 * y1;
        } else if (large) {
          y1 -= 20;
          if (f.offsetLeft + f.offsetWidth / 2 < W / 2) x0 = f.offsetLeft + f.offsetWidth + 28;
          else x1 = f.offsetLeft - 28;
        } else if (e.dataset.pos === 'haut') y0 = f.offsetTop + f.offsetHeight + 8;
        else y1 = f.offsetTop - 14;
        return {
          cx: (x0 + x1) / 2 / W,
          cy: (y0 + y1) / 2 / toile,
          fw: Math.max(0.2, (x1 - x0) / W),
          fh: Math.max(0.2, (y1 - y0) / toile),
        };
      });
    };

    const defile = () => {
      const y = scrollY;
      let p = 0;
      for (let i = 0; i < els.length; i++) {
        if (y < hauts[i]) break;
        const fin = hauts[i] + Math.max(0, tailles[i] - H);
        const suite = hauts[i + 1];
        p = i + (y <= fin || suite === undefined ? 0 : Math.min(1, (y - fin) / Math.max(1, suite - fin)));
      }
      etat.p = p;
      // Une fiche s'efface en arrivant sous l'en-tête, pour ne pas se mêler au menu.
      for (const f of fiches) {
        const o = Math.min(1, Math.max(0, (f.getBoundingClientRect().top - 30) / 36));
        f.style.opacity = o;
        f.style.visibility = o ? '' : 'hidden';
      }
      if (barre.current) barre.current.style.transform = `scaleX(${p / (els.length - 1)})`;
      setIci(Math.round(p));
    };

    const tout = () => {
      mesure();
      defile();
    };
    tout();
    const ro = new ResizeObserver(tout);
    fiches.forEach((f) => ro.observe(f));
    addEventListener('resize', tout);
    addEventListener('scroll', defile, { passive: true });
    document.fonts?.ready.then(tout);
    return () => {
      ro.disconnect();
      removeEventListener('resize', tout);
      removeEventListener('scroll', defile);
      document.body.style.cursor = '';
      fiches.forEach((f) => f.removeAttribute('style'));
    };
  }, [actif]);

  if (!actif) return null;
  return (
    <>
      <div className={pret ? 'scene prete' : 'scene'} aria-hidden="true">
        <Garde>
          <Scene pret={() => setPret(true)} />
        </Garde>
      </div>
      <div className="avance" aria-hidden="true">
        <i ref={barre} />
      </div>
      <nav className="plan" aria-label="Arrêts de la rue">
        {ARRETS.map((n, i) => (
          <button key={n} type="button" aria-current={i === ici ? 'step' : undefined} onClick={() => aller(n)}>
            <span>{NOMS[n]}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
