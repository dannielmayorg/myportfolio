import { GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { r2, BUCKET, PUBLIC_URL } from './r2';
import type { PortfolioContent } from '@/types';

const CONTENT_KEY = 'portfolio-content.json';

const defaultContent: PortfolioContent = {
  settings: {
    heroImage: '',
    heroTitle: 'Tu contenido,\ntu historia.',
    heroSubtitle: 'Producción de videos, reels y piezas gráficas que conectan marcas con personas reales.',
  },
  longVideos: [],
  reels: [],
  graphicPieces: [],
};

export async function getContent(): Promise<PortfolioContent> {
  try {
    const res = await r2.send(new GetObjectCommand({ Bucket: BUCKET, Key: CONTENT_KEY }));
    const body = await res.Body?.transformToString();
    if (!body) return defaultContent;
    const parsed = JSON.parse(body) as PortfolioContent;
    // merge defaults for settings if missing (backwards compat)
    return { ...defaultContent, ...parsed, settings: { ...defaultContent.settings, ...parsed.settings } };
  } catch {
    return defaultContent;
  }
}

export async function putContent(content: PortfolioContent): Promise<void> {
  await r2.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: CONTENT_KEY,
      Body: JSON.stringify(content),
      ContentType: 'application/json',
    })
  );
}

export function r2Url(key: string): string {
  return `${PUBLIC_URL}/${key}`;
}
