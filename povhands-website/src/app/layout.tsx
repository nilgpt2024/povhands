import type { Metadata } from 'next';
import { Space_Grotesk, IBM_Plex_Sans } from 'next/font/google';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import './globals.css';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-heading',
  display: 'swap',
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-body',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'POVHands - 让AI学会像人类一样操作 | 具身智能POV视频聚合平台',
  description: '全球第一人称双手操作视频聚合平台，为具身智能(Embodied AI)训练提供高质量数据。录制即标注，让每条视频都成为AI学习的宝贵数据。',
  keywords: ['具身智能', 'POV视频', '第一人称', '双手操作', 'Embodied AI', '机器人训练数据', '模仿学习'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className={`${spaceGrotesk.variable} ${ibmPlexSans.variable} dark`}>
      <body className="min-h-screen flex flex-col antialiased">
        <Navbar />
        <main className="flex-1 pt-16">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
