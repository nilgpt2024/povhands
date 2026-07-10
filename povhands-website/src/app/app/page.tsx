'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Download,
  Smartphone,
  ShieldCheck,
  Zap,
  Upload,
  BarChart3,
  Settings,
  CheckCircle2,
  ChevronRight,
  Star,
  Globe,
  Hand,
  Layers,
  ArrowRight,
} from 'lucide-react';
import Link from 'next/link';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const features = [
  {
    icon: Hand,
    title: '实时手部检测',
    desc: 'MediaPipe 21点手部关键点实时追踪，录制时即时反馈手部可见状态',
    color: 'from-cyan-500 to-blue-500',
  },
  {
    icon: Layers,
    title: '自动标注生成',
    desc: '录制完成自动生成标注数据文件，包含手部关键点、物体检测、动作分类',
    color: 'from-violet-500 to-purple-400',
  },
  {
    icon: BarChart3,
    title: '五维质量评分',
    desc: '手部可见度/稳定性/完整性/光照/构图，上传后立即获得质量报告',
    color: 'from-emerald-500 to-teal-400',
  },
  {
    icon: Upload,
    title: '一键多平台上传',
    desc: '支持 YouTube / TikTok / B站 一键发布 + 同步提交到 POVHands 数据集',
    color: 'from-amber-500 to-orange-400',
  },
  {
    icon: ShieldCheck,
    title: '隐私保护',
    desc: '本地处理标注数据，支持隐私区域打码，自动识别并模糊人脸',
    color: 'from-pink-500 to-rose-400',
  },
  {
    icon: Settings,
    title: '智能辅助构图',
    desc: '实时画面引导线，帮助你保持最佳拍摄角度和手部位置',
    color: 'from-sky-500 to-indigo-400',
  },
];

const steps = [
  { num: '01', title: '下载安装 App', desc: '从官网下载 POVHands App，支持 Android / iOS' },
  { num: '02', title: '固定好手机', desc: '使用头戴/胸挂支架，将摄像头朝下对准操作区域' },
  { num: '03', title: '开始录制', desc: '点击录制按钮，App 实时检测手部位置和操作质量' },
  { num: '04', title: '一键上传', desc: '录制完成自动生成标注数据，一键上传到视频平台 + 数据集' },
];

const platforms = [
  { name: 'Android', badge: '推荐', version: 'v1.0.0', size: '45 MB' },
  { name: 'iOS', badge: '即将上线', version: 'v1.0.0', size: '52 MB' },
];

export default function AppDownloadPage() {
  const [selectedPlatform, setSelectedPlatform] = useState(0);

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="min-h-screen"
    >
      {/* ====== Hero ====== */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 left-1/4 w-[500px] h-[500px] bg-pov-accent/8 rounded-full blur-3xl" />
          <div className="absolute top-40 right-1/4 w-80 h-80 bg-cyan-500/6 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-[700px] h-[250px] bg-pov-accent/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 pb-16 sm:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div>
              <motion.div variants={fadeUp} className="mb-4">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium bg-pov-accent/10 text-pov-accent border border-pov-accent/20">
                  <Smartphone size={14} />
                  POVHands App
                </span>
              </motion.div>

              <motion.h1
                variants={fadeUp}
                className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight mb-6"
              >
                录制即标注
                <br />
                <span className="bg-gradient-to-r from-pov-accent to-cyan-400 bg-clip-text text-transparent">
                  为 AI 而生
                </span>
              </motion.h1>

              <motion.p
                variants={fadeUp}
                className="text-lg text-gray-400 leading-relaxed mb-8"
              >
                用手机录制第一人称双手操作视频，AI 实时自动标注手部关键点、识别操作动作。
                录完即标注完成，一键上传到 YouTube / TikTok / B站，同步贡献到具身智能训练数据集。
              </motion.p>

              {/* 平台选择 */}
              <motion.div variants={fadeUp} className="space-y-4 mb-8">
                <div className="flex gap-3">
                  {platforms.map((p, i) => (
                    <button
                      key={p.name}
                      onClick={() => setSelectedPlatform(i)}
                      className={`flex-1 p-4 rounded-xl border-2 transition-all duration-300 text-left ${
                        selectedPlatform === i
                          ? 'border-pov-accent bg-pov-accent/[0.06]'
                          : 'border-pov-border bg-pov-card hover:border-pov-accent/40'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-heading font-bold text-white">{p.name}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                          i === 0
                            ? 'bg-pov-accent/15 text-pov-accent border border-pov-accent/30'
                            : 'bg-gray-500/10 text-gray-400 border border-gray-500/20'
                        }`}>
                          {p.badge}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span>{p.version}</span>
                        <span>·</span>
                        <span>{p.size}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>

              {/* 下载按钮 */}
              <motion.div variants={fadeUp} className="flex flex-wrap gap-3">
                <button
                  className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-pov-accent to-cyan-500 text-pov-bg font-semibold text-lg hover:shadow-lg hover:shadow-pov-accent/25 transition-all duration-300 hover:-translate-y-0.5"
                >
                  <Download size={20} />
                  立即下载 {platforms[selectedPlatform].name}
                </button>
                <Link
                  href="/guide"
                  className="inline-flex items-center gap-2 px-6 py-4 rounded-xl border border-pov-border text-gray-200 font-semibold hover:bg-white/5 hover:border-pov-accent/40 transition-all duration-300"
                >
                  查看录制指南
                  <ArrowRight size={16} />
                </Link>
              </motion.div>

              {/* 好评 */}
              <motion.div variants={fadeUp} className="flex items-center gap-4 mt-8">
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={16} className="fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <span className="text-sm text-gray-400">
                  <strong className="text-white">4.9</strong> · 来自 2,300+ 位用户
                </span>
              </motion.div>
            </div>

            {/* 手机示意 */}
            <motion.div variants={scaleIn} className="relative flex justify-center">
              <div className="relative">
                <div className="absolute inset-0 -z-10 bg-pov-accent/10 rounded-[3rem] blur-3xl scale-110" />
                <div className="relative w-[280px] sm:w-[320px] aspect-[9/19] rounded-[3rem] bg-gradient-to-b from-gray-800 to-gray-900 border-[3px] border-gray-700 shadow-2xl shadow-pov-accent/10 overflow-hidden">
                  <div className="h-8 flex items-center justify-between px-6 bg-gray-900/80">
                    <span className="text-[10px] text-gray-400">9:41</span>
                    <div className="w-20 h-5 bg-gray-900 rounded-b-2xl" />
                    <div className="flex items-center gap-1">
                      <div className="w-4 h-2 rounded-sm border border-gray-500 flex items-center justify-center">
                        <div className="w-2.5 h-1 bg-gray-400 rounded-sm" />
                      </div>
                    </div>
                  </div>
                  <div className="p-4 space-y-3">
                    <div className="text-center mb-2">
                      <p className="text-xs text-pov-accent font-semibold">POVHands</p>
                      <p className="text-[10px] text-gray-500">正在录制...</p>
                    </div>
                    <div className="aspect-square rounded-xl bg-gradient-to-br from-gray-700 to-gray-800 relative overflow-hidden">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-24 h-24 rounded-full border-2 border-pov-accent/40 border-dashed" />
                        <div className="absolute w-16 h-16 rounded-full border border-cyan-400/30" />
                      </div>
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
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                        <span className="text-[9px] text-white/80">REC</span>
                      </div>
                      <div className="absolute top-3 right-3">
                        <span className="text-[9px] text-white/80 font-mono">05:12</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-lg bg-pov-accent/10 border border-pov-accent/20 p-2">
                        <p className="text-[9px] text-gray-400 mb-0.5">手部可见度</p>
                        <p className="text-sm font-bold text-pov-accent">96%</p>
                      </div>
                      <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-2">
                        <p className="text-[9px] text-gray-400 mb-0.5">稳定性</p>
                        <p className="text-sm font-bold text-emerald-400">优秀</p>
                      </div>
                    </div>
                    <div className="rounded-lg bg-gray-800/60 border border-gray-700 p-2">
                      <p className="text-[9px] text-gray-400 mb-1">检测到操作</p>
                      <div className="flex gap-1 flex-wrap">
                        {['抓取', '拧紧', '组装', '放置'].map(tag => (
                          <span key={tag} className="text-[9px] px-2 py-0.5 rounded-full bg-pov-accent/15 text-pov-accent">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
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
      </section>

      {/* ====== 核心功能 ====== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white mb-3">核心功能</h2>
          <p className="text-gray-400">专为具身智能数据采集打造的录制工具</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((feat, i) => (
            <motion.div
              key={feat.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
              className="group relative rounded-2xl bg-pov-card border border-pov-border hover:border-pov-accent/30 transition-all duration-300 overflow-hidden"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${feat.color} opacity-0 group-hover:opacity-[0.04] transition-opacity duration-500`} />
              <div className="relative p-6">
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${feat.color} mb-4`}>
                  <feat.icon size={22} className="text-white" />
                </div>
                <h3 className="font-heading font-bold text-lg text-white mb-2">{feat.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{feat.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ====== 使用流程 ====== */}
      <section className="border-y border-pov-border bg-pov-bg-secondary/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white mb-3">四步开始贡献数据</h2>
            <p className="text-gray-400">从零开始，几分钟内完成你的第一条高质量 POV 视频</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="relative"
              >
                <div className="bg-pov-card border border-pov-border rounded-2xl p-6 h-full">
                  <div className="font-heading text-5xl font-bold text-pov-accent/20 mb-3">
                    {step.num}
                  </div>
                  <h3 className="font-heading font-bold text-lg text-white mb-2">{step.title}</h3>
                  <p className="text-sm text-gray-400">{step.desc}</p>
                </div>
                {i < steps.length - 1 && (
                  <div className="hidden lg:flex absolute top-1/2 -right-3 -translate-y-1/2 z-10">
                    <ChevronRight size={24} className="text-pov-accent/40" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ====== 为什么选择 POVHands ====== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white mb-6">
              为什么选择
              <span className="text-pov-accent"> POVHands</span>？
            </h2>
            <p className="text-gray-400 leading-relaxed mb-8">
              普通录制工具只能拍视频，POVHands 专为具身智能数据采集设计——
              从录制到标注到上传，全流程自动化，让你专注于操作本身。
            </p>
            <div className="space-y-4">
              {[
                '录制时实时 AI 检测，即时反馈质量问题',
                '标注数据本地生成，隐私安全有保障',
                '支持多平台一键发布，省时省力',
                '质量评分体系清晰，持续提升录制水平',
                '活跃的贡献者社区，共同推进具身智能发展',
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle2 size={20} className="text-pov-accent shrink-0 mt-0.5" />
                  <span className="text-gray-300">{item}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="relative"
          >
            <div className="rounded-2xl bg-gradient-to-br from-pov-accent/[0.06] to-cyan-500/[0.04] border border-pov-accent/20 p-6 sm:p-8">
              <div className="grid grid-cols-2 gap-6">
                <div className="text-center">
                  <p className="font-heading text-4xl font-bold text-white mb-1">50,000+</p>
                  <p className="text-sm text-gray-400">录制视频</p>
                </div>
                <div className="text-center">
                  <p className="font-heading text-4xl font-bold text-pov-accent mb-1">94%</p>
                  <p className="text-sm text-gray-400">平均标注准确率</p>
                </div>
                <div className="text-center">
                  <p className="font-heading text-4xl font-bold text-white mb-1">12</p>
                  <p className="text-sm text-gray-400">支持的操作领域</p>
                </div>
                <div className="text-center">
                  <p className="font-heading text-4xl font-bold text-pov-accent mb-1">2,300+</p>
                  <p className="text-sm text-gray-400">活跃贡献者</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ====== 底部 CTA ====== */}
      <section className="border-t border-pov-border bg-gradient-to-b from-pov-bg to-pov-bg-secondary/50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white mb-4">
              立即下载 POVHands App
            </h2>
            <p className="text-gray-400 mb-8 max-w-xl mx-auto">
              加入全球数千名贡献者，用你的双手操作视频，推动下一代具身智能的发展。
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-pov-accent to-cyan-500 text-pov-bg font-semibold text-lg hover:shadow-lg hover:shadow-pov-accent/25 transition-all duration-300 hover:-translate-y-0.5">
                <Download size={20} />
                免费下载
              </button>
              <Link
                href="/guide"
                className="inline-flex items-center gap-2 px-6 py-4 rounded-xl border border-pov-border text-gray-200 font-semibold hover:bg-white/5 hover:border-pov-accent/40 transition-all duration-300"
              >
                <Globe size={18} />
                了解更多
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </motion.div>
  );
}
