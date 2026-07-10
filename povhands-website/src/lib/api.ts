import type { Video } from '@/data/videos';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || '';

export interface ApiVideo {
  id: string;
  videoUrl: string;
  platform: string;
  category?: string;
  operationType?: string;
  title?: string;
  description?: string;
  duration: number;
  qualityScore?: number;
  qualityBreakdown?: string;
  annotationData: string;
  submittedAt: string;
  createdAt: string;
}

function parseQualityBreakdown(raw: string | undefined | null): Record<string, number> {
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Record<string, number>;
  } catch {
    return {};
  }
}

function parseAnnotationData(raw: string | undefined | null): { frames?: unknown[]; operations?: unknown[] } {
  if (!raw) return {};
  try {
    return JSON.parse(raw) as { frames?: unknown[]; operations?: unknown[] };
  } catch {
    return {};
  }
}

function platformFromUrl(url: string): 'youtube' | 'bilibili' | 'tiktok' {
  if (url.includes('bilibili.com')) return 'bilibili';
  if (url.includes('tiktok.com') || url.includes('douyin.com')) return 'tiktok';
  return 'youtube';
}

function extractVideoId(url: string): string {
  try {
    const u = new URL(url);
    if (url.includes('youtube.com')) return u.searchParams.get('v') || url;
    if (url.includes('bilibili.com')) {
      const m = url.match(/BV[\w]+/);
      return m ? m[0] : url;
    }
    if (url.includes('tiktok.com')) {
      const m = url.match(/video\/(\d+)/);
      return m ? m[1] : url;
    }
    return url;
  } catch {
    return url;
  }
}

export function apiVideoToVideo(row: ApiVideo): Video {
  const breakdown = parseQualityBreakdown(row.qualityBreakdown);
  const annotation = parseAnnotationData(row.annotationData);
  const platform = platformFromUrl(row.videoUrl);
  const title = row.title || '未命名视频';
  const category = row.category || '未分类';

  return {
    id: row.id,
    title,
    description: row.description || '',
    thumbnailUrl: `https://picsum.photos/seed/${row.id}/640/360`,
    sourceUrl: row.videoUrl,
    sourcePlatform: platform,
    sourceVideoId: extractVideoId(row.videoUrl),
    duration: row.duration || 0,
    category,
    categorySlug: category,
    operationTypes: row.operationType ? [row.operationType] : [],
    toolsUsed: [],
    difficulty: 3,
    qualityScore: Math.round(row.qualityScore || 0),
    handVisibility: breakdown.handVisibility || 0,
    stability: breakdown.stability || 0,
    completeness: 0,
    lighting: breakdown.lighting || 0,
    composition: breakdown.composition || 0,
    aiReadinessLevel: 0,
    isAppRecorded: true,
    hasAnnotationData: Boolean(annotation.frames && annotation.frames.length > 0),
    annotationSummary: annotation.frames
      ? `已标注 ${annotation.frames.length} 帧手部关键点数据`
      : undefined,
    viewCount: 0,
    likeCount: 0,
    tags: [category, row.operationType].filter(Boolean) as string[],
    submittedAt: row.submittedAt,
  };
}

export async function fetchVideos(category?: string): Promise<Video[]> {
  const url = new URL(`${API_BASE}/api/videos`, typeof window !== 'undefined' ? window.location.origin : 'https://pov.suipce.com');
  if (category) url.searchParams.set('category', category);
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error('Failed to fetch videos');
  const data = (await res.json()) as { videos: ApiVideo[] };
  return (data.videos || []).map(apiVideoToVideo);
}

export async function fetchVideo(id: string): Promise<Video | null> {
  const url = new URL(`${API_BASE}/api/videos/${id}`, typeof window !== 'undefined' ? window.location.origin : 'https://pov.suipce.com');
  const res = await fetch(url.toString());
  if (res.status === 404) return null;
  if (!res.ok) throw new Error('Failed to fetch video');
  const data = (await res.json()) as { video: ApiVideo };
  return apiVideoToVideo(data.video);
}
