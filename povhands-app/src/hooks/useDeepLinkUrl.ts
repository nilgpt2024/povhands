import { useState, useEffect, useCallback } from 'react';
import { Linking } from 'react-native';

/**
 * 监听 Deep Link / Universal Link / App Link。
 * 约定 Scheme：povhands://submit?url=<encoded_video_url>
 * 也兼容 https://pov.suipce.com/submit?url=<...>
 */
export function useDeepLinkUrl(): { url: string | null; consume: () => void } {
  const [url, setUrl] = useState<string | null>(null);

  const extractVideoUrl = useCallback((raw: string | null): string | null => {
    if (!raw) return null;
    try {
      const parsed = new URL(raw);
      const videoUrl = parsed.searchParams.get('url') || parsed.searchParams.get('videoUrl');
      if (videoUrl) return decodeURIComponent(videoUrl);
      // 如果整个 deep link 本身就是一个 http(s) 链接，直接返回
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return raw;
      return null;
    } catch {
      return null;
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    Linking.getInitialURL().then((raw) => {
      if (!mounted || !raw) return;
      const videoUrl = extractVideoUrl(raw);
      if (videoUrl) setUrl(videoUrl);
    });

    const subscription = Linking.addEventListener('url', ({ url: raw }) => {
      const videoUrl = extractVideoUrl(raw);
      if (videoUrl) setUrl(videoUrl);
    });

    return () => {
      mounted = false;
      subscription.remove();
    };
  }, [extractVideoUrl]);

  const consume = useCallback(() => setUrl(null), []);

  return { url, consume };
}
