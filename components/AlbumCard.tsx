'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { GraphicPiece } from '@/types';
import AlbumModal from './AlbumModal';

export default function AlbumCard({ piece }: { piece: GraphicPiece }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="group relative flex-shrink-0 w-52 sm:w-60 md:w-64 bg-white rounded-2xl overflow-hidden card-lift cursor-pointer text-left border border-black/[0.07] shadow-[0_1px_4px_rgba(0,0,0,0.06)]"
      >
        <div className="relative aspect-[4/3] bg-[#EDECEA]">
          {piece.coverImage ? (
            <Image
              src={piece.coverImage}
              alt={piece.title}
              fill
              className="object-cover"
              unoptimized={piece.coverImage.endsWith('.gif')}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-3xl opacity-20">🖼</span>
            </div>
          )}

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-200 flex items-center justify-center">
            <span className="text-white text-xs font-semibold opacity-0 group-hover:opacity-100 bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full transition-all duration-200">
              Ver álbum
            </span>
          </div>

          {(piece.images.length > 0 || piece.coverImage) && (
            <span className="absolute top-2 right-2 bg-black/60 text-white text-[10px] font-medium px-1.5 py-0.5 rounded-md">
              {piece.images.length + 1} fotos
            </span>
          )}
        </div>

        <div className="px-3 py-2.5">
          <p className="text-sm font-semibold line-clamp-1 text-[#0A0A0A]">{piece.title}</p>
          <p className="text-xs mt-0.5 line-clamp-1 text-[#6B6B6B]">{piece.description}</p>
        </div>
      </button>

      {open && <AlbumModal piece={piece} onClose={() => setOpen(false)} />}
    </>
  );
}
