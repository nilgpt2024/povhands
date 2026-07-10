import type { PlatformId } from '@/data';

/** App 内部平台 ID 与 Website/URL 识别的平台统一映射 */
export const PLATFORM_MAP: Record<PlatformId, string> = {
  youtube: 'youtube',
  bilibili: 'bilibili',
  tiktok: 'tiktok',
  other: 'other',
};

/** 根据视频链接推断平台，作为提交时的兜底 */
export function inferPlatformFromUrl(url: string): PlatformId | 'other' {
  const lower = url.toLowerCase();
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'youtube';
  if (lower.includes('bilibili.com') || lower.includes('b23.tv')) return 'bilibili';
  if (lower.includes('tiktok.com') || lower.includes('douyin.com')) return 'tiktok';
  return 'other';
}

/** 把 App 内部 platform 值转换为后端/Website 期望的值 */
export function normalizePlatform(platform: string, url?: string): string {
  const mapped = PLATFORM_MAP[platform as PlatformId];
  if (mapped && mapped !== 'other') return mapped;
  if (url) {
    const inferred = inferPlatformFromUrl(url);
    if (inferred !== 'other') return inferred;
  }
  return mapped ?? 'other';
}
