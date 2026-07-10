'use client';

import { useState, useEffect } from 'react';
import { fetchVideos } from '@/lib/api';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Search, ArrowRight, Video, FolderOpen, Users, TrendingUp, Sparkles, Download, Smartphone } from 'lucide-react';
import { CATEGORIES } from '@/data/categories';
import { VIDEOS } from '@/data/videos';
import VideoGrid from '@/components/video/VideoGrid';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } },
};

function formatNumber(n: number): string {
  if (n >= 10000) return `${(n / 10000).toFixed(1)}万+`;
  return n.toLocaleString();
}

export default function HomePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [videos, setVideos] = useState(VIDEOS);

  useEffect(() => {
    let cancelled = false;
    fetchVideos()
      .then(data => {
        if (!cancelled) setVideos(data.length > 0 ? data : VIDEOS);
      })
      .catch(() => {
        if (!cancelled) setVideos(VIDEOS);
      });
    return () => { cancelled = true; };
  }, []);

  const latestVideos = [...videos]
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
    .slice(0, 12);

  // 提取高频标签（从所有视频的 tags 和 operationTypes 中统计）
  const allTags = videos.flatMap(v => [...v.tags, ...v.operationTypes]);
  const tagCounts: Record<string, number> = {};
  allTags.forEach(tag => { tagCounts[tag] = (tagCounts[tag] || 0) + 1; });
  const hotTags = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 24)
    .map(([tag]) => tag);

  const totalVideos = videos.length;
  const totalCategories = CATEGORIES.length;
  const totalContributors = 1280;

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/videos?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  }

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible">
      {/* ====== Hero 区域 ====== */}
      <section className="relative overflow-hidden">
        {/* 背景装饰 */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-pov-accent/8 rounded-full blur-3xl" />
          <div className="absolute top-40 right-1/4 w-80 h-80 bg-cyan-500/6 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-pov-accent/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 pb-16 sm:pb-24 text-center">
          <motion.div variants={fadeUp} className="mb-4">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium bg-pov-accent/10 text-pov-accent border border-pov-accent/20">
              <Sparkles size={14} />
              全球第一人称双手操作视频聚合平台
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="font-heading text-4xl sm:text-5xl lg:text-7xl font-bold tracking-tight leading-tight mb-6"
          >
            让AI学会
            <span className="bg-gradient-to-r from-pov-accent to-cyan-400 bg-clip-text text-transparent"> 像人类一样 </span>
            操作
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="max-w-2xl mx-auto text-lg sm:text-xl text-gray-400 leading-relaxed mb-10"
          >
            用 POVHands App 录制第一人称双手操作视频，录制即标注，
            一键上传到 YouTube/TikTok/B站，为具身智能训练贡献高质量数据。
          </motion.p>

          {/* 搜索框 */}
          <motion.form
            variants={scaleIn}
            onSubmit={handleSearch}
            className={`relative max-w-xl mx-auto mb-8 transition-all duration-300 ${isFocused ? 'scale-[1.02]' : ''}`}
          >
            <div className={`flex items-center rounded-2xl border-2 bg-pov-card/80 backdrop-blur-sm transition-all duration-300 ${
              isFocused ? 'border-pov-accent shadow-lg shadow-pov-accent/15' : 'border-pov-border'
            }`}>
              <Search size={20} className="ml-5 text-gray-400 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                placeholder="搜索操作类型、工具、场景..."
                className="w-full px-4 py-4 bg-transparent text-white placeholder-gray-500 outline-none font-body"
              />
              <button
                type="submit"
                className="mr-2 px-5 py-2.5 rounded-xl bg-pov-accent hover:bg-pov-accent/90 text-sm font-semibold text-pov-bg transition-colors flex items-center gap-1.5 shrink-0"
              >
                搜索
                <ArrowRight size={16} />
              </button>
            </div>

            {/* 热搜提示 */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="flex items-center justify-center gap-2 flex-wrap text-xs text-gray-500 mt-3"
            >
              <TrendingUp size={12} className="text-pov-accent" />
              热门搜索：
              {['焊接', '烘焙', '维修', 'DIY', '刺绣'].map(term => (
                <button
                  key={term}
                  onClick={() => { setSearchQuery(term); router.push(`/videos?search=${encodeURIComponent(term)}`); }}
                  className="hover:text-pov-accent transition-colors px-1"
                >
                  {term}
                </button>
              ))}
            </motion.div>
          </motion.form>

          {/* CTA 按钮 */}
          <motion.div variants={fadeUp} className="flex items-center justify-center gap-4 flex-wrap">
            <Link
              href="/app"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-pov-accent to-cyan-500 text-pov-bg font-semibold hover:shadow-lg hover:shadow-pov-accent/25 transition-all duration-300 hover:-translate-y-0.5"
            >
              <Smartphone size={18} />
              免费下载 App
            </Link>
            <Link
              href="/videos"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl border border-pov-border text-gray-200 font-semibold hover:bg-white/5 hover:border-pov-accent/40 transition-all duration-300"
            >
              浏览视频数据集
              <ArrowRight size={16} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ====== 分类导航栏 ====== */}
      <motion.section variants={fadeUp} className="border-y border-pov-border bg-pov-bg-secondary/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-3 mb-4">
            <FolderOpen size={18} className="text-pov-accent" />
            <h2 className="font-heading font-semibold text-sm text-gray-300 uppercase tracking-wider">
              探索分类
            </h2>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide snap-x snap-mandatory">
            {CATEGORIES.map((cat, i) => (
              <motion.div
                key={cat.slug}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.04 }}
              >
                <Link
                  href={`/videos?category=${cat.slug}`}
                  className="flex items-center gap-3 px-5 py-3 rounded-xl bg-pov-card border border-pov-border hover:border-pov-accent/40 hover:bg-pov-accent/5 transition-all duration-300 group snap-start shrink-0 min-w-fit"
                >
                  <span className="text-2xl">{cat.icon}</span>
                  <div>
                    <p className="font-heading font-semibold text-sm group-hover:text-pov-accent transition-colors">
                      {cat.name}
                    </p>
                    <p className="text-xs text-gray-500">{formatNumber(cat.count)} 条视频</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ====== 最新收录 ====== */}
      <motion.section variants={fadeUp} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-heading text-2xl font-bold text-white mb-1">最新收录</h2>
            <p className="text-sm text-gray-400">最近添加的高质量 POV 操作视频</p>
          </div>
          <Link
            href="/videos"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-pov-accent hover:text-cyan-400 transition-colors"
          >
            查看全部
            <ArrowRight size={14} />
          </Link>
        </div>
        <VideoGrid videos={latestVideos} columns={4} />
      </motion.section>

      {/* ====== POVHands App 推广 ====== */}
      <motion.section variants={fadeUp} className="border-y border-pov-border bg-gradient-to-b from-pov-bg-secondary/50 to-pov-bg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* 左侧：文字介绍 */}
            <div>
              <motion.div variants={fadeUp} className="mb-4">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium bg-pov-accent/10 text-pov-accent border border-pov-accent/20">
                  <Sparkles size={14} />
                  POVHands App — 录制即标注
                </span>
              </motion.div>

              <motion.h2
                variants={fadeUp}
                className="font-heading text-3xl sm:text-4xl font-bold tracking-tight leading-tight mb-4"
              >
                用手机就能录制
                <span className="bg-gradient-to-r from-pov-accent to-cyan-400 bg-clip-text text-transparent"> 高质量 </span>
                训练数据
              </motion.h2>

              <motion.p
                variants={fadeUp}
                className="text-gray-400 leading-relaxed mb-8"
              >
                POVHands App 内置 AI 实时检测，录制时自动完成手部关键点标注、物体识别和动作分类。
                录完即标注完成，一键上传到各大视频平台并提交到 POVHands 数据集——零门槛贡献高质量具身智能训练数据。
              </motion.p>

              {/* 功能亮点 */}
              <div className="space-y-4 mb-8">
                {[
                  { icon: '🖐️', title: '实时手部检测', desc: 'MediaPipe 21点手部关键点实时追踪，录制时即时反馈手部可见度' },
                  { icon: '🏷️', title: '自动标注生成', desc: '录制完成自动生成标注数据文件，无需后期人工处理' },
                  { icon: '📊', title: '五维质量评分', desc: '手部可见度/稳定性/完整性/光照/构图，上传即得质量报告' },
                  { icon: '☁️', title: '一键多平台上传', desc: '支持 YouTube / TikTok / B站 一键发布 + 同步到数据集' },
                ].map((item, i) => (
                  <motion.div
                    key={item.title}
                    variants={fadeUp}
                    className="flex items-start gap-4 p-4 rounded-xl bg-pov-card border border-pov-border hover:border-pov-accent/30 transition-all duration-300"
                  >
                    <span className="text-2xl shrink-0">{item.icon}</span>
                    <div>
                      <h3 className="font-heading font-semibold text-white mb-1">{item.title}</h3>
                      <p className="text-sm text-gray-400">{item.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* 下载按钮 */}
              <motion.div variants={fadeUp} className="flex flex-wrap gap-3">
                <Link
                  href="/app"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-pov-accent to-cyan-500 text-pov-bg font-semibold hover:shadow-lg hover:shadow-pov-accent/25 transition-all duration-300 hover:-translate-y-0.5"
                >
                  <Download size={18} />
                  立即下载
                </Link>
                <Link
                  href="/guide"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-pov-border text-gray-200 font-semibold hover:bg-white/5 hover:border-pov-accent/40 transition-all duration-300"
                >
                  了解录制规范
                  <ArrowRight size={16} />
                </Link>
              </motion.div>
            </div>

            {/* 右侧：手机示意 */}
            <motion.div variants={scaleIn} className="relative flex justify-center">
              <div className="relative">
                {/* 光晕背景 */}
                <div className="absolute inset-0 -z-10 bg-pov-accent/10 rounded-[3rem] blur-3xl scale-110" />
                
                {/* 手机外框 */}
                <div className="relative w-[280px] sm:w-[320px] aspect-[9/19] rounded-[3rem] bg-gradient-to-b from-gray-800 to-gray-900 border-[3px] border-gray-700 shadow-2xl shadow-pov-accent/10 overflow-hidden">
                  {/* 状态栏 */}
                  <div className="h-8 flex items-center justify-between px-6 bg-gray-900/80">
                    <span className="text-[10px] text-gray-400">9:41</span>
                    <div className="w-20 h-5 bg-gray-900 rounded-b-2xl" />
                    <div className="flex items-center gap-1">
                      <div className="w-4 h-2 rounded-sm border border-gray-500 flex items-center justify-center">
                        <div className="w-2.5 h-1 bg-gray-400 rounded-sm" />
                      </div>
                    </div>
                  </div>
                  
                  {/* App 界面示意 */}
                  <div className="p-4 space-y-3">
                    <div className="text-center mb-2">
                      <p className="text-xs text-pov-accent font-semibold">POVHands</p>
                      <p className="text-[10px] text-gray-500">正在录制...</p>
                    </div>
                    
                    {/* 录制画面示意 */}
                    <div className="aspect-square rounded-xl bg-gradient-to-br from-gray-700 to-gray-800 relative overflow-hidden">
                      {/* 手部轮廓示意 */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-24 h-24 rounded-full border-2 border-pov-accent/40 border-dashed" />
                        <div className="absolute w-16 h-16 rounded-full border border-cyan-400/30" />
                      </div>
                      {/* 关键点示意 */}
                      {[...Array(8)].map((_, i) => (
                        <div
                          key={i}
                          className="absolute w-2 h-2 rounded-full bg-pov-accent"
                          style={{
                            top: `${30 + Math.sin(i * 0.8) * 25}%`,
                            left: `${35 + Math.cos(i * 0.6) * 25}%`,
                          }}
                        />
                      ))}
                      {/* 录制红点 */}
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                        <span className="text-[9px] text-white/80">REC</span>
                      </div>
                      {/* 时长 */}
                      <div className="absolute top-3 right-3">
                        <span className="text-[9px] text-white/80 font-mono">02:34</span>
                      </div>
                    </div>
                    
                    {/* 实时数据指标 */}
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-lg bg-pov-accent/10 border border-pov-accent/20 p-2">
                        <p className="text-[9px] text-gray-400 mb-0.5">手部可见度</p>
                        <p className="text-sm font-bold text-pov-accent">94%</p>
                      </div>
                      <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-2">
                        <p className="text-[9px] text-gray-400 mb-0.5">稳定性</p>
                        <p className="text-sm font-bold text-emerald-400">优秀</p>
                      </div>
                    </div>
                    
                    <div className="rounded-lg bg-gray-800/60 border border-gray-700 p-2">
                      <p className="text-[9px] text-gray-400 mb-1">检测到操作</p>
                      <div className="flex gap-1 flex-wrap">
                        {['抓取', '拧紧', '组装'].map(tag => (
                          <span key={tag} className="text-[9px] px-2 py-0.5 rounded-full bg-pov-accent/15 text-pov-accent">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    {/* 录制按钮 */}
                    <div className="flex justify-center mt-2">
                      <div className="w-12 h-12 rounded-full border-4 border-red-500 flex items-center justify-center">
                        <div className="w-6 h-6 rounded bg-red-500" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* ====== 热门标签云 ====== */}
      <motion.section variants={fadeUp} className="border-t border-pov-border bg-pov-bg-secondary/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="mb-8">
            <h2 className="font-heading text-2xl font-bold text-white mb-1">热门标签</h2>
            <p className="text-sm text-gray-400">发现高频操作类型与场景关键词</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {hotTags.map((tag, i) => (
              <motion.button
                key={tag}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.03, duration: 0.35 }}
                onClick={() => router.push(`/videos?search=${encodeURIComponent(tag)}`)}
                className="px-4 py-2 rounded-full text-sm font-medium bg-pov-card border border-pov-border hover:border-pov-accent/50 hover:bg-pov-accent/10 hover:text-pov-accent transition-all duration-200 cursor-pointer"
                style={{
                  fontSize: `${Math.max(0.75, Math.min(1, 0.75 + (Math.random() * 0.35)))}rem`,
                }}
              >
                #{tag}
              </motion.button>
            ))}
          </div>
        </div>
      </motion.section>

      {/* ====== 平台统计 ====== */}
      <motion.section variants={fadeUp} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            { icon: Video, label: '视频总数', value: formatNumber(totalVideos), color: 'from-pov-accent to-blue-500' },
            { icon: FolderOpen, label: '覆盖分类', value: `${totalCategories} 个`, color: 'from-emerald-500 to-teal-400' },
            { icon: Users, label: '贡献者', value: formatNumber(totalContributors), color: 'from-violet-500 to-purple-400' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, duration: 0.5 }}
              className="group relative p-6 rounded-2xl bg-pov-card border border-pov-border hover:border-pov-accent/30 transition-all duration-300 overflow-hidden"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-[0.04] transition-opacity duration-500`} />
              <div className="relative">
                <div className={`inline-flex items-center justify-center w-11 h-11 rounded-xl bg-gradient-to-br ${stat.color} mb-4`}>
                  <stat.icon size={22} className="text-white" />
                </div>
                <p className="font-heading text-3xl font-bold text-white mb-1">{stat.value}</p>
                <p className="text-sm text-gray-400">{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>
    </motion.div>
  );
}
