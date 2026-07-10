import VideoCard from './VideoCard';
import type { Video } from '@/data/videos';

interface VideoGridProps {
  videos: Video[];
  columns?: 2 | 3 | 4;
}

export default function VideoGrid({ videos, columns = 4 }: VideoGridProps) {
  const colClass = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  };

  if (videos.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500">
        <p className="text-lg">暂无视频数据</p>
        <p className="text-sm mt-2">成为第一个贡献者吧!</p>
      </div>
    );
  }

  return (
    <div className={`grid gap-5 ${colClass[columns]}`}>
      {videos.map((video, i) => (
        <VideoCard key={video.id} video={video} index={i} />
      ))}
    </div>
  );
}
