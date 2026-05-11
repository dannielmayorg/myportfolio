import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Daniel Mayorga — Portfolio',
  description: 'Producción de contenido creativo: videos, reels y piezas gráficas.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={inter.className}>
      <body className="min-h-screen bg-[#F7F6F0] text-[#0A0A0A]">{children}</body>
    </html>
  );
}
