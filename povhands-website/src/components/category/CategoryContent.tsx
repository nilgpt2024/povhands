'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  FolderOpen,
  Video as VideoIcon,
  Smartphone,
  Search,
  Layers,
} from 'lucide-react';
import { getVideosByCategory, getCategoryBySlug, CATEGORIES } from '@/data/data';
import { fetchVideos } from '@/lib/api';
import VideoGrid from '@/components/video/VideoGrid';

export default function CategoryContent({ slug }: { slug: string }) {
  const [category, setCategory] = useState<ReturnType<typeof getCategoryBySlug>>(undefined);
  const [videos, setVideos] = useState(getVideosByCategory(slug));

  useEffect(() => {
    setCategory(getCategoryBySlug(slug));
    let cancelled = false;
    fetchVideos(slug)
      .then(data => {
        if (!cancelled) setVideos(data.length > 0 ? data : getVideosByCategory(slug));
      })
      .catch(() => {
        if (!cancelled) setVideos(getVideosByCategory(slug));
      });
    return () => { cancelled = true; };
  }, [slug]);

  if (!category) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-pov-accent" />
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* 返回按钮 */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-pov-card border border-pov-border hover:border-pov-accent/40 hover:bg-pov-accent/5 transition-all duration-200 text-sm font-medium text-gray-300 hover:text-white mb-6"
      >
        <ArrowLeft size={16} />
        返回首页
      </Link>

      {/* 分类头部 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-pov-accent/15 via-cyan-500/10 to-purple-500/5 border border-pov-border p-6 sm:p-8 mb-8"
      >
        <div className="flex items-start gap-4">
          <span className="text-4xl sm:text-5xl">{category.icon}</span>
          <div className="flex-1">
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-white mb-2">{category.name}</h1>
            <p className="text-sm text-gray-400 leading-relaxed max-w-xl">{category.description}</p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-1.5 text-sm text-gray-300">
            <VideoIcon size={16} className="text-pov-accent" />
            <span className="font-semibold">{videos.length}</span> 条视频
          </div>
          <div className="flex items-center gap-1.5 text-sm text-gray-400">
            <Layers size={16} /> 具身AI训练数据
          </div>
        </div>

        {/* 装饰背景圆 */}
        <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-pov-accent/10 blur-3xl pointer-events-none" />
        <div className="absolute -left-10 -bottom-10 w-32 h-32 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
      </motion.div>

      {/* 全部分类导航 */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="mb-8"
      >
        <p className="text-xs text-gray-500 mb-3 uppercase tracking-wider font-medium">全部分类</p>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              className={`shrink-0 px-4 py-2 rounded-lg text-sm font-medium border transition-all duration-200 ${
                cat.slug === slug
                  ? 'bg-pov-accent text-pov-bg border-pov-accent'
                  : 'bg-pov-card border-pov-border text-gray-400 hover:text-white hover:border-white/20'
              }`}
            >
              <span className="mr-1.5">{cat.icon}</span>{cat.name}
            </Link>
          ))}
        </div>
      </motion.div>

      {/* 视频列表 */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-heading text-lg font-semibold text-white">该分类下的视频</h2>
          <Link
            href="/videos"
            className="inline-flex items-center gap-1.5 text-sm text-pov-accent hover:text-cyan-300 transition-colors"
          >
            <Search size={14} /> 搜索全部
          </Link>
        </div>

        {videos.length > 0 ? (
          <VideoGrid videos={videos} columns={4} />
        ) : (
          <div className="text-center py-16 rounded-xl bg-pov-card border border-pov-border">
            <FolderOpen size={48} className="mx-auto text-gray-600 mb-4" />
            <p className="text-lg text-gray-300 mb-2">暂无{category.name}分类的视频</p>
            <p className="text-sm text-gray-500 mb-6">下载 POVHands App，成为第一个贡献者</p>
            <Link
              href="/app"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-pov-accent text-pov-bg text-sm rounded-xl hover:bg-pov-accent/90 transition-colors"
            >
              <Smartphone size={16} /> 下载App贡献视频
            </Link>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
