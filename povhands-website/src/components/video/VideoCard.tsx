'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Eye, Clock, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Video } from '@/data/videos';
import QualityBadge from './QualityBadge';

interface VideoCardProps {
  video: Video;
  index?: number;
}

const platformConfig = {
  youtube: { label: 'YouTube', color: 'bg-red-500/20 text-red-400' },
  bilibili: { label: 'B站', color: 'bg-pink-500/20 text-pink-400' },
  tiktok: { label: 'TikTok', color: 'bg-black/20 text-gray-300 border border-gray-700' },
};

function formatCount(n: number): string {
  if (n >= 10000) return `${(n / 10000).toFixed(1)}万`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return n.toString();
}

export default function VideoCard({ video, index = 0 }: VideoCardProps) {
  const platform = platformConfig[video.sourcePlatform];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
    >
      <Link href={`/video/${video.id}`} className="group block">
        <article className="relative rounded-xl overflow-hidden bg-pov-card border border-pov-border hover:border-pov-accent/30 transition-all duration-300 hover:shadow-xl hover:shadow-pov-accent/5 hover:-translate-y-1">
          {/* 缩略图 */}
          <div className="relative aspect-video overflow-hidden bg-pov-bg-secondary">
            <Image
              src={video.thumbnailUrl}
              alt={video.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {/* 播放按钮遮罩 */}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300 flex items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-pov-accent/90 flex items-center justify-center opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all duration-300">
                <svg className="w-5 h-5 text-pov-bg ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
              </div>
            </div>
            {/* 时长标签 */}
            <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/70 text-xs font-medium backdrop-blur-sm">
              {video.duration}
            </div>
            {/* 平台标识 */}
            <div className={`absolute top-2 left-2 px-2 py-0.5 rounded text-xs font-medium ${platform?.color}`}>
              {platform?.label}
            </div>
            {/* App录制标识 */}
            {video.isAppRecorded && (
              <div className="absolute top-2 right-2 px-2 py-0.5 rounded text-xs font-medium bg-pov-green/20 text-pov-green">
                App录制
              </div>
            )}
          </div>

          {/* 信息区 */}
          <div className="p-4 space-y-2.5">
            {/* 标题 */}
            <h3 className="font-heading font-semibold text-sm leading-snug line-clamp-2 group-hover:text-pov-accent transition-colors">
              {video.title}
            </h3>

            {/* Meta行 */}
            <div className="flex items-center gap-3 text-xs text-gray-400">
              <span className="flex items-center gap-1">
                <Eye size={12} />
                {formatCount(video.viewCount)}
              </span>
              <QualityBadge score={video.qualityScore} compact />
              {video.hasAnnotationData && (
                <span className="flex items-center gap-1 text-pov-green">
                  <Star size={12} />
                  标注
                </span>
              )}
            </div>

            {/* 操作类型标签 */}
            <div className="flex flex-wrap gap-1.5">
              {video.operationTypes.slice(0, 3).map((op) => (
                <span key={op} className="px-2 py-0.5 rounded-full text-[10px] bg-pov-accent-dim text-pov-accent">
                  {op}
                </span>
              ))}
              {video.operationTypes.length > 3 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-white/5 text-gray-400">
                  +{video.operationTypes.length - 3}
                </span>
              )}
            </div>
          </div>
        </article>
      </Link>
    </motion.div>
  );
}
