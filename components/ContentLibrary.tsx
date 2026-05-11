'use client';

import { useRef } from 'react';
import type { PortfolioContent } from '@/types';
import { useTab } from '@/contexts/TabContext';
import VideoCard from './VideoCard';
import AlbumCard from './AlbumCard';

function ScrollRow({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });

  return (
    <div className="relative group/row">
      <button
        onClick={() => scroll(-1)}
        className="hidden md:flex absolute left-0 top-0 bottom-2 z-10 items-center justify-center w-12 opacity-0 group-hover/row:opacity-100 transition-opacity bg-gradient-to-r from-white to-transparent"
        aria-label="Anterior"
      >
        <span className="text-[#0A0A0A]/40 text-2xl leading-none">‹</span>
      </button>

      <div ref={ref} className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
        {children}
      </div>

      <button
        onClick={() => scroll(1)}
        className="hidden md:flex absolute right-0 top-0 bottom-2 z-10 items-center justify-center w-12 opacity-0 group-hover/row:opacity-100 transition-opacity bg-gradient-to-l from-white to-transparent"
        aria-label="Siguiente"
      >
        <span className="text-[#0A0A0A]/40 text-2xl leading-none">›</span>
      </button>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex items-center justify-center h-44 rounded-2xl border border-dashed border-black/10 text-[#6B6B6B] text-sm bg-white/60">
      Próximamente — contenido en producción
    </div>
  );
}

export default function ContentLibrary({ content }: { content: PortfolioContent }) {
  const { tab } = useTab();

  const tabMeta = {
    videos:   { label: 'Videos Largos',   count: content.longVideos.length },
    reels:    { label: 'Reels',            count: content.reels.length },
    graficas: { label: 'Piezas Gráficas', count: content.graphicPieces.length },
  };

  return (
    <section id="content" className="bg-white border-t border-black/[0.07] py-20 min-h-[60vh]">
      <div className="container-page">
        <div className="mb-10">
          <p className="text-[#FF4619] text-xs font-bold tracking-[0.15em] uppercase mb-2">
            Portafolio
          </p>
          <h2 className="text-2xl sm:text-3xl font-black text-[#0A0A0A] tracking-tight">
            {tabMeta[tab].label}
          </h2>
        </div>

        <div>
          {tab === 'videos' && (
            content.longVideos.length > 0
              ? <ScrollRow>{content.longVideos.map(v => <VideoCard key={v.id} item={v} />)}</ScrollRow>
              : <EmptyState />
          )}
          {tab === 'reels' && (
            content.reels.length > 0
              ? <ScrollRow>{content.reels.map(r => <VideoCard key={r.id} item={r} vertical />)}</ScrollRow>
              : <EmptyState />
          )}
          {tab === 'graficas' && (
            content.graphicPieces.length > 0
              ? <ScrollRow>{content.graphicPieces.map(p => <AlbumCard key={p.id} piece={p} />)}</ScrollRow>
              : <EmptyState />
          )}
        </div>

        <p className="text-[#6B6B6B]/50 text-xs mt-6 text-right">
          {tabMeta[tab].count} {tabMeta[tab].count !== 1 ? 'elementos' : 'elemento'}
        </p>
      </div>
    </section>
  );
}
