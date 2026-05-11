'use client';

import { useEffect } from 'react';
import type { LongVideo, Reel } from '@/types';

type VideoModalProps = {
  item: LongVideo | Reel;
  onClose: () => void;
};

function getYouTubeId(url: string): string | null {
  const match = url.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

function getTikTokId(url: string): string | null {
  const match = url.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/);
  return match ? match[1] : null;
}

function getPlatform(item: LongVideo | Reel): 'youtube' | 'tiktok' {
  if ('platform' in item) return item.platform;
  return 'youtube';
}

function getUrl(item: LongVideo | Reel): string {
  if ('url' in item) return item.url;
  return item.youtubeUrl;
}

export default function VideoModal({ item, onClose }: VideoModalProps) {
  const platform = getPlatform(item);
  const url = getUrl(item);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  let embedUrl = '';
  const isTikTok = platform === 'tiktok';

  if (platform === 'youtube') {
    const id = getYouTubeId(url);
    if (id) embedUrl = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
  } else {
    const id = getTikTokId(url);
    if (id) embedUrl = `https://www.tiktok.com/embed/v2/${id}`;
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-content relative w-full max-w-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute -top-10 right-0 text-white/70 hover:text-white text-sm flex items-center gap-1 transition-colors"
        >
          Cerrar ✕
        </button>

        <div
          className={`relative bg-black rounded-xl overflow-hidden ${
            isTikTok ? 'aspect-[9/16] max-w-sm mx-auto' : 'aspect-video'
          }`}
        >
          {embedUrl ? (
            <iframe
              src={embedUrl}
              className="absolute inset-0 w-full h-full"
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              title={item.title}
            />
          ) : (
            <div className="flex items-center justify-center h-full text-white/50">
              URL no válida
            </div>
          )}
        </div>

        <div className="mt-4 px-1">
          <h3 className="text-white font-semibold text-lg">{item.title}</h3>
          {item.description && (
            <p className="text-white/60 text-sm mt-1">{item.description}</p>
          )}
        </div>
      </div>
    </div>
  );
}
