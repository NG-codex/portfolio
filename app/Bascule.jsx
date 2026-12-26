'use client';

import { useEffect, useState } from 'react';

// Bouton qui passe de la rue en 3D à la version simple, et inversement.
export default function Bascule() {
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
  return (
    <button type="button" className="bascule" onClick={change} aria-label={`Passer à la version ${vers === '3d' ? '3D' : 'simple'}`}>
      <span className="long">Version </span>
      {vers === '3d' ? '3D' : 'simple'}
    </button>
  );
}
