'use client';

import { motion } from 'framer-motion';
import { Smartphone, Download, ArrowRight, Hand, Layers, Zap, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
};

const reasons = [
  {
    icon: Hand,
    title: '实时手部标注',
    desc: 'App 录制时使用 MediaPipe 实时追踪 21 点手部关键点，标注数据随视频同步生成',
  },
  {
    icon: Layers,
    title: '多维度标注数据',
    desc: '除了手部关键点，还自动生成物体检测、动作分类、操作步骤等完整标注',
  },
  {
    icon: Zap,
    title: '一键多平台发布',
    desc: '录制完成后一键上传到 YouTube / TikTok / B站，同时同步提交到 POVHands 数据集',
  },
  {
    icon: ShieldCheck,
    title: '本地处理隐私安全',
    desc: '所有 AI 标注在手机本地完成，支持隐私区域打码，数据安全可控',
  },
];

export default function SubmitPage() {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="min-h-screen"
    >
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-20 left-1/3 w-[400px] h-[400px] bg-pov-accent/8 rounded-full blur-3xl" />
          <div className="absolute top-40 right-1/4 w-80 h-80 bg-cyan-500/6 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-[600px] h-[200px] bg-pov-accent/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 pb-16 sm:pb-20 text-center">
          <motion.div variants={fadeUp} className="mb-6">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-pov-accent to-cyan-500 mb-6">
              <Smartphone size={40} className="text-pov-bg" />
            </div>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-tight mb-4"
          >
            提交视频请使用
            <span className="bg-gradient-to-r from-pov-accent to-cyan-400 bg-clip-text text-transparent"> POVHands App</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="text-lg text-gray-400 leading-relaxed max-w-2xl mx-auto mb-10"
          >
            网站端不支持直接提交视频。POVHands 的核心价值在于
            <span className="text-pov-accent font-medium">录制即标注</span>
            ——只有通过 App 录制的视频，才能自动生成完整的手部关键点、物体检测和动作分类标注数据，
            真正成为具身智能训练的高质量数据。
          </motion.p>

          <motion.div variants={fadeUp} className="flex flex-wrap items-center justify-center gap-3 mb-16">
            <Link
              href="/app"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-pov-accent to-cyan-500 text-pov-bg font-semibold text-lg hover:shadow-lg hover:shadow-pov-accent/25 transition-all duration-300 hover:-translate-y-0.5"
            >
              <Download size={20} />
              免费下载 App
            </Link>
            <Link
              href="/guide"
              className="inline-flex items-center gap-2 px-6 py-4 rounded-xl border border-pov-border text-gray-200 font-semibold hover:bg-white/5 hover:border-pov-accent/40 transition-all duration-300"
            >
              查看录制指南
              <ArrowRight size={16} />
            </Link>
          </motion.div>

          {/* 为什么只能用 App */}
          <motion.div variants={fadeUp}>
            <h2 className="font-heading text-2xl font-bold text-white mb-8">为什么只能通过 App 提交？</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-left">
              {reasons.map((reason, i) => (
                <motion.div
                  key={reason.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                  className="p-6 rounded-2xl bg-pov-card border border-pov-border hover:border-pov-accent/30 transition-all duration-300"
                >
                  <div className="w-11 h-11 rounded-xl bg-pov-accent/15 flex items-center justify-center mb-4">
                    <reason.icon size={22} className="text-pov-accent" />
                  </div>
                  <h3 className="font-heading font-bold text-white mb-2">{reason.title}</h3>
                  <p className="text-sm text-gray-400 leading-relaxed">{reason.desc}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>
    </motion.div>
  );
}
