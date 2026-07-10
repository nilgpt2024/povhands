import type { Env } from './_utils';
import { jsonResponse, errorResponse } from './_utils';

const PLATFORMS = [
  { id: 'youtube', name: 'YouTube', icon: 'youtube' },
  { id: 'bilibili', name: '哔哩哔哩', icon: 'video-library' },
  { id: 'tiktok', name: 'TikTok', icon: 'music' },
  { id: 'other', name: '其他', icon: 'link' },
];

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request } = context;

  if (request.method === 'OPTIONS') {
    return jsonResponse(null, 204);
  }

  if (request.method === 'GET') {
    return jsonResponse({ platforms: PLATFORMS });
  }

  return errorResponse('Method not allowed', 405);
};
