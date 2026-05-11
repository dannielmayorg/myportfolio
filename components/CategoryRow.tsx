'use client';

import { useRef } from 'react';

type CategoryRowProps = {
  id: string;
  label: string;
  title: string;
  children: React.ReactNode;
  empty?: string;
};

export default function CategoryRow({ id, label, title, children, empty }: CategoryRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir === 'right' ? 360 : -360, behavior: 'smooth' });
  };

  return (
    <section id={id} className="py-14 px-6 border-t border-[#e5e5e5]">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-end justify-between mb-6">
          <div>
            <p className="section-label mb-1">{label}</p>
            <h2 className="text-2xl md:text-3xl font-black tracking-tight text-[#0a0a0a]">
              {title}
            </h2>
          </div>
          <div className="hidden md:flex gap-2">
            <button
              onClick={() => scroll('left')}
              className="w-9 h-9 rounded-full border border-[#e5e5e5] flex items-center justify-center text-[#6b6b6b] hover:border-[#0a0a0a] hover:text-[#0a0a0a] transition-all"
            >
              ←
            </button>
            <button
              onClick={() => scroll('right')}
              className="w-9 h-9 rounded-full border border-[#e5e5e5] flex items-center justify-center text-[#6b6b6b] hover:border-[#0a0a0a] hover:text-[#0a0a0a] transition-all"
            >
              →
            </button>
          </div>
        </div>

        {/* Scrollable row */}
        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto no-scrollbar pb-2"
        >
          {children}
        </div>

        {/* Empty state */}
        {empty && (
          <div className="flex items-center justify-center h-32 text-[#6b6b6b] text-sm border border-dashed border-[#e5e5e5] rounded-xl mt-2">
            {empty}
          </div>
        )}
      </div>
    </section>
  );
}
