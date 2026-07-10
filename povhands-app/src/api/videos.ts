import { API_BASE_URL } from '@/config';
import type { AnnotationData, VideoItem } from '@/types';
import { normalizePlatform } from '@/utils/platform';

/** Website API 实际返回的视频数据（snake_case 字段已映射为 camelCase） */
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
  /** 后端以 JSON 字符串形式返回 */
  qualityBreakdown?: string;
  status: string;
  submittedAt: string;
  createdAt: string;
  /** 后端以 JSON 字符串形式返回 */
  annotationData?: string;
}

export interface SubmitVideoPayload {
  id: string;
  videoUrl: string;
  platform: string;
  category?: string;
  operationType?: string;
  title?: string;
  description?: string;
  duration: number;
  qualityScore: number;
  qualityBreakdown: Record<string, number>;
  submittedAt: string;
  createdAt: string;
  annotationData: AnnotationData;
}

export interface ApiListResponse {
  videos: ApiVideo[];
}

export interface ApiDetailResponse {
  video: ApiVideo;
}

function safeJsonParse<T>(raw: string | undefined | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/** 仅把标注数据里 Website 需要的部分提交，避免冗余过大 */
export function buildAnnotationPayload(data: AnnotationData): AnnotationData {
  return {
    version: data.version,
    videoId: data.videoId,
    duration: data.duration,
    createdAt: data.createdAt,
    frames: data.frames,
    operations: data.operations,
    qualityScore: data.qualityScore,
    qualityBreakdown: data.qualityBreakdown,
    videoUrl: data.videoUrl,
    platform: data.platform,
    category: data.category,
    operationType: data.operationType,
    title: data.title,
    description: data.description,
    status: data.status,
    submittedAt: data.submittedAt,
    // 不提交本地路径和缩略图路径
    videoPath: '',
    thumbnailPath: '',
  };
}

/** 把 Website API 返回的视频转换为 App 内部 VideoItem */
export function apiVideoToVideoItem(row: ApiVideo): VideoItem {
  const platform = normalizePlatform(row.platform, row.videoUrl);
  const annotation = safeJsonParse<Partial<AnnotationData>>(row.annotationData, {});
  const breakdown = safeJsonParse<Record<string, number>>(row.qualityBreakdown, {});

  return {
    version: annotation.version || '1.0',
    videoId: row.id,
    videoPath: '',
    thumbnailPath: '',
    duration: row.duration || 0,
    createdAt: row.createdAt,
    frames: annotation.frames || [],
    operations: annotation.operations || [],
    qualityScore: Math.round(row.qualityScore || 0),
    qualityBreakdown: {
      handVisibility: breakdown.handVisibility ?? 0,
      stability: breakdown.stability ?? 0,
      completeness: breakdown.completeness ?? 0,
      lighting: breakdown.lighting ?? 0,
      composition: breakdown.composition ?? 0,
    },
    videoUrl: row.videoUrl,
    platform,
    category: row.category,
    operationType: row.operationType,
    title: row.title,
    description: row.description,
    status: row.status === 'submitted' ? 'submitted' : 'draft',
    submittedAt: row.submittedAt,
  };
}

export async function submitVideo(payload: SubmitVideoPayload): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/videos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...payload,
      platform: normalizePlatform(payload.platform, payload.videoUrl),
      annotationData: buildAnnotationPayload(payload.annotationData),
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }
}

export async function listVideos(category?: string): Promise<VideoItem[]> {
  const url = new URL(`${API_BASE_URL}/api/videos`);
  if (category) {
    url.searchParams.set('category', category);
  }

  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error(`Failed to list videos: ${response.status}`);
  }

  const data = (await response.json()) as ApiListResponse;
  return (data.videos || []).map(apiVideoToVideoItem);
}

export async function getVideo(id: string): Promise<VideoItem> {
  const response = await fetch(`${API_BASE_URL}/api/videos/${id}`);
  if (!response.ok) {
    throw new Error(`Failed to get video: ${response.status}`);
  }

  const data = (await response.json()) as ApiDetailResponse;
  return apiVideoToVideoItem(data.video);
}

/** 检查后端 API 是否可用 */
export async function checkApiHealth(): Promise<{ ok: boolean; latency: number }> {
  const start = Date.now();
  try {
    const response = await fetch(`${API_BASE_URL}/api/videos?limit=1`, { method: 'GET' });
    return { ok: response.ok, latency: Date.now() - start };
  } catch (error) {
    return { ok: false, latency: Date.now() - start };
  }
}
