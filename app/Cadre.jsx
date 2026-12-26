import { brouillon, contenu, site } from './contenu';
import { texte, titres } from './polices';
import './globals.css';

// Décide avant le premier affichage entre la rue en 3D et la version simple :
// il faut WebGL, un écran assez haut, et que le visiteur n'ait pas demandé moins d'animations.
const CHOIX = `(function(){try{var d=document.documentElement,p=localStorage.getItem('rue'),c=navigator.connection;if(!document.createElement('canvas').getContext('webgl2'))return;d.classList.add('gl');if(p==='3d'||(p!=='simple'&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&innerHeight>=520&&!(c&&c.saveData)))d.classList.add('rue')}catch(e){}})()`;

export function meta(langue) {
  const { profil } = contenu(langue);
  const title = `${profil.nom} - ${profil.metier}`;
  const chemin = langue === 'fr' ? '/' : '/en/';
  return {
    metadataBase: new URL(site),
    title,
    description: profil.intro,
    robots: brouillon ? { index: false, follow: false } : undefined,
    alternates: { canonical: chemin, languages: { fr: '/', en: '/en/', 'x-default': '/' } },
    openGraph: {
      type: 'website',
      url: chemin,
      siteName: profil.nom,
      title,
      description: profil.intro,
      locale: langue === 'fr' ? 'fr_FR' : 'en_US',
      images: [{ url: '/apercu.jpg', width: 1200, height: 630, alt: profil.titre }],
    },
    twitter: { card: 'summary_large_image', title, description: profil.intro, images: ['/apercu.jpg'] },
  };
}

// Fiche lue par les moteurs de recherche : qui est la personne derrière le site.
function fiche(langue) {
  const { profil, contacts } = contenu(langue);
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profil.nom,
    jobTitle: profil.metier,
    description: profil.intro,
    url: site + (langue === 'fr' ? '/' : '/en/'),
    email: contacts[0].lien,
    telephone: contacts[1].lien.replace('tel:', ''),
    address: { '@type': 'PostalAddress', addressCountry: 'CM' },
  }).replace(/</g, '\\u003c');
}

// Le cadre commun aux deux langues : polices, styles et choix de la version.
export default function Cadre({ langue, children }) {
  return (
    <html lang={langue} className={`${titres.variable} ${texte.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: CHOIX }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fiche(langue) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
