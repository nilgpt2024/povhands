import React, { createContext, useContext, useEffect, useState } from 'react';
import { fetchCategories, fetchPlatforms } from '@/api/config';
import type { Category, Platform } from '@/types';

// 本地兜底数据，防止网络失败时页面空白
const DEFAULT_CATEGORIES: Category[] = [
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

const DEFAULT_PLATFORMS: Platform[] = [
  { id: 'youtube', name: 'YouTube', icon: 'youtube' },
  { id: 'bilibili', name: '哔哩哔哩', icon: 'video-library' },
  { id: 'tiktok', name: 'TikTok', icon: 'music' },
  { id: 'other', name: '其他', icon: 'link' },
];

interface AppConfigContextValue {
  categories: Category[];
  platforms: Platform[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

const AppConfigContext = createContext<AppConfigContextValue>({
  categories: DEFAULT_CATEGORIES,
  platforms: DEFAULT_PLATFORMS,
  loading: false,
  error: null,
  refresh: () => {},
});

export function AppConfigProvider({ children }: { children: React.ReactNode }) {
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [platforms, setPlatforms] = useState<Platform[]>(DEFAULT_PLATFORMS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [cats, plats] = await Promise.all([fetchCategories(), fetchPlatforms()]);
      if (cats.length > 0) setCategories(cats);
      if (plats.length > 0) setPlatforms(plats);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <AppConfigContext.Provider value={{ categories, platforms, loading, error, refresh: load }}>
      {children}
    </AppConfigContext.Provider>
  );
}

export function useAppConfig() {
  return useContext(AppConfigContext);
}
