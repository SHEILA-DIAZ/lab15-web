import type { Metadata } from 'next';
import Navbar from '@/@components/Navbar';
import Footer from '@/@components/Footer';
import { getUser } from '@/lib/session';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'MiniMarket', template: '%s · MiniMarket' },
  description: 'Catálogo de productos y administración de MiniMarket.',
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await getUser().catch(() => null);
  return (
    <html lang="es-PE">
      <body>
        <Navbar user={user} />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
