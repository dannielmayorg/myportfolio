export interface LongVideo {
  id: string;
  title: string;
  description: string;
  youtubeUrl: string;
  thumbnailGif: string;
  year?: string;
  tags?: string[];
}

export interface Reel {
  id: string;
  title: string;
  description: string;
  url: string;
  platform: 'youtube' | 'tiktok';
  thumbnailGif: string;
  year?: string;
}

export interface GraphicPiece {
  id: string;
  title: string;
  description: string;
  coverImage: string;
  images: string[];
  year?: string;
  tags?: string[];
}

export interface SiteSettings {
  heroImage: string;
  heroTitle: string;
  heroSubtitle: string;
  heroTitleSize?: number;
}

export interface PortfolioContent {
  settings: SiteSettings;
  longVideos: LongVideo[];
  reels: Reel[];
  graphicPieces: GraphicPiece[];
}
