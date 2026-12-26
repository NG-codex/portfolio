'use client';

import { useRef } from 'react';

// Ouvre la capture d'écran d'un projet en grand.
export default function Apercu({ titre, image }) {
  const ref = useRef(null);
  return (
    <>
      <button type="button" className="apercu" onClick={() => ref.current.showModal()}>
        Voir la capture
      </button>
      <dialog
        ref={ref}
        className="visionneuse"
        aria-label={`Capture d'écran : ${titre}`}
        onClick={(e) => e.target === ref.current && ref.current.close()}
      >
        <img src={image} alt={`Capture d'écran : ${titre}`} loading="lazy" />
        <form method="dialog">
          <button>Fermer</button>
        </form>
      </dialog>
    </>
  );
}
