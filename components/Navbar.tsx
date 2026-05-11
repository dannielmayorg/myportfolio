'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useTab, type Tab } from '@/contexts/TabContext';

const TABS: { key: Tab; label: string }[] = [
  { key: 'videos', label: 'Videos' },
  { key: 'reels', label: 'Reels' },
  { key: 'graficas', label: 'Gráficas' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { tab, setTab } = useTab();

  function handleTab(key: Tab) {
    setTab(key);
    setMenuOpen(false);
    document.getElementById('content')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-black/[0.07]">
      <div className="container-page flex items-center justify-between h-[60px] gap-4">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="w-7 h-7 bg-[#0A0A0A] rounded-lg flex items-center justify-center shrink-0">
            <span className="text-white text-[11px] font-black tracking-tight">DM</span>
          </span>
          <span className="text-sm font-semibold text-[#0A0A0A] tracking-tight hidden sm:block">
            Daniel Mayorga
          </span>
        </Link>

        {/* Center tabs — desktop */}
        <nav className="hidden md:flex items-center gap-2">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => handleTab(t.key)}
              style={{ fontSize: '14px', padding: '9px 18px', letterSpacing: '0.01em' }}
            className={`rounded-full font-semibold transition-all duration-150 ${
                tab === t.key
                  ? 'bg-[#0A0A0A] text-white'
                  : 'text-[#6B6B6B] hover:bg-[#F1F0EC] hover:text-[#0A0A0A]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {/* Right: CTA + mobile menu */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="https://wa.me/57302238953"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-white bg-[#FF4619] rounded-full hover:bg-[#e03d12] transition-colors hidden sm:block"
            style={{ fontSize: '15px', padding: '10px 20px', letterSpacing: '0.01em' }}
          >
            Contactar
          </a>
          <button
            className="md:hidden w-8 h-8 flex flex-col items-center justify-center gap-[5px]"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menú"
          >
            <span className={`w-5 h-[1.5px] bg-[#0A0A0A] transition-all ${menuOpen ? 'rotate-45 translate-y-[6.5px]' : ''}`} />
            <span className={`w-5 h-[1.5px] bg-[#0A0A0A] transition-all ${menuOpen ? 'opacity-0' : ''}`} />
            <span className={`w-5 h-[1.5px] bg-[#0A0A0A] transition-all ${menuOpen ? '-rotate-45 -translate-y-[6.5px]' : ''}`} />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-black/[0.07] px-4 pb-4 pt-2">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => handleTab(t.key)}
              style={{ fontSize: '14px', padding: '11px 18px', letterSpacing: '0.01em' }}
              className={`w-full text-left rounded-full font-semibold transition-all ${
                tab === t.key ? 'bg-[#0A0A0A] text-white' : 'text-[#6B6B6B] hover:bg-[#F1F0EC] hover:text-[#0A0A0A]'
              }`}
            >
              {t.label}
            </button>
          ))}
          <a
            href="https://wa.me/57302238953"
            target="_blank"
            rel="noopener noreferrer"
            className="block mt-2 text-center font-semibold text-white bg-[#FF4619] rounded-full"
            style={{ fontSize: '15px', padding: '12px 24px', letterSpacing: '0.01em' }}
          >
            Contactar
          </a>
        </div>
      )}
    </header>
  );
}
