import type { SiteSettings } from '@/types';

export default function Hero({ settings }: { settings: SiteSettings }) {
  const lines = settings.heroTitle.split('\n');
  const hasPhoto = Boolean(settings.heroImage);

  if (hasPhoto) {
    return (
      <section
        className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden"
        style={{ paddingTop: '60px' }}
      >
        {/* Background photo — inline style avoids Safari gradient bugs */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url(${settings.heroImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        {/* Overlay */}
        <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.55)' }} />

        {/* Content */}
        <div className="relative z-10 container-page text-center py-32">
          <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase text-white/60 mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF4619]" />
            Portafolio — Daniel Mayorga
          </p>
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] font-black tracking-[-0.04em] leading-[1.04] text-white mb-6">
            {lines.map((line, i) => <span key={i} className="block">{line}</span>)}
          </h1>
          <p className="text-base sm:text-lg text-white/60 max-w-md mx-auto leading-relaxed mb-10">
            {settings.heroSubtitle}
          </p>
          <a
            href="#content"
            className="inline-flex items-center gap-2 bg-white text-[#0A0A0A] font-semibold rounded-full hover:bg-[#FF4619] hover:text-white transition-all duration-200"
          style={{ fontSize: '15px', padding: '14px 28px', letterSpacing: '0.01em' }}
          >
            Ver trabajo →
          </a>
        </div>

        {/* Scroll arrow */}
        <a
          href="#content"
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 w-10 h-10 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-md transition-all hover:scale-110"
          aria-label="Ver contenido"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 3v10M3 9l5 5 5-5" stroke="#0A0A0A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </section>
    );
  }

  /* ── Notion-style hero (no background photo) ── */
  return (
    <section
      className="min-h-[88vh] flex flex-col items-center justify-center bg-[#F7F6F0]"
      style={{ paddingTop: '60px' }}
    >
      <div className="container-page text-center py-24">
        <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] uppercase text-[#6B6B6B] mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-[#FF4619]" />
          Portafolio — Daniel Mayorga
        </p>
        <h1 className="font-black text-[#0A0A0A] mb-6"
          style={{ fontSize: `clamp(3.2rem, 8vw, ${settings.heroTitleSize ?? 6.5}rem)`, letterSpacing: '-0.04em', lineHeight: '1.04' }}
        >
          {lines.map((line, i) => <span key={i} className="block">{line}</span>)}
        </h1>
        <p style={{ fontSize: '1.1rem', color: '#6B6B6B', maxWidth: '30rem', margin: '0 auto 2.5rem', lineHeight: '1.65', textAlign: 'center' }}>
          {settings.heroSubtitle}
        </p>
        <a
          href="#content"
          className="inline-flex items-center gap-2 bg-[#0A0A0A] text-white font-semibold rounded-full hover:bg-[#FF4619] transition-colors duration-200"
          style={{ fontSize: '15px', padding: '14px 28px', letterSpacing: '0.01em' }}
        >
          Ver trabajo →
        </a>
      </div>
    </section>
  );
}
