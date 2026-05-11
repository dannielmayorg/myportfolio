'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import type { PortfolioContent, LongVideo, Reel, GraphicPiece, SiteSettings } from '@/types';

type Tab = 'settings' | 'videos' | 'reels' | 'graficas';
type StorageInfo = { bytes: number; objects: number } | null;

function formatBytes(b: number) {
  if (b < 1024) return `${b} B`;
  if (b < 1024 ** 2) return `${(b / 1024).toFixed(1)} KB`;
  if (b < 1024 ** 3) return `${(b / 1024 ** 2).toFixed(1)} MB`;
  return `${(b / 1024 ** 3).toFixed(2)} GB`;
}

function StorageBar({ storage }: { storage: StorageInfo }) {
  if (!storage) return null;
  const pct = Math.min((storage.bytes / (10 * 1024 ** 3)) * 100, 100);
  return (
    <div className="bg-white border border-[#e5e5e5] rounded-2xl p-5 mb-8">
      <div className="flex justify-between items-center mb-3">
        <span className="text-sm font-semibold text-[#0a0a0a]">Almacenamiento R2</span>
        <span className="text-xs text-[#6b6b6b]">{formatBytes(storage.bytes)} / 10 GB · {storage.objects} archivos</span>
      </div>
      <div className="h-2 bg-[#f1f1ef] rounded-full overflow-hidden">
        <div className="h-full bg-[#FF4619] rounded-full transition-all" style={{ width: `${pct}%` }} />
      </div>
      <p className="text-xs text-[#6b6b6b] mt-2">{pct.toFixed(1)}% utilizado</p>
    </div>
  );
}

async function uploadFile(file: File, key: string): Promise<string> {
  const form = new FormData();
  form.append('file', file);
  form.append('key', key);
  const res = await fetch('/api/admin/upload', { method: 'POST', body: form });
  if (!res.ok) throw new Error('Upload failed');
  return (await res.json()).publicUrl as string;
}

function nanoid() { return Math.random().toString(36).slice(2, 10); }

// ─── Shared styles ─────────────────────────────────────────────
const inputCls = 'w-full border border-[#e5e5e5] rounded-xl px-4 py-2.5 text-sm bg-white focus:outline-none focus:border-[#0a0a0a] transition-colors placeholder:text-[#c0c0c0]';
const btnPrimary = 'bg-[#0a0a0a] text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#FF4619] transition-colors disabled:opacity-40 disabled:cursor-not-allowed';
const btnSecondary = 'border border-[#e5e5e5] bg-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:border-[#0a0a0a] transition-colors';
const btnDanger = 'text-[#FF4619] text-xs font-semibold hover:underline';

function FileInput({ label, accept, onChange, uploading, multiple }: {
  label: string;
  accept: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  uploading?: boolean;
  multiple?: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <label className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#F7F6F0] border border-[#e5e5e5] rounded-xl text-xs font-medium text-[#6b6b6b] cursor-pointer hover:border-[#0a0a0a] hover:text-[#0a0a0a] transition-all">
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
          <path d="M6.5 1v8M2.5 5l4-4 4 4M1 11h11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        {label}
        <input type="file" accept={accept} onChange={onChange} multiple={multiple} className="hidden" />
      </label>
      {uploading && <span className="text-xs text-[#6b6b6b] animate-pulse">Subiendo...</span>}
    </div>
  );
}

// ─── Settings Form ──────────────────────────────────────────────
function SettingsForm({ settings, onSave }: { settings: SiteSettings; onSave: (s: SiteSettings) => void }) {
  const [heroTitle, setHeroTitle] = useState(settings.heroTitle);
  const [heroSubtitle, setHeroSubtitle] = useState(settings.heroSubtitle);
  const [heroImage, setHeroImage] = useState(settings.heroImage);
  const [heroTitleSize, setHeroTitleSize] = useState(settings.heroTitleSize ?? 6.5);
  const [uploading, setUploading] = useState(false);

  async function handleImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile(file, `portfolio/hero/${nanoid()}-${file.name}`);
      setHeroImage(url);
    } finally { setUploading(false); }
  }

  return (
    <div className="bg-white border border-[#e5e5e5] rounded-2xl p-6 space-y-5">
      <h3 className="text-base font-semibold text-[#0a0a0a]">Hero — apariencia del inicio</h3>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-[#6b6b6b] block">Frase principal (usa ↵ para salto de línea)</label>
        <textarea
          className={inputCls}
          rows={3}
          value={heroTitle}
          onChange={(e) => setHeroTitle(e.target.value)}
          placeholder={"Tu contenido,\ntu historia."}
        />
        <p className="text-[11px] text-[#c0c0c0]">Ejemplo: "Tu marca,\ntu historia."</p>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-[#6b6b6b] block">Subtítulo</label>
        <textarea className={inputCls} rows={2} value={heroSubtitle} onChange={(e) => setHeroSubtitle(e.target.value)} />
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <label className="text-xs font-medium text-[#6b6b6b]">Tamaño del título</label>
          <span className="text-xs font-semibold text-[#0a0a0a]">{heroTitleSize} rem</span>
        </div>
        <input
          type="range" min={3} max={10} step={0.5}
          value={heroTitleSize}
          onChange={(e) => setHeroTitleSize(Number(e.target.value))}
          className="w-full accent-[#FF4619]"
        />
        <div className="flex justify-between text-[10px] text-[#c0c0c0]">
          <span>Pequeño (3rem)</span><span>Grande (10rem)</span>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-medium text-[#6b6b6b] block">Foto de fondo del hero</label>
        {heroImage && (
          <div className="relative rounded-xl overflow-hidden aspect-video max-w-xs border border-[#e5e5e5]">
            <img src={heroImage} alt="hero bg" className="w-full h-full object-cover" />
            <button
              onClick={() => setHeroImage('')}
              className="absolute top-2 right-2 bg-black/60 text-white text-xs px-2.5 py-1 rounded-lg hover:bg-black/80 transition-colors"
            >
              Quitar
            </button>
          </div>
        )}
        <FileInput label="Seleccionar imagen" accept="image/*,video/*" onChange={handleImage} uploading={uploading} />
      </div>

      <div className="pt-1 border-t border-[#f1f1ef]">
        <button onClick={() => onSave({ heroTitle, heroSubtitle, heroImage, heroTitleSize })} className={btnPrimary}>
          Guardar configuración
        </button>
      </div>
    </div>
  );
}

// ─── Long Video Form ────────────────────────────────────────────
function LongVideoForm({ initial, onSave, onCancel }: { initial?: LongVideo; onSave: (v: LongVideo) => void; onCancel: () => void }) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [youtubeUrl, setYoutubeUrl] = useState(initial?.youtubeUrl ?? '');
  const [thumbnailGif, setThumbnailGif] = useState(initial?.thumbnailGif ?? '');
  const [year, setYear] = useState(initial?.year ?? '');
  const [uploading, setUploading] = useState(false);

  async function handleThumb(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try { setThumbnailGif(await uploadFile(file, `portfolio/thumbs/${nanoid()}-${file.name}`)); }
    finally { setUploading(false); }
  }

  return (
    <div className="space-y-4">
      <input className={inputCls} placeholder="Título" value={title} onChange={(e) => setTitle(e.target.value)} />
      <textarea className={inputCls} placeholder="Descripción" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
      <input className={inputCls} placeholder="URL de YouTube" value={youtubeUrl} onChange={(e) => setYoutubeUrl(e.target.value)} />
      <input className={inputCls} placeholder="Año (opcional)" value={year} onChange={(e) => setYear(e.target.value)} />
      <div className="space-y-2">
        <p className="text-xs font-medium text-[#6b6b6b]">Thumbnail / GIF <span className="text-[#c0c0c0] font-normal">(opcional)</span></p>
        {thumbnailGif && <img src={thumbnailGif} alt="thumb" className="h-20 rounded-xl mb-2 object-cover border border-[#e5e5e5]" />}
        <FileInput label="Seleccionar imagen" accept="image/*,.gif" onChange={handleThumb} uploading={uploading} />
      </div>
      <div className="flex gap-3 pt-2 border-t border-[#f1f1ef]">
        <button onClick={() => onSave({ id: initial?.id ?? nanoid(), title, description, youtubeUrl, thumbnailGif, year })} className={btnPrimary} disabled={!title || !youtubeUrl}>Guardar</button>
        <button onClick={onCancel} className={btnSecondary}>Cancelar</button>
      </div>
    </div>
  );
}

// ─── Reel Form ──────────────────────────────────────────────────
function ReelForm({ initial, onSave, onCancel }: { initial?: Reel; onSave: (r: Reel) => void; onCancel: () => void }) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [url, setUrl] = useState(initial?.url ?? '');
  const [platform, setPlatform] = useState<'youtube' | 'tiktok'>(initial?.platform ?? 'youtube');
  const [thumbnailGif, setThumbnailGif] = useState(initial?.thumbnailGif ?? '');
  const [year, setYear] = useState(initial?.year ?? '');
  const [uploading, setUploading] = useState(false);

  async function handleThumb(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try { setThumbnailGif(await uploadFile(file, `portfolio/thumbs/${nanoid()}-${file.name}`)); }
    finally { setUploading(false); }
  }

  return (
    <div className="space-y-4">
      <input className={inputCls} placeholder="Título" value={title} onChange={(e) => setTitle(e.target.value)} />
      <textarea className={inputCls} placeholder="Descripción" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
      <div className="flex gap-3">
        <select className={inputCls + ' flex-shrink-0 w-36'} value={platform} onChange={(e) => setPlatform(e.target.value as 'youtube' | 'tiktok')}>
          <option value="youtube">YouTube</option>
          <option value="tiktok">TikTok</option>
        </select>
        <input className={inputCls + ' flex-1'} placeholder="URL del video" value={url} onChange={(e) => setUrl(e.target.value)} />
      </div>
      <input className={inputCls} placeholder="Año (opcional)" value={year} onChange={(e) => setYear(e.target.value)} />
      <div className="space-y-2">
        <p className="text-xs font-medium text-[#6b6b6b]">Thumbnail / GIF <span className="text-[#c0c0c0] font-normal">(opcional)</span></p>
        {thumbnailGif && <img src={thumbnailGif} alt="thumb" className="h-20 rounded-xl mb-2 object-cover border border-[#e5e5e5]" />}
        <FileInput label="Seleccionar imagen" accept="image/*,.gif" onChange={handleThumb} uploading={uploading} />
      </div>
      <div className="flex gap-3 pt-2 border-t border-[#f1f1ef]">
        <button onClick={() => onSave({ id: initial?.id ?? nanoid(), title, description, url, platform, thumbnailGif, year })} className={btnPrimary} disabled={!title || !url}>Guardar</button>
        <button onClick={onCancel} className={btnSecondary}>Cancelar</button>
      </div>
    </div>
  );
}

// ─── Graphic Piece Form ─────────────────────────────────────────
function GraphicPieceForm({ initial, onSave, onCancel }: { initial?: GraphicPiece; onSave: (p: GraphicPiece) => void; onCancel: () => void }) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [coverImage, setCoverImage] = useState(initial?.coverImage ?? '');
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [year, setYear] = useState(initial?.year ?? '');
  const [uploading, setUploading] = useState(false);

  async function handleCover(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try { setCoverImage(await uploadFile(file, `portfolio/graficas/${nanoid()}-cover-${file.name}`)); }
    finally { setUploading(false); }
  }

  async function handleImages(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setUploading(true);
    try {
      const urls = await Promise.all(files.map(f => uploadFile(f, `portfolio/graficas/${nanoid()}-${f.name}`)));
      setImages(prev => [...prev, ...urls]);
    } finally { setUploading(false); }
  }

  return (
    <div className="space-y-4">
      <input className={inputCls} placeholder="Título del proyecto" value={title} onChange={(e) => setTitle(e.target.value)} />
      <textarea className={inputCls} placeholder="Descripción del proyecto" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
      <input className={inputCls} placeholder="Año (opcional)" value={year} onChange={(e) => setYear(e.target.value)} />
      <div className="space-y-2">
        <p className="text-xs font-medium text-[#6b6b6b]">Imagen de portada <span className="text-[#c0c0c0] font-normal">(opcional)</span></p>
        {coverImage && <img src={coverImage} alt="cover" className="h-20 rounded-xl object-cover border border-[#e5e5e5]" />}
        <FileInput label="Seleccionar portada" accept="image/*" onChange={handleCover} uploading={uploading} />
      </div>
      <div className="space-y-2">
        <p className="text-xs font-medium text-[#6b6b6b]">Imágenes del álbum (múltiple)</p>
        {images.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {images.map((img, i) => (
              <div key={i} className="relative group">
                <img src={img} alt="" className="h-16 w-16 rounded-lg object-cover border border-[#e5e5e5]" />
                <button
                  onClick={() => setImages(p => p.filter((_, j) => j !== i))}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-[#FF4619] text-white rounded-full text-[10px] hidden group-hover:flex items-center justify-center shadow-sm"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
        <FileInput label="Agregar imágenes" accept="image/*" onChange={handleImages} uploading={uploading} multiple />
      </div>
      <div className="flex gap-3 pt-2 border-t border-[#f1f1ef]">
        <button onClick={() => onSave({ id: initial?.id ?? nanoid(), title, description, coverImage, images, year })} className={btnPrimary} disabled={!title}>Guardar</button>
        <button onClick={onCancel} className={btnSecondary}>Cancelar</button>
      </div>
    </div>
  );
}

// ─── Main Dashboard ─────────────────────────────────────────────
export default function AdminDashboard({ initialContent }: { initialContent: PortfolioContent }) {
  const [content, setContent] = useState<PortfolioContent>(initialContent);
  const [tab, setTab] = useState<Tab>('settings');
  const [storage, setStorage] = useState<StorageInfo>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [addingVideo, setAddingVideo] = useState(false);
  const [addingReel, setAddingReel] = useState(false);
  const [addingPiece, setAddingPiece] = useState(false);
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const [editingReelId, setEditingReelId] = useState<string | null>(null);
  const [editingPieceId, setEditingPieceId] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetch('/api/admin/storage').then(r => r.json()).then(setStorage).catch(() => {});
  }, []);

  const saveContent = useCallback(async (c: PortfolioContent) => {
    setSaving(true);
    await fetch('/api/admin/content', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(c) });
    setSaving(false); setSaved(true); setTimeout(() => setSaved(false), 2000);
  }, []);

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
  }

  function saveSettings(s: SiteSettings) {
    const u = { ...content, settings: s };
    setContent(u); saveContent(u);
  }
  function addVideo(v: LongVideo) {
    const u = { ...content, longVideos: [...content.longVideos, v] };
    setContent(u); saveContent(u); setAddingVideo(false);
  }
  function updateVideo(v: LongVideo) {
    const u = { ...content, longVideos: content.longVideos.map(x => x.id === v.id ? v : x) };
    setContent(u); saveContent(u); setEditingVideoId(null);
  }
  function deleteVideo(id: string) {
    const u = { ...content, longVideos: content.longVideos.filter(x => x.id !== id) };
    setContent(u); saveContent(u);
  }
  function addReel(r: Reel) {
    const u = { ...content, reels: [...content.reels, r] };
    setContent(u); saveContent(u); setAddingReel(false);
  }
  function updateReel(r: Reel) {
    const u = { ...content, reels: content.reels.map(x => x.id === r.id ? r : x) };
    setContent(u); saveContent(u); setEditingReelId(null);
  }
  function deleteReel(id: string) {
    const u = { ...content, reels: content.reels.filter(x => x.id !== id) };
    setContent(u); saveContent(u);
  }
  function addPiece(p: GraphicPiece) {
    const u = { ...content, graphicPieces: [...content.graphicPieces, p] };
    setContent(u); saveContent(u); setAddingPiece(false);
  }
  function updatePiece(p: GraphicPiece) {
    const u = { ...content, graphicPieces: content.graphicPieces.map(x => x.id === p.id ? p : x) };
    setContent(u); saveContent(u); setEditingPieceId(null);
  }
  function deletePiece(id: string) {
    const u = { ...content, graphicPieces: content.graphicPieces.filter(x => x.id !== id) };
    setContent(u); saveContent(u);
  }

  const tabs: { key: Tab; label: string; badge?: string }[] = [
    { key: 'settings', label: 'Hero / Ajustes' },
    { key: 'videos', label: 'Videos', badge: String(content.longVideos.length) },
    { key: 'reels', label: 'Reels', badge: String(content.reels.length) },
    { key: 'graficas', label: 'Gráficas', badge: String(content.graphicPieces.length) },
  ];

  return (
    <div className="min-h-screen bg-[#F7F6F0]">
      {/* Admin nav */}
      <nav className="bg-white border-b border-[#e5e5e5] px-6 h-[60px] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <a href="/" className="font-bold text-sm tracking-tight">Daniel<span className="text-[#FF4619]">.</span></a>
          <span className="text-[#e5e5e5]">|</span>
          <span className="text-sm text-[#6b6b6b]">Admin</span>
        </div>
        <div className="flex items-center gap-5">
          {saving && <span className="text-xs text-[#6b6b6b]">Guardando...</span>}
          {saved && <span className="text-xs text-green-600 font-semibold">✓ Guardado</span>}
          <a href="/" target="_blank" className="text-xs text-[#6b6b6b] hover:text-[#0a0a0a] transition-colors">Ver sitio →</a>
          <button onClick={logout} className="text-xs text-[#FF4619] hover:underline font-medium">Salir</button>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <StorageBar storage={storage} />

        {/* Tabs */}
        <div className="flex gap-2 bg-white border border-[#e5e5e5] rounded-2xl p-1.5 mb-8 overflow-x-auto no-scrollbar">
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 whitespace-nowrap px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                tab === t.key
                  ? 'bg-[#0a0a0a] text-white'
                  : 'text-[#6b6b6b] hover:text-[#0a0a0a] hover:bg-[#f7f6f0]'
              }`}
            >
              {t.label}
              {t.badge !== undefined && (
                <span className={`ml-1.5 text-xs ${tab === t.key ? 'opacity-60' : 'opacity-40'}`}>({t.badge})</span>
              )}
            </button>
          ))}
        </div>

        {/* Settings */}
        {tab === 'settings' && (
          <SettingsForm settings={content.settings} onSave={saveSettings} />
        )}

        {/* Videos */}
        {tab === 'videos' && (
          <div className="space-y-4">
            {content.longVideos.map(video => (
              <div key={video.id} className="bg-white border border-[#e5e5e5] rounded-2xl p-5">
                {editingVideoId === video.id ? (
                  <LongVideoForm initial={video} onSave={updateVideo} onCancel={() => setEditingVideoId(null)} />
                ) : (
                  <div className="flex gap-4 items-start">
                    {video.thumbnailGif && <img src={video.thumbnailGif} alt="" className="w-24 h-14 rounded-lg object-cover flex-shrink-0 border border-[#e5e5e5]" />}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{video.title}</p>
                      <p className="text-xs text-[#6b6b6b] mt-1 line-clamp-1">{video.description}</p>
                      <p className="text-xs text-[#c0c0c0] mt-1 truncate">{video.youtubeUrl}</p>
                    </div>
                    <div className="flex gap-4 flex-shrink-0 pt-0.5">
                      <button onClick={() => setEditingVideoId(video.id)} className="text-xs text-[#6b6b6b] hover:text-[#0a0a0a] font-medium transition-colors">Editar</button>
                      <button onClick={() => deleteVideo(video.id)} className={btnDanger}>Eliminar</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {addingVideo ? (
              <div className="bg-white border border-[#e5e5e5] rounded-2xl p-5">
                <p className="text-sm font-semibold mb-4">Nuevo video largo</p>
                <LongVideoForm onSave={addVideo} onCancel={() => setAddingVideo(false)} />
              </div>
            ) : (
              <button onClick={() => setAddingVideo(true)} className="w-full py-4 border border-dashed border-[#e5e5e5] rounded-2xl text-sm text-[#6b6b6b] hover:border-[#0a0a0a] hover:text-[#0a0a0a] hover:bg-white transition-all">
                + Agregar video largo
              </button>
            )}
          </div>
        )}

        {/* Reels */}
        {tab === 'reels' && (
          <div className="space-y-4">
            {content.reels.map(reel => (
              <div key={reel.id} className="bg-white border border-[#e5e5e5] rounded-2xl p-5">
                {editingReelId === reel.id ? (
                  <ReelForm initial={reel} onSave={updateReel} onCancel={() => setEditingReelId(null)} />
                ) : (
                  <div className="flex gap-4 items-start">
                    {reel.thumbnailGif && <img src={reel.thumbnailGif} alt="" className="w-10 h-16 rounded-lg object-cover flex-shrink-0 border border-[#e5e5e5]" />}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-sm truncate">{reel.title}</p>
                        <span className={`text-[10px] px-2 py-0.5 rounded-md font-semibold ${reel.platform === 'tiktok' ? 'bg-black text-white' : 'bg-red-100 text-red-700'}`}>
                          {reel.platform === 'tiktok' ? 'TikTok' : 'YouTube'}
                        </span>
                      </div>
                      <p className="text-xs text-[#c0c0c0] mt-1 truncate">{reel.url}</p>
                    </div>
                    <div className="flex gap-4 flex-shrink-0 pt-0.5">
                      <button onClick={() => setEditingReelId(reel.id)} className="text-xs text-[#6b6b6b] hover:text-[#0a0a0a] font-medium transition-colors">Editar</button>
                      <button onClick={() => deleteReel(reel.id)} className={btnDanger}>Eliminar</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {addingReel ? (
              <div className="bg-white border border-[#e5e5e5] rounded-2xl p-5">
                <p className="text-sm font-semibold mb-4">Nuevo Reel</p>
                <ReelForm onSave={addReel} onCancel={() => setAddingReel(false)} />
              </div>
            ) : (
              <button onClick={() => setAddingReel(true)} className="w-full py-4 border border-dashed border-[#e5e5e5] rounded-2xl text-sm text-[#6b6b6b] hover:border-[#0a0a0a] hover:text-[#0a0a0a] hover:bg-white transition-all">
                + Agregar reel
              </button>
            )}
          </div>
        )}

        {/* Piezas gráficas */}
        {tab === 'graficas' && (
          <div className="space-y-4">
            {content.graphicPieces.map(piece => (
              <div key={piece.id} className="bg-white border border-[#e5e5e5] rounded-2xl p-5">
                {editingPieceId === piece.id ? (
                  <GraphicPieceForm initial={piece} onSave={updatePiece} onCancel={() => setEditingPieceId(null)} />
                ) : (
                  <div className="flex gap-4 items-start">
                    {piece.coverImage && <img src={piece.coverImage} alt="" className="w-20 h-20 rounded-xl object-cover flex-shrink-0 border border-[#e5e5e5]" />}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm">{piece.title}</p>
                      <p className="text-xs text-[#6b6b6b] mt-1 line-clamp-2">{piece.description}</p>
                      <p className="text-xs text-[#c0c0c0] mt-1.5">{piece.images.length + 1} imágenes</p>
                    </div>
                    <div className="flex gap-4 flex-shrink-0 pt-0.5">
                      <button onClick={() => setEditingPieceId(piece.id)} className="text-xs text-[#6b6b6b] hover:text-[#0a0a0a] font-medium transition-colors">Editar</button>
                      <button onClick={() => deletePiece(piece.id)} className={btnDanger}>Eliminar</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {addingPiece ? (
              <div className="bg-white border border-[#e5e5e5] rounded-2xl p-5">
                <p className="text-sm font-semibold mb-4">Nueva pieza gráfica</p>
                <GraphicPieceForm onSave={addPiece} onCancel={() => setAddingPiece(false)} />
              </div>
            ) : (
              <button onClick={() => setAddingPiece(true)} className="w-full py-4 border border-dashed border-[#e5e5e5] rounded-2xl text-sm text-[#6b6b6b] hover:border-[#0a0a0a] hover:text-[#0a0a0a] hover:bg-white transition-all">
                + Agregar pieza gráfica
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
