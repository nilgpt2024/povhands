import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <div className="font-heading text-9xl font-bold bg-gradient-to-r from-pov-accent to-cyan-400 bg-clip-text text-transparent mb-4">
        404
      </div>
      <h1 className="font-heading text-2xl font-bold text-white mb-3">页面未找到</h1>
      <p className="text-gray-400 mb-8 max-w-md">
        你访问的页面不存在或已被移除，请检查链接是否正确
      </p>
      <div className="flex gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-pov-accent to-cyan-500 text-pov-bg font-semibold hover:shadow-lg hover:shadow-pov-accent/25 transition-all duration-300"
        >
          返回首页
        </Link>
        <Link
          href="/videos"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-pov-border text-gray-200 font-semibold hover:bg-white/5 transition-all duration-300"
        >
          浏览视频
        </Link>
      </div>
    </div>
  );
}
