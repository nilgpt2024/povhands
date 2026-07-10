'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Clock,
  Eye,
  Star,
  Tag,
  Wrench,
  Brain,
  Hand,
  Activity,
  CheckCircle2,
  Lightbulb,
  Frame,
  Shield,
  FileText,
  Mic,
  DollarSign,
  ExternalLink,
} from 'lucide-react';
import { getVideoById, getVideosByCategory } from '@/data/videos';
import type { Video } from '@/data/videos';
import { fetchVideo } from '@/lib/api';
import VideoCard from '@/components/video/VideoCard';

const platformConfig = {
  youtube: { label: 'YouTube', color: 'bg-red-500/20 text-red-400 border-red-500/30' },
  bilibili: { label: 'B站', color: 'bg-pink-500/20 text-pink-400 border-pink-500/30' },
  tiktok: { label: 'TikTok', color: 'bg-gray-500/20 text-gray-300 border-gray-600/30' },
};

function getEmbedUrl(video: Video): string {
  switch (video.sourcePlatform) {
    case 'youtube':
      return `https://www.youtube.com/embed/${video.sourceVideoId}`;
    case 'bilibili':
      return `https://player.bilibili.com/player.html?bvid=${video.sourceVideoId}`;
    case 'tiktok':
      return `https://www.tiktok.com/embed/${video.sourceVideoId}`;
    default:
      return '';
  }
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function formatCount(n: number): string {
  if (n >= 10000) return `${(n / 10000).toFixed(1)}万+`;
  return n.toLocaleString();
}

function getScoreColor(score: number): string {
  if (score >= 90) return 'text-pov-green';
  if (score >= 80) return 'text-pov-accent';
  if (score >= 70) return 'text-pov-amber';
  return 'text-pov-red';
}

function getBarColor(score: number): string {
  if (score >= 90) return 'bg-pov-green';
  if (score >= 80) return 'bg-pov-accent';
  if (score >= 70) return 'bg-pov-amber';
  return 'bg-pov-red';
}

function getReadinessBadge(level: number): { label: string; color: string; bg: string } {
  const levels = [
    { label: 'Level 0 - 未就绪', color: 'text-gray-400', bg: 'bg-gray-500/15 border-gray-600/30' },
    { label: 'Level 1 - 基础', color: 'text-pov-red', bg: 'bg-pov-red/15 border-pov-red/30' },
    { label: 'Level 2 - 可用', color: 'text-pov-amber', bg: 'bg-pov-amber/15 border-pov-amber/30' },
    { label: 'Level 3 - 良好', color: 'text-pov-accent', bg: 'bg-pov-accent/15 border-pov-accent/30' },
    { label: 'Level 4 - 优秀', color: 'text-pov-green', bg: 'bg-pov-green/15 border-pov-green/30' },
  ];
  return levels[level] ?? levels[0];
}

function estimateValue(score: number, hasAnnotation: boolean, duration: number): string {
  let base = Math.round(score * 0.5 + duration * 0.3);
  if (hasAnnotation) base *= 1.8;
  const low = Math.round(base * 0.8);
  const high = Math.round(base * 1.3);
  return `$${low} - $${high}`;
}

const dimensionConfig = [
  { key: 'handVisibility' as const, label: '手部可见度', icon: Hand },
  { key: 'stability' as const, label: '稳定性', icon: Activity },
  { key: 'completeness' as const, label: '完整性', icon: CheckCircle2 },
  { key: 'lighting' as const, label: '光照', icon: Lightbulb },
  { key: 'composition' as const, label: '构图', icon: Frame },
];

export default function VideoDetailContent({ videoId }: { videoId: string }) {
  const router = useRouter();
  const [video, setVideo] = useState<Video | null | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    setVideo(undefined);
    fetchVideo(videoId)
      .then(v => {
        if (!cancelled) setVideo(v ?? getVideoById(videoId) ?? null);
      })
      .catch(() => {
        if (!cancelled) setVideo(getVideoById(videoId) ?? null);
      });
    return () => { cancelled = true; };
  }, [videoId]);

  // 加载中
  if (video === undefined) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-pov-accent" />
      </div>
    );
  }

  // 未找到视频
  if (video === null) {
    notFound();
    return null;
  }

  const embedUrl = getEmbedUrl(video);
  const platform = platformConfig[video.sourcePlatform];
  const readiness = getReadinessBadge(video.aiReadinessLevel);
  const relatedVideos = getVideosByCategory(video.categorySlug)
    .filter(v => v.id !== video.id)
    .slice(0, 4);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10"
    >
      {/* 返回按钮 */}
      <motion.button
        onClick={() => router.back()}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-pov-card border border-pov-border hover:border-pov-accent/40 hover:bg-pov-accent/5 transition-all duration-200 text-sm font-medium text-gray-300 hover:text-white mb-6"
      >
        <ArrowLeft size={16} />
        返回
      </motion.button>

      {/* 双栏布局 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* 左侧：嵌入播放器 */}
        <div className="lg:col-span-2 space-y-4">
          <div className="relative aspect-video rounded-xl overflow-hidden bg-black border border-pov-border">
            <iframe
              src={embedUrl}
              title={video.title}
              className="absolute inset-0 w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>

          {/* 标题 & 描述 */}
          <div className="space-y-3">
            <h1 className="font-heading text-xl sm:text-2xl font-bold text-white leading-snug">
              {video.title}
            </h1>
            <p className="text-sm text-gray-400 leading-relaxed">{video.description}</p>
          </div>
        </div>

        {/* 右侧：信息面板 */}
        <div className="space-y-5">
          {/* 基础信息 */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="rounded-xl bg-pov-card border border-pov-border p-5 space-y-4"
          >
            <div className="flex items-center gap-3 flex-wrap">
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border ${platform?.color}`}>
                <ExternalLink size={12} />
                {platform?.label}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                <Clock size={12} />
                {formatDuration(video.duration)}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                <Eye size={12} />
                {formatCount(video.viewCount)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Tag size={14} className="text-gray-500 shrink-0" />
              <Link href={`/videos?category=${video.categorySlug}`} className="text-sm text-pov-accent hover:text-cyan-300 transition-colors">
                {video.category}
              </Link>
            </div>

            <div className="flex items-center gap-2">
              <Star size={14} className="text-pov-amber shrink-0" />
              <span className="text-sm text-gray-300">难度：</span>
              <span className="text-sm font-medium text-white">
                {'★'.repeat(video.difficulty)}{'☆'.repeat(5 - video.difficulty)}
              </span>
            </div>

            <div>
              <p className="text-xs text-gray-500 mb-2 flex items-center gap-1.5">
                <Wrench size={12} /> 操作类型
              </p>
              <div className="flex flex-wrap gap-1.5">
                {video.operationTypes.map(op => (
                  <span key={op} className="px-2.5 py-1 rounded-full text-xs font-medium bg-pov-accent-dim text-pov-accent">{op}</span>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs text-gray-500 mb-2">使用工具</p>
              <div className="flex flex-wrap gap-1.5">
                {video.toolsUsed.map(tool => (
                  <span key={tool} className="px-2.5 py-1 rounded-full text-xs bg-white/5 text-gray-300 border border-pov-border">{tool}</span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* AI 质量评分区域 */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="rounded-xl bg-pov-card border border-pov-border p-5 space-y-4"
          >
            <div className="flex items-center gap-2 mb-1">
              <Brain size={16} className="text-pov-accent" />
              <h3 className="font-heading font-semibold text-sm text-white">AI 质量评分</h3>
            </div>

            <div className="text-center py-3">
              <p className={`font-heading text-5xl font-bold ${getScoreColor(video.qualityScore)}`}>{video.qualityScore}</p>
              <p className="text-xs text-gray-500 mt-1">综合质量分</p>
            </div>

            <div className="space-y-3">
              {dimensionConfig.map(dim => {
                const value = video[dim.key];
                return (
                  <div key={dim.key}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-gray-400 flex items-center gap-1.5">
                        <dim.icon size={12} />{dim.label}
                      </span>
                      <span className={`text-xs font-semibold ${getScoreColor(value)}`}>{value}</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${value}%` }}
                        transition={{ delay: 0.4, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                        className={`h-full rounded-full ${getBarColor(value)}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-pov-border">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500 flex items-center gap-1.5"><Shield size={12} /> AI 就绪度</span>
                <span className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-semibold border ${readiness.bg} ${readiness.color}`}>
                  {readiness.label}
                </span>
              </div>
            </div>
          </motion.div>

          {/* 标注数据摘要区域 */}
          {video.hasAnnotationData && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="rounded-xl bg-pov-card border border-pov-border p-5 space-y-3"
            >
              <div className="flex items-center gap-2">
                <FileText size={16} className="text-pov-green" />
                <h3 className="font-heading font-semibold text-sm text-white">标注数据摘要</h3>
              </div>
              {video.annotationSummary && (
                <p className="text-xs text-gray-400 leading-relaxed">{video.annotationSummary}</p>
              )}
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                  <Hand size={12} className="text-pov-accent" />手部关键点已标注
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                  <CheckCircle2 size={12} className="text-pov-green" />动作节点已标注
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                  <Mic size={12} className="text-pov-amber" />含语音转文字
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                  <Activity size={12} className="text-pink-400" />物体识别已标注
                </div>
              </div>
              {video.isAppRecorded && (
                <div className="mt-2 px-3 py-2 rounded-lg bg-pov-green/10 border border-pov-green/20">
                  <p className="text-xs text-pov-green font-medium flex items-center gap-1.5">
                    <CheckCircle2 size={12} />
                    App录制 = 自动含AI训练标注数据
                  </p>
                </div>
              )}
            </motion.div>
          )}

          {/* 数据价值预估 */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35, duration: 0.5 }}
            className="rounded-xl bg-gradient-to-br from-pov-accent/10 to-cyan-500/5 border border-pov-accent/20 p-5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DollarSign size={16} className="text-pov-accent" />
                <span className="text-xs text-gray-400">数据价值预估</span>
              </div>
              <span className="font-heading text-lg font-bold text-pov-accent">
                {estimateValue(video.qualityScore, video.hasAnnotationData, video.duration)}
              </span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* 相关推荐 */}
      {relatedVideos.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="mt-12 pt-10 border-t border-pov-border"
        >
          <h2 className="font-heading text-xl font-bold text-white mb-6">同分类推荐</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {relatedVideos.map((v, i) => (
              <VideoCard key={v.id} video={v} index={i} />
            ))}
          </div>
        </motion.section>
      )}
    </motion.div>
  );
}
