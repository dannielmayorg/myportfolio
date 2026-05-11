'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import type { GraphicPiece } from '@/types';

type AlbumModalProps = {
  piece: GraphicPiece;
  onClose: () => void;
};

export default function AlbumModal({ piece, onClose }: AlbumModalProps) {
  const [current, setCurrent] = useState(0);
  const images = [piece.coverImage, ...piece.images.filter((img) => img !== piece.coverImage)];

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setCurrent((c) => (c + 1) % images.length);
      if (e.key === 'ArrowLeft') setCurrent((c) => (c - 1 + images.length) % images.length);
    };
    document.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [onClose, images.length]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-content relative w-full max-w-4xl bg-white rounded-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-black/10 hover:bg-black/20 rounded-full w-8 h-8 flex items-center justify-center text-[#0a0a0a] transition-colors"
        >
          ✕
        </button>

        {/* Image area */}
        <div className="relative bg-[#f0f0f0] aspect-video">
          {images[current] ? (
            <Image
              src={images[current]}
              alt={`${piece.title} — ${current + 1}`}
              fill
              className="object-contain"
              unoptimized={images[current].endsWith('.gif')}
            />
          ) : (
            <div className="flex items-center justify-center h-full text-[#6b6b6b]">Sin imagen</div>
          )}

          {/* Arrows */}
          {images.length > 1 && (
            <>
              <button
                onClick={() => setCurrent((c) => (c - 1 + images.length) % images.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full w-9 h-9 flex items-center justify-center shadow transition-all"
              >
                ←
              </button>
              <button
                onClick={() => setCurrent((c) => (c + 1) % images.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white rounded-full w-9 h-9 flex items-center justify-center shadow transition-all"
              >
                →
              </button>
            </>
          )}
        </div>

        {/* Dot indicators */}
        {images.length > 1 && (
          <div className="flex justify-center gap-1.5 py-3 bg-[#f8f8f8]">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`w-1.5 h-1.5 rounded-full transition-all ${
                  i === current ? 'bg-[#FF4619] w-4' : 'bg-[#d0d0d0]'
                }`}
              />
            ))}
          </div>
        )}

        {/* Description */}
        <div className="p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xl font-bold text-[#0a0a0a]">{piece.title}</h3>
            {piece.year && <span className="text-sm text-[#6b6b6b]">{piece.year}</span>}
          </div>
          <p className="text-[#6b6b6b] leading-relaxed text-sm">{piece.description}</p>
          {piece.tags && piece.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {piece.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2 py-1 bg-[#f0f0f0] rounded-full text-[#6b6b6b]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
          <p className="text-xs text-[#d0d0d0] mt-3">
            {current + 1} / {images.length}
          </p>
        </div>
      </div>
    </div>
  );
}
