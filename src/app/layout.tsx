import type { Metadata } from 'next';
import { expressiveFontClassName } from './fonts';
import './globals.css';

export const metadata: Metadata = {
  title: 'Worky | Explora tu camino vocacional',
  icons: { icon: '/assets/worky-v6/6a65da1a872e7dc9.svg' },
  description:
    'Experiencia vocacional interactiva estilo papercraft para descubrir 40 carreras universitarias y técnicas en el Perú.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={expressiveFontClassName}>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
