'use client';

import { motion } from 'framer-motion';
import {
  CheckCircle,
  AlertTriangle,
  Camera,
  Settings,
  Zap,
  Star,
  Hand,
  ShieldCheck,
  Lightbulb,
  Ruler,
  MonitorPlay,
  Upload,
  BarChart3,
} from 'lucide-react';
import { CATEGORIES } from '@/data/categories';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const } },
};

const qualityDimensions = [
  {
    emoji: '\u{1F90F}',
    name: '手部可见度',
    weight: 30,
    icon: Hand,
    color: 'from-cyan-500 to-blue-500',
    qualified: '双手80%时间在画面内',
    excellent: '95%+时间可见',
    tips: ['保持双手在画面中央', '避免移出视野'],
  },
  {
    emoji: '\u{1F4F7}',
    name: '画面稳定',
    weight: 25,
    icon: MonitorPlay,
    color: 'from-emerald-500 to-teal-400',
    qualified: '抖动<5\u00B0/秒',
    excellent: '<2\u00B0/秒（接近固定机位）',
    tips: ['使用头戴/胸挂摄像头', '避免手持拍摄'],
  },
  {
    emoji: '\u2705',
    name: '操作完整',
    weight: 20,
    icon: CheckCircle,
    color: 'from-violet-500 to-purple-400',
    qualified: '主要步骤齐全',
    excellent: '含准备和收尾',
    tips: ['从拿工具开始', '到完成操作结束，全程录制'],
  },
  {
    emoji: '\u{1F4A1}',
    name: '光照质量',
    weight: 15,
    icon: Lightbulb,
    color: 'from-amber-500 to-orange-400',
    qualified: '物体可辨认',
    excellent: '均匀光照无阴影',
    tips: ['面向光源操作', '避免背光'],
  },
  {
    emoji: '\u{1F4D0}',
    name: '构图规范',
    weight: 10,
    icon: Ruler,
    color: 'from-pink-500 to-rose-400',
    qualified: '操作区居中',
    excellent: '45\u00B0俯角，占画面60-80%',
    tips: ['摄像头朝下对准操作区域', '距离40-70cm'],
  },
];

const devices = [
  {
    stars: 1,
    label: '头戴式摄像头',
    tag: '最推荐',
    desc: '最稳定、最自然的第一人称视角',
    color: 'border-pov-accent/40 bg-pov-accent/[0.06]',
    tagColor: 'bg-pov-accent/15 text-pov-accent border-pov-accent/30',
  },
  {
    stars: 2,
    label: '胸挂式',
    tag: '次优',
    desc: '稳定性较好',
    color: 'border-gray-500/25 bg-white/[0.03]',
    tagColor: 'bg-gray-500/10 text-gray-300 border-gray-500/20',
  },
  {
    stars: 3,
    label: '手持',
    tag: '不推荐',
    desc: '抖动过大',
    color: 'border-pov-red/20 bg-pov-red/[0.04]',
    tagColor: 'bg-pov-red/10 text-pov-red border-pov-red/20',
  },
];

const params = [
  { label: '分辨率', standard: '1920\u00D71080（最低）', recommended: '4K（推荐）' },
  { label: '帧率', standard: '30fps（标准）', recommended: '60fps（精细操作）' },
  { label: '方向', standard: '横屏，摄像头朝下', recommended: '' },
  { label: '时长', standard: '>3分钟（短任务）', recommended: '>10分钟（复杂任务）' },
];

const appFeatures = [
  { icon: Zap, title: '实时AI检测', desc: '录制时使用 MediaPipe 手部关键点检测，即时反馈手部可见状态' },
  { icon: Settings, title: '自动生成标注数据', desc: '无需后期处理，自动生成训练所需的标注数据' },
  { icon: Upload, title: '一键上传', desc: '一键上传到各平台 + 提交到 POVHands 数据集' },
  { icon: BarChart3, title: '质量评分即时反馈', desc: '上传后立即获得五维质量评分及改进建议' },
];

const checklist = [
  '双手全程在画面内',
  '操作流程从开始到结束',
  '工具和物体清晰可见',
  '自然的操作速度',
  '无他人面部/隐私信息',
  '光线充足无过暗过曝',
];

function SectionTitle({ icon: Icon, title, subtitle }: { icon: React.ElementType; title: string; subtitle?: string }) {
  return (
    <div className="mb-8">
      <div className="flex items-center gap-3 mb-2">
        <div className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-pov-accent/15 text-pov-accent">
          <Icon size={18} />
        </div>
        <h2 className="font-heading text-2xl sm:text-3xl font-bold text-white">{title}</h2>
      </div>
      {subtitle && <p className="text-sm text-gray-400 ml-12">{subtitle}</p>}
    </div>
  );
}

export default function GuidePage() {
  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="min-h-screen">
      {/* ====== Hero 区域 ====== */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-16 left-1/3 w-[500px] h-[500px] bg-pov-accent/6 rounded-full blur-3xl" />
          <div className="absolute top-32 right-1/4 w-80 h-80 bg-violet-500/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-[600px] h-[200px] bg-pov-accent/4 rounded-full blur-3xl" />
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 pb-16 sm:pb-20 text-center">
          <motion.div variants={fadeUp}>
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium bg-pov-accent/10 text-pov-accent border border-pov-accent/20 mb-6">
              <Camera size={14} />
              录制指南
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-tight mb-6"
          >
            录制指南
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="text-xl sm:text-2xl text-pov-accent font-semibold mb-4"
          >
            制作高质量的具身AI训练视频
          </motion.p>

          <motion.p
            variants={fadeUp}
            className="max-w-2xl mx-auto text-base sm:text-lg text-gray-400 leading-relaxed"
          >
            遵循本指南录制的视频将直接用于训练具身智能模型。
            高质量的 POV 视频是让机器人学会像人类一样操作的关键数据。
          </motion.p>
        </div>
      </section>

      {/* ====== 为什么质量很重要 ====== */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
        >
          <SectionTitle icon={AlertTriangle} title="为什么质量很重要" subtitle="视频质量直接影响模型训练效果" />

          <div className="rounded-2xl bg-gradient-to-br from-pov-accent/[0.06] to-violet-500/[0.04] border border-pov-accent/20 p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <div className="shrink-0 w-12 h-12 rounded-xl bg-pov-accent/15 flex items-center justify-center text-pov-accent">
                <Zap size={24} />
              </div>
              <div className="space-y-3 text-gray-300 leading-relaxed">
                <p>
                  具身智能（Embodied AI）机器人需要从人类的第一人称视频中学习操作技能。
                  视频的每一个细节——手部位置、动作轨迹、物体交互方式——都会被模型吸收和学习。
                </p>
                <p>
                  低质量视频会导致模型学习到错误的动作模式或遗漏关键步骤，
                  而高质量视频能显著提升模型的泛化能力和操作成功率。
                  你的每一次认真录制，都在为下一代机器人的能力提升做出贡献。
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ====== 五维质量标准 ====== */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
        >
          <SectionTitle icon={ShieldCheck} title="五维质量标准" subtitle="每个维度都有明确的合格与优秀标准" />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {qualityDimensions.map((dim) => (
              <motion.div
                key={dim.name}
                variants={scaleIn}
                className={`group relative rounded-2xl bg-pov-card border border-pov-border hover:border-pov-accent/30 transition-all duration-300 overflow-hidden`}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${dim.color} opacity-0 group-hover:opacity-[0.05] transition-opacity duration-500`} />
                <div className="relative p-6">
                  {/* 头部：emoji + 名称 + 权重 */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{dim.emoji}</span>
                      <h3 className="font-heading font-bold text-lg text-white">{dim.name}</h3>
                    </div>
                    <span className="inline-flex items-center justify-center min-w-[52px] px-2.5 py-1 rounded-lg bg-pov-accent/12 text-pov-accent text-xs font-bold tabular-nums">
                      {dim.weight}%
                    </span>
                  </div>

                  {/* 合格 / 优秀 */}
                  <div className="space-y-2.5 mb-4">
                    <div className="flex gap-2 text-sm">
                      <span className="shrink-0 mt-0.5 text-gray-500">\u25CB</span>
                      <div>
                        <span className="text-gray-400">合格：</span>
                        <span className="text-gray-200">{dim.qualified}</span>
                      </div>
                    </div>
                    <div className="flex gap-2 text-sm">
                      <span className="shrink-0 mt-0.5 text-pov-green">\u25CF</span>
                      <div>
                        <span className="text-gray-400">优秀：</span>
                        <span className="text-pov-green font-medium">{dim.excellent}</span>
                      </div>
                    </div>
                  </div>

                  {/* 实用建议 */}
                  <div className="pt-3 border-t border-pov-border/60">
                    <p className="text-xs text-gray-500 uppercase tracking-wider mb-2">实用建议</p>
                    <ul className="space-y-1">
                      {dim.tips.map((tip) => (
                        <li key={tip} className="flex items-start gap-2 text-sm text-gray-300">
                          <Lightbulb size={13} className="shrink-0 mt-0.5 text-amber-400/70" />
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ====== 推荐设备 ====== */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
        >
          <SectionTitle icon={Camera} title="推荐设备" subtitle="选择合适的拍摄设备是高质量视频的基础" />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {devices.map((device, i) => (
              <motion.div
                key={device.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className={`group relative rounded-2xl border ${device.color} p-6 hover:-translate-y-1 transition-all duration-300 cursor-default`}
              >
                <div className="flex items-center gap-1.5 mb-3">
                  {Array.from({ length: device.stars }).map((_, idx) => (
                    <Star key={idx} size={14} className={device.stars === 1 ? 'fill-pov-accent text-pov-accent' : device.stars === 2 ? 'fill-gray-400 text-gray-400' : 'fill-pov-red text-pov-red'} />
                  ))}
                </div>
                <div className="mb-2">
                  <span className={`inline-block px-2.5 py-0.5 rounded-md text-xs font-semibold border ${device.tagColor}`}>
                    {device.tag}
                  </span>
                </div>
                <h3 className="font-heading font-bold text-white mb-2">{device.label}</h3>
                <p className="text-sm text-gray-400">{device.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ====== 推荐参数 ====== */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
        >
          <SectionTitle icon={Settings} title="推荐参数" subtitle="遵循这些参数设置以获得最佳效果" />

          <div className="rounded-2xl bg-pov-card border border-pov-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-pov-border">
                    <th className="px-6 py-4 text-sm font-heading font-semibold text-gray-300 uppercase tracking-wider">参数</th>
                    <th className="px-6 py-4 text-sm font-heading font-semibold text-gray-300 uppercase tracking-wider">标准</th>
                    <th className="px-6 py-4 text-sm font-heading font-semibold text-pov-accent uppercase tracking-wider">推荐</th>
                  </tr>
                </thead>
                <tbody>
                  {params.map((param, i) => (
                    <tr key={param.label} className={i !== params.length - 1 ? 'border-b border-pov-border/50' : ''}>
                      <td className="px-6 py-4 text-sm font-medium text-white whitespace-nowrap">{param.label}</td>
                      <td className="px-6 py-4 text-sm text-gray-400 whitespace-nowrap">{param.standard}</td>
                      <td className="px-6 py-4 text-sm text-pov-accent font-medium whitespace-nowrap">{param.recommended || param.standard}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ====== POVHands App 功能介绍 ====== */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
        >
          <SectionTitle icon={Zap} title="POVHands App" subtitle="一站式录制、标注、上传工具" />

          <div className="rounded-2xl bg-gradient-to-br from-pov-accent/[0.08] via-pov-card to-violet-500/[0.05] border border-pov-accent/25 p-6 sm:p-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {appFeatures.map((feature, i) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.15 + i * 0.1, duration: 0.5 }}
                  className="flex gap-4 p-4 rounded-xl bg-black/20 border border-white/5 hover:border-pov-accent/20 transition-colors"
                >
                  <div className="shrink-0 w-10 h-10 rounded-lg bg-pov-accent/15 flex items-center justify-center text-pov-accent">
                    <feature.icon size={20} />
                  </div>
                  <div>
                    <h4 className="font-heading font-semibold text-white text-sm mb-1">{feature.title}</h4>
                    <p className="text-xs text-gray-400 leading-relaxed">{feature.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* ====== 快速检查清单 ====== */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
        >
          <SectionTitle icon={CheckCircle} title="快速检查清单" subtitle="每次录制前确认以下事项" />

          <div className="rounded-2xl bg-pov-card border border-pov-border divide-y divide-pov-border/60">
            {checklist.map((item, i) => (
              <motion.label
                key={item}
                initial={{ opacity: 0, x: -15 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.06, duration: 0.4 }}
                className="flex items-center gap-4 px-6 py-4 cursor-pointer hover:bg-white/[0.02] transition-colors group"
              >
                <input type="checkbox" className="peer appearance-none w-5 h-5 rounded-md border-2 border-pov-border bg-transparent checked:bg-pov-accent checked:border-pov-accent cursor-pointer transition-all shrink-0 relative" />
                <CheckCircle size={16} className="absolute pointer-events-none text-pov-bg opacity-0 peer-checked:opacity-100 ml-[5px]" style={{ position: 'relative', marginLeft: '-21px', marginTop: '1px', zIndex: 1 }} />
                <span className="text-sm text-gray-300 group-hover:text-gray-100 transition-colors select-none">{item}</span>
              </motion.label>
            ))}
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
            className="mt-6 text-center text-sm text-gray-500"
          >
            全部勾选后即可开始录制 \u2014 祝你录制顺利！
          </motion.p>
        </motion.div>
      </section>
    </motion.div>
  );
}
