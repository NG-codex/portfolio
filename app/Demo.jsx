'use client';

import { useRef, useState } from 'react';
import { ui } from './textes';

// Vidéo de démonstration d'un projet. Elle n'est chargée qu'au clic sur le bouton.
export default function Demo({ langue, titre, video }) {
  const t = ui[langue];
  const fenetre = useRef(null);
  const [ouverte, setOuverte] = useState(false);
  return (
    <>
      <button
        type="button"
        className="apercu"
        onClick={() => {
          setOuverte(true);
          fenetre.current.showModal();
        }}
      >
        {t.demo}
      </button>
      <dialog
        ref={fenetre}
        className="visionneuse"
        aria-label={`${t.video} : ${titre}`}
        onClose={() => setOuverte(false)}
        onClick={(e) => e.target === fenetre.current && fenetre.current.close()}
      >
        {ouverte ? (
          <video controls playsInline autoPlay muted poster={video.apercu} preload="metadata">
            <source src={video.src} />
            {Object.entries(video.sousTitres || {}).map(([code, src]) => (
              <track key={code} kind="captions" src={src} srcLang={code} label={code.toUpperCase()} default={code === langue} />
            ))}
          </video>
        ) : null}
        <form method="dialog">
          <button>{t.fermer}</button>
        </form>
      </dialog>
    </>
  );
}
