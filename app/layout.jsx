import { Figtree, Gabarito } from 'next/font/google';
import { brouillon, profil } from './contenu';
import './globals.css';

const titres = Gabarito({ subsets: ['latin'], weight: ['700', '800'], variable: '--titres' });
const texte = Figtree({ subsets: ['latin'], variable: '--texte' });

// Décide avant le premier affichage entre la rue en 3D et la version simple :
// il faut WebGL, un écran assez haut, et que le visiteur n'ait pas demandé moins d'animations.
const CHOIX = `(function(){try{var d=document.documentElement,p=localStorage.getItem('rue'),c=navigator.connection;if(!document.createElement('canvas').getContext('webgl2'))return;d.classList.add('gl');if(p==='3d'||(p!=='simple'&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&innerHeight>=520&&!(c&&c.saveData)))d.classList.add('rue')}catch(e){}})()`;

export const metadata = {
  title: `${profil.nom} - ${profil.metier}`,
  description: profil.intro,
  robots: brouillon ? { index: false, follow: false } : undefined,
};

export const viewport = { themeColor: '#ffc83d' };

export default function Layout({ children }) {
  return (
    <html lang="fr" className={`${titres.variable} ${texte.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: CHOIX }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
