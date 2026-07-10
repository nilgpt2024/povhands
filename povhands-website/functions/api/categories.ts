import type { Env } from './_utils';
import { jsonResponse, errorResponse } from './_utils';

const CATEGORIES = [
  { id: 'fine-manipulation', name: '精细操作', slug: 'fine-manipulation', icon: '🤏' },
  { id: 'tool-use', name: '工具使用', slug: 'tool-use', icon: '🔧' },
  { id: 'grasping', name: '物体抓取', slug: 'grasping', icon: '✋' },
  { id: 'liquid-manipulation', name: '液体操作', slug: 'liquid-manipulation', icon: '💧' },
  { id: 'cooking', name: '烹饪操作', slug: 'cooking', icon: '🍳' },
  { id: 'electronics', name: '电子装配', slug: 'electronics', icon: '💻' },
  { id: 'home-repair', name: '家居维修', slug: 'home-repair', icon: '🏠' },
  { id: 'medical', name: '医疗操作', slug: 'medical', icon: '⚕️' },
  { id: 'art', name: '艺术创作', slug: 'art', icon: '🎨' },
  { id: 'cleaning', name: '清洁打扫', slug: 'cleaning', icon: '🧹' },
  { id: 'agriculture', name: '农业操作', slug: 'agriculture', icon: '🌾' },
  { id: 'packaging', name: '包装拆包', slug: 'packaging', icon: '📦' },
];

export const onRequest: PagesFunction<Env> = async (context) => {
  const { request } = context;

  if (request.method === 'OPTIONS') {
    return jsonResponse(null, 204);
  }

  if (request.method === 'GET') {
    return jsonResponse({ categories: CATEGORIES });
  }

  return errorResponse('Method not allowed', 405);
};
