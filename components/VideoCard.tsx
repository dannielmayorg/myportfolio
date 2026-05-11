'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { LongVideo, Reel } from '@/types';
import VideoModal from './VideoModal';

type VideoCardProps = {
  item: LongVideo | Reel;
  vertical?: boolean;
};

export default function VideoCard({ item, vertical = false }: VideoCardProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={`group relative flex-shrink-0 bg-white rounded-2xl overflow-hidden card-lift cursor-pointer text-left border border-black/[0.07] shadow-[0_1px_4px_rgba(0,0,0,0.06)] ${
          vertical ? 'w-32 sm:w-36 md:w-40' : 'w-52 sm:w-60 md:w-64'
        }`}
      >
        {/* Thumbnail */}
        <div className={`relative ${vertical ? 'aspect-[9/16]' : 'aspect-video'} bg-[#EDECEA]`}>
          {item.thumbnailGif ? (
            <Image
              src={item.thumbnailGif}
              alt={item.title}
              fill
              className="object-cover"
              unoptimized={item.thumbnailGif.endsWith('.gif')}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-3xl opacity-20">▶</span>
            </div>
          )}

          {/* Hover overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-200 flex items-center justify-center">
            <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all duration-200 shadow-xl">
              <span className="text-[#FF4619] text-lg ml-0.5">▶</span>
            </div>
          </div>

          {/* Platform badge for TikTok reels */}
          {'platform' in item && item.platform === 'tiktok' && (
            <span className="absolute top-2 left-2 bg-black/70 text-white text-[10px] font-semibold px-2 py-0.5 rounded-md">
              TikTok
            </span>
          )}
        </div>

        {/* Label */}
        <div className="px-3 py-2.5">
          <p className="text-sm font-semibold line-clamp-1 text-[#0A0A0A]">{item.title}</p>
          {item.year && <p className="text-xs mt-0.5 text-[#6B6B6B]">{item.year}</p>}
        </div>
      </button>

      {open && <VideoModal item={item} onClose={() => setOpen(false)} />}
    </>
  );
}
