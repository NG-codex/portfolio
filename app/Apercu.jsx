'use client';

import { useRef, useState } from 'react';
import { ui } from './textes';

// Galerie des captures d'écran d'un projet : on passe de l'une à l'autre au doigt, aux flèches ou au clavier.
export default function Apercu({ langue, titre, captures }) {
  const t = ui[langue];
  const fenetre = useRef(null);
  const piste = useRef(null);
  const [ici, setIci] = useState(0);
  const n = captures.length;

  const aller = (i) => {
    const p = piste.current;
    p.scrollTo({ left: Math.max(0, Math.min(n - 1, i)) * p.clientWidth, behavior: 'smooth' });
  };
  const ouvrir = () => {
    fenetre.current.showModal();
    piste.current.scrollTo({ left: 0, behavior: 'instant' });
    setIci(0);
  };

  return (
    <>
      <button type="button" className="apercu" onClick={ouvrir}>
        {t.voirCaptures(n)}
      </button>
      <dialog
        ref={fenetre}
        className="visionneuse"
        aria-label={`${t.captures} : ${titre}`}
        onClick={(e) => e.target === fenetre.current && fenetre.current.close()}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') aller(ici + 1);
          if (e.key === 'ArrowLeft') aller(ici - 1);
        }}
      >
        <div
          ref={piste}
          className="piste"
          onScroll={(e) => setIci(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        >
          {captures.map((c, i) => (
            <figure key={c.src}>
              <img src={c.src} alt={`${titre} : ${c.legende}`} width={c.largeur} height={c.hauteur} loading="lazy" decoding="async" />
              <figcaption>
                {i + 1} {t.sur} {n} · {c.legende}
              </figcaption>
            </figure>
          ))}
        </div>
        <form method="dialog">
          <button type="button" className="pas" onClick={() => aller(ici - 1)} disabled={ici === 0} aria-label={t.precedente}>
            ‹
          </button>
          <button type="button" className="pas" onClick={() => aller(ici + 1)} disabled={ici === n - 1} aria-label={t.suivante}>
            ›
          </button>
          <button>{t.fermer}</button>
        </form>
      </dialog>
    </>
  );
}
