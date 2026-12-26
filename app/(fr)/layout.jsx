import Cadre, { meta } from '../Cadre';

export const metadata = meta('fr');
export const viewport = { themeColor: '#ffc83d' };

export default function Layout({ children }) {
  return <Cadre langue="fr">{children}</Cadre>;
}
