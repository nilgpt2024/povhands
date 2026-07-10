import Link from 'next/link';
import { Globe, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-pov-border bg-pov-bg-secondary mt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-pov-accent to-cyan-400 flex items-center justify-center text-pov-bg font-bold text-sm">
                POV
              </div>
              <span className="font-heading text-lg font-bold">
                POV<span className="text-pov-accent">Hands</span>
              </span>
            </div>
            <p className="text-gray-400 text-sm max-w-md leading-relaxed">
              全球第一人称双手操作视频聚合平台，为具身智能(Embodied AI)训练提供高质量数据。
              通过POV录制App，录制即标注，让每条视频都成为AI学习的宝贵数据。
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-heading font-semibold text-sm uppercase tracking-wider text-gray-400 mb-4">平台</h4>
            <ul className="space-y-2">
              <li><Link href="/" className="text-sm text-gray-300 hover:text-pov-accent transition-colors">首页</Link></li>
              <li><Link href="/videos" className="text-sm text-gray-300 hover:text-pov-accent transition-colors">发现视频</Link></li>
              <li><Link href="/app" className="text-sm text-gray-300 hover:text-pov-accent transition-colors">下载App</Link></li>
              <li><Link href="/guide" className="text-sm text-gray-300 hover:text-pov-accent transition-colors">录制指南</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-sm uppercase tracking-wider text-gray-400 mb-4">分类</h4>
            <ul className="space-y-2">
              <li><Link href="/category/fine-manipulation" className="text-sm text-gray-300 hover:text-pov-accent transition-colors">精细操作</Link></li>
              <li><Link href="/category/tool-use" className="text-sm text-gray-300 hover:text-pov-accent transition-colors">工具使用</Link></li>
              <li><Link href="/category/cooking" className="text-sm text-gray-300 hover:text-pov-accent transition-colors">烹饪操作</Link></li>
              <li><Link href="/category/electronics" className="text-sm text-gray-300 hover:text-pov-accent transition-colors">电子装配</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="border-t border-pov-border mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-gray-500">
            &copy; {new Date().getFullYear()} POVHands. 为具身智能提供训练数据.
          </p>
          <div className="flex items-center gap-4">
            <a href="#" className="text-gray-500 hover:text-pov-accent transition-colors"><Globe size={16} /></a>
            <a href="#" className="text-gray-500 hover:text-pov-accent transition-colors"><Mail size={16} /></a>
          </div>
        </div>
      </div>
    </footer>
  );
}
