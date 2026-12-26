'use client';

import { useEffect, useState } from 'react';
import { ui } from './textes';

// Bouton qui passe de la rue en 3D à la version simple, et inversement.
export default function Bascule({ langue }) {
  const t = ui[langue];
  const [mode, setMode] = useState(null);

  useEffect(() => {
    const d = document.documentElement;
    if (!d.classList.contains('gl')) return;
    const maj = () => setMode(d.classList.contains('rue') ? '3d' : 'simple');
    maj();
    addEventListener('rue:mode', maj);
    return () => removeEventListener('rue:mode', maj);
  }, []);

  if (!mode) return null;
  const vers = mode === '3d' ? 'simple' : '3d';
  const change = () => {
    try {
      localStorage.setItem('rue', vers);
    } catch {}
    const d = document.documentElement;
    d.classList.toggle('rue', vers === '3d');
    d.classList.remove('nuit');
    scrollTo({ top: 0, behavior: 'instant' });
    dispatchEvent(new Event('rue:mode'));
  };
  // Sur grand écran : « Version simple » ou « Version 3D ». Sur téléphone : une pastille « 3D », pleine quand la rue est affichée.
  return (
    <button type="button" className={mode === '3d' ? 'bascule active' : 'bascule'} onClick={change} aria-label={t.passer(vers === '3d' ? '3D' : t.simple)}>
      <span className="long">
        {t.version ? `${t.version} ` : ''}
        {vers === '3d' ? '3D' : t.simple}
      </span>
      <span className="court" aria-hidden="true">3D</span>
    </button>
  );
}
