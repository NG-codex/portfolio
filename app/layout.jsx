import { Figtree, Gabarito } from 'next/font/google';
import { brouillon, profil } from './contenu';
import './globals.css';

const titres = Gabarito({ subsets: ['latin'], weight: ['700', '800'], variable: '--titres' });
const texte = Figtree({ subsets: ['latin'], variable: '--texte' });

export const metadata = {
  title: `${profil.nom} - ${profil.metier}`,
  description: profil.intro,
  robots: brouillon ? { index: false, follow: false } : undefined,
};

export const viewport = { themeColor: '#ffc83d' };

export default function Layout({ children }) {
  return (
    <html lang="fr" className={`${titres.variable} ${texte.variable}`}>
      <body>{children}</body>
    </html>
  );
}
