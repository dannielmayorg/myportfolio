'use client';

import { TabProvider } from '@/contexts/TabContext';
import Navbar from './Navbar';
import Hero from './Hero';
import ContentLibrary from './ContentLibrary';
import type { PortfolioContent } from '@/types';

export default function PortfolioClient({ content }: { content: PortfolioContent }) {
  return (
    <TabProvider>
      <Navbar />
      <main>
        <Hero settings={content.settings} />
        <ContentLibrary content={content} />

        <footer className="bg-white border-t border-black/[0.07] py-10">
          <div className="container-page flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 bg-[#0A0A0A] rounded-lg flex items-center justify-center">
                <span className="text-white text-[10px] font-black">DM</span>
              </span>
              <span className="text-sm font-semibold text-[#0A0A0A]">Daniel Mayorga</span>
            </div>
            <p className="text-xs text-[#6B6B6B]/60">
              © {new Date().getFullYear()} Daniel Mayorga. Todos los derechos reservados.
            </p>
            <a
              href="https://wa.me/57302238953"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-[#FF4619] hover:underline"
            >
              Contactar →
            </a>
          </div>
        </footer>
      </main>
    </TabProvider>
  );
}
