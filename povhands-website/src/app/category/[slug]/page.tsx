import { notFound } from 'next/navigation';
import { CATEGORIES, getCategoryBySlug } from '@/data/data';
import CategoryContent from '@/components/category/CategoryContent';

// 预生成所有分类的静态页面
export async function generateStaticParams() {
  return CATEGORIES.map((category) => ({
    slug: category.slug,
  }));
}

// 动态 metadata
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    return { title: '分类未找到 - POVHands' };
  }

  return {
    title: `${category.name} - POVHands 具身智能POV视频`,
    description: `${category.name}分类下的第一人称双手操作视频 - ${category.description}`,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  return <CategoryContent slug={slug} />;
}
