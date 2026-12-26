import { brouillon, contenu } from './contenu';
import { texte, titres } from './polices';
import './globals.css';

// Décide avant le premier affichage entre la rue en 3D et la version simple :
// il faut WebGL, un écran assez haut, et que le visiteur n'ait pas demandé moins d'animations.
const CHOIX = `(function(){try{var d=document.documentElement,p=localStorage.getItem('rue'),c=navigator.connection;if(!document.createElement('canvas').getContext('webgl2'))return;d.classList.add('gl');if(p==='3d'||(p!=='simple'&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&innerHeight>=520&&!(c&&c.saveData)))d.classList.add('rue')}catch(e){}})()`;

export function meta(langue) {
  const { profil } = contenu(langue);
  return {
    title: `${profil.nom} - ${profil.metier}`,
    description: profil.intro,
    robots: brouillon ? { index: false, follow: false } : undefined,
  };
}

// Le cadre commun aux deux langues : polices, styles et choix de la version.
export default function Cadre({ langue, children }) {
  return (
    <html lang={langue} className={`${titres.variable} ${texte.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: CHOIX }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
