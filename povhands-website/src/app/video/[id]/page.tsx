import { notFound } from 'next/navigation';
import { VIDEOS, getVideoById } from '@/data/videos';
import VideoDetailContent from '@/components/video/VideoDetailContent';

// 预生成所有视频的静态页面
export async function generateStaticParams() {
  return VIDEOS.map((video) => ({ id: video.id }));
}

// 动态 metadata
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const video = getVideoById(id);

  if (!video) {
    return { title: '视频未找到 - POVHands' };
  }

  return {
    title: `${video.title} - POVHands 具身智能POV视频`,
    description: video.description || `第一人称双手操作视频 - ${video.category}`,
    openGraph: {
      title: video.title,
      description: video.description,
      images: [video.thumbnailUrl],
    },
  };
}

export default async function VideoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const video = getVideoById(id);

  if (!video) {
    notFound();
  }

  return <VideoDetailContent videoId={id} />;
}
