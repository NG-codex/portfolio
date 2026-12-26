import Cadre, { meta } from '../Cadre';

export const metadata = meta('en');
export const viewport = { themeColor: '#ffc83d' };

export default function Layout({ children }) {
  return <Cadre langue="en">{children}</Cadre>;
}
