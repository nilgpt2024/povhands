export interface Category {
  name: string;
  slug: string;
  icon: string;
  count: number;
  description: string;
}

export const CATEGORIES: Category[] = [
  { name: '精细操作', slug: 'fine-manipulation', icon: '🤏', count: 2340, description: '精密的手部操作任务' },
  { name: '工具使用', slug: 'tool-use', icon: '🔧', count: 3560, description: '各类工具的使用方法' },
  { name: '物体抓取', slug: 'grasping', icon: '✋', count: 1890, description: '不同物体的抓取方式' },
  { name: '液体操作', slug: 'liquid-manipulation', icon: '💧', count: 980, description: '倒注、搅拌等液体操作' },
  { name: '烹饪操作', slug: 'cooking', icon: '🍳', count: 4120, description: '厨房中的双手操作' },
  { name: '电子装配', slug: 'electronics', icon: '💻', count: 1560, description: '电路板焊接、电子组装' },
  { name: '家居维修', slug: 'home-repair', icon: '🏠', count: 2890, description: '家庭维修与DIY' },
  { name: '医疗操作', slug: 'medical', icon: '⚕️', count: 340, description: '医疗护理操作' },
  { name: '艺术创作', slug: 'art', icon: '🎨', count: 1670, description: '手工艺术创作' },
  { name: '清洁打扫', slug: 'cleaning', icon: '🧹', count: 890, description: '清洁与整理操作' },
  { name: '农业操作', slug: 'agriculture', icon: '🌾', count: 560, description: '农业生产相关操作' },
  { name: '包装拆包', slug: 'packaging', icon: '📦', count: 1230, description: '包装与拆箱操作' },
];

export function getCategoryBySlug(slug: string): Category | undefined {
  return CATEGORIES.find(c => c.slug === slug);
}
