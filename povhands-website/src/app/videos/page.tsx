'use client';

import { useState, useMemo, Suspense, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { fetchVideos } from '@/lib/api';
import {
  Search,
  SlidersHorizontal,
  X,
  Video as VideoIcon,
  TrendingUp,
  Award,
  Clock,
  Filter,
} from 'lucide-react';
import VideoGrid from '@/components/video/VideoGrid';
import { VIDEOS, CATEGORIES, type Video } from '@/data/data';

const PLATFORMS = [
  { value: 'youtube', label: 'YouTube' },
  { value: 'bilibili', label: 'B站' },
  { value: 'tiktok', label: 'TikTok' },
];

const SORT_OPTIONS = [
  { value: 'latest', label: '最新', icon: Clock },
  { value: 'popular', label: '最热', icon: TrendingUp },
  { value: 'quality', label: '质量最高', icon: Award },
];

function VideosContent() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  const initialCategory = searchParams.get('category') || '';
  const initialPlatform = searchParams.get('platform') || '';
  const initialSort = searchParams.get('sort') || 'latest';

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(
    initialPlatform ? [initialPlatform] : []
  );
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    initialCategory ? [initialCategory] : []
  );
  const [qualityMin, setQualityMin] = useState(0);
  const [aiReadyOnly, setAiReadyOnly] = useState(false);
  const [sort, setSort] = useState(initialSort);
  const [showFilters, setShowFilters] = useState(true);
  const [videos, setVideos] = useState<Video[]>(VIDEOS);
  const [videosLoading, setVideosLoading] = useState(true);
  const [videosError, setVideosError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setVideosLoading(true);
    fetchVideos()
      .then(data => {
        if (!cancelled) {
          setVideos(data.length > 0 ? data : VIDEOS);
          setVideosError(null);
        }
      })
      .catch(err => {
        if (!cancelled) {
          setVideosError(String(err));
          setVideos(VIDEOS);
        }
      })
      .finally(() => {
        if (!cancelled) setVideosLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const topCategories = CATEGORIES.slice(0, 6);

  function togglePlatform(platform: string) {
    setSelectedPlatforms(prev =>
      prev.includes(platform)
        ? prev.filter(p => p !== platform)
        : [...prev, platform]
    );
  }

  function toggleCategory(slug: string) {
    setSelectedCategories(prev =>
      prev.includes(slug)
        ? prev.filter(c => c !== slug)
        : [...prev, slug]
    );
  }

  function clearAllFilters() {
    setSearchQuery('');
    setSelectedPlatforms([]);
    setSelectedCategories([]);
    setQualityMin(0);
    setAiReadyOnly(false);
  }

  const filteredVideos = useMemo(() => {
    let result = [...videos];

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        v =>
          v.title.toLowerCase().includes(q) ||
          v.description.toLowerCase().includes(q) ||
          v.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    // Platform filter
    if (selectedPlatforms.length > 0) {
      result = result.filter(v =>
        selectedPlatforms.includes(v.sourcePlatform)
      );
    }

    // Category filter
    if (selectedCategories.length > 0) {
      result = result.filter(v =>
        selectedCategories.includes(v.categorySlug)
      );
    }

    // Quality score filter
    if (qualityMin > 0) {
      result = result.filter(v => v.qualityScore >= qualityMin);
    }

    // AI readiness filter
    if (aiReadyOnly) {
      result = result.filter(v => v.aiReadinessLevel >= 3);
    }

    // Sort
    switch (sort) {
      case 'latest':
        result.sort(
          (a, b) =>
            new Date(b.submittedAt).getTime() -
            new Date(a.submittedAt).getTime()
        );
        break;
      case 'popular':
        result.sort((a, b) => b.viewCount - a.viewCount);
        break;
      case 'quality':
        result.sort((a, b) => b.qualityScore - a.qualityScore);
        break;
    }

    return result;
  }, [videos, searchQuery, selectedPlatforms, selectedCategories, qualityMin, aiReadyOnly, sort]);

  const hasActiveFilters =
    searchQuery ||
    selectedPlatforms.length > 0 ||
    selectedCategories.length > 0 ||
    qualityMin > 0 ||
    aiReadyOnly;

  return (
    <div className="min-h-screen">
      {/* Top search bar */}
      <div className="bg-pov-bg-secondary/80 backdrop-blur-xl border-b border-pov-border sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-2xl">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="搜索视频标题、描述、标签..."
                className="w-full pl-12 pr-10 py-3 border border-pov-border rounded-xl focus:border-pov-accent focus:ring-2 focus:ring-pov-accent/20 outline-none transition-all text-sm bg-pov-card text-white placeholder-gray-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                showFilters || hasActiveFilters
                  ? 'border-pov-accent bg-pov-accent/10 text-pov-accent'
                  : 'border-pov-border text-gray-400 hover:border-pov-accent/40 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              筛选
              {hasActiveFilters && (
                <span className="w-5 h-5 bg-pov-accent text-pov-bg text-xs rounded-full flex items-center justify-center">
                  {selectedPlatforms.length +
                    selectedCategories.length +
                    (qualityMin > 0 ? 1 : 0) +
                    (aiReadyOnly ? 1 : 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-8">
          {/* Sidebar filters */}
          {showFilters && (
            <aside className="w-64 shrink-0 hidden lg:block">
              <div className="bg-pov-card rounded-2xl border border-pov-border p-5 space-y-6 sticky top-24">
                {/* Platform filter */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-300 mb-3">来源平台</h3>
                  <div className="space-y-2">
                    {PLATFORMS.map(p => (
                      <label
                        key={p.value}
                        className="flex items-center gap-2.5 cursor-pointer group"
                      >
                        <input
                          type="checkbox"
                          checked={selectedPlatforms.includes(p.value)}
                          onChange={() => togglePlatform(p.value)}
                          className="w-4 h-4 rounded border-pov-border bg-pov-bg text-pov-accent focus:ring-pov-accent"
                        />
                        <span className="text-sm text-gray-400 group-hover:text-white transition-colors">
                          {p.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Category filter */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-300 mb-3">分类</h3>
                  <div className="space-y-2">
                    {topCategories.map(cat => (
                      <label
                        key={cat.slug}
                        className="flex items-center gap-2.5 cursor-pointer group"
                      >
                        <input
                          type="checkbox"
                          checked={selectedCategories.includes(cat.slug)}
                          onChange={() => toggleCategory(cat.slug)}
                          className="w-4 h-4 rounded border-pov-border bg-pov-bg text-pov-accent focus:ring-pov-accent"
                        />
                        <span className="text-sm text-gray-400 group-hover:text-white transition-colors">
                          <span className="mr-1">{cat.icon}</span>
                          {cat.name}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Quality range slider */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-300 mb-3">
                    质量分数 &ge; {qualityMin}
                  </h3>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={qualityMin}
                    onChange={e => setQualityMin(Number(e.target.value))}
                    className="w-full h-2 bg-pov-border rounded-lg appearance-none cursor-pointer accent-pov-accent"
                  />
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>0</span>
                    <span>100</span>
                  </div>
                </div>

                {/* AI readiness filter */}
                <div>
                  <label className="flex items-center gap-2.5 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={aiReadyOnly}
                      onChange={e => setAiReadyOnly(e.target.checked)}
                      className="w-4 h-4 rounded border-pov-border bg-pov-bg text-pov-accent focus:ring-pov-accent"
                    />
                    <span className="text-sm text-gray-400 group-hover:text-white transition-colors">
                      仅显示 AI 就绪视频
                    </span>
                  </label>
                  <p className="text-xs text-gray-500 mt-1 ml-6">
                    AI 就绪度 &ge; 3 的视频
                  </p>
                </div>

                {/* Clear filters */}
                {hasActiveFilters && (
                  <button
                    onClick={clearAllFilters}
                    className="flex items-center gap-1.5 text-sm text-pov-red hover:text-red-400 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    清除所有筛选
                  </button>
                )}
              </div>
            </aside>
          )}

          {/* Main content */}
          <main className="flex-1 min-w-0">
            {/* Sort bar + results count */}
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <VideoIcon className="w-4 h-4 text-pov-accent" />
                <span>
                  找到 <strong className="text-white">{filteredVideos.length}</strong> 个视频
                </span>
              </div>

              {/* Sort buttons */}
              <div className="flex items-center bg-pov-card border border-pov-border rounded-lg p-0.5">
                {SORT_OPTIONS.map(opt => {
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.value}
                      onClick={() => setSort(opt.value)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer
                        ${sort === opt.value
                          ? 'bg-pov-accent text-pov-bg shadow-sm'
                          : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active filter tags */}
            {hasActiveFilters && (
              <div className="flex flex-wrap gap-2 mb-5">
                {searchQuery && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-pov-accent/10 text-pov-accent text-xs rounded-full border border-pov-accent/20">
                    搜索: {searchQuery}
                    <button onClick={() => setSearchQuery('')} className="hover:text-white cursor-pointer">&times;</button>
                  </span>
                )}
                {selectedPlatforms.map(p => (
                  <span key={p} className="inline-flex items-center gap-1 px-2.5 py-1 bg-pov-accent/10 text-pov-accent text-xs rounded-full border border-pov-accent/20">
                    {PLATFORMS.find(pl => pl.value === p)?.label}
                    <button onClick={() => togglePlatform(p)} className="hover:text-white cursor-pointer">&times;</button>
                  </span>
                ))}
                {selectedCategories.map(c => {
                  const cat = CATEGORIES.find(ca => ca.slug === c);
                  return (
                    <span key={c} className="inline-flex items-center gap-1 px-2.5 py-1 bg-pov-accent/10 text-pov-accent text-xs rounded-full border border-pov-accent/20">
                      {cat?.icon} {cat?.name}
                      <button onClick={() => toggleCategory(c)} className="hover:text-white cursor-pointer">&times;</button>
                    </span>
                  );
                })}
                {qualityMin > 0 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-pov-accent/10 text-pov-accent text-xs rounded-full border border-pov-accent/20">
                    质量 &ge; {qualityMin}
                    <button onClick={() => setQualityMin(0)} className="hover:text-white cursor-pointer">&times;</button>
                  </span>
                )}
                {aiReadyOnly && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-pov-green/10 text-pov-green text-xs rounded-full border border-pov-green/20">
                    AI就绪
                    <button onClick={() => setAiReadyOnly(false)} className="hover:text-white cursor-pointer">&times;</button>
                  </span>
                )}
              </div>
            )}

            {/* Results grid or empty state */}
            {videosLoading && (
              <div className="text-center py-20 text-gray-400">加载视频中...</div>
            )}
            {!videosLoading && (
              filteredVideos.length > 0 ? (
                <VideoGrid videos={filteredVideos as unknown as Video[]} columns={4} />
              ) : (
                <div className="text-center py-20">
                  <Filter className="w-16 h-16 text-pov-border mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-300 mb-2">没有找到匹配的视频</h3>
                  <p className="text-sm text-gray-500 mb-4">
                    尝试调整筛选条件或搜索关键词
                  </p>
                  <button
                    onClick={clearAllFilters}
                    className="px-5 py-2 bg-pov-accent text-pov-bg text-sm rounded-lg hover:bg-pov-accent/90 transition-colors cursor-pointer font-semibold"
                  >
                    清除所有筛选
                  </button>
                </div>
              )
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default function VideosPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-gray-400">加载中...</div>}>
      <VideosContent />
    </Suspense>
  );
}