import { useEffect, useRef, useCallback } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import * as Clipboard from 'expo-clipboard';

function isUrlLike(text: string): boolean {
  return /^https?:\/\//i.test(text.trim());
}

/**
 * 当 App 从后台切回前台时，尝试读取剪贴板里的 URL。
 * 用于「分享上传 → 切换回 App」后自动回填视频链接。
 */
export function useClipboardOnFocus(
  enabled: boolean,
  onUrl: (url: string) => void
): void {
  const lastUrlRef = useRef<string | null>(null);

  const checkClipboard = useCallback(async () => {
    try {
      const text = await Clipboard.getStringAsync();
      const trimmed = text.trim();
      if (!trimmed || !isUrlLike(trimmed)) return;
      if (lastUrlRef.current === trimmed) return;
      lastUrlRef.current = trimmed;
      onUrl(trimmed);
    } catch {
      // 忽略剪贴板读取失败
    }
  }, [onUrl]);

  useEffect(() => {
    if (!enabled) return;

    let prevState: AppStateStatus = AppState.currentState;
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (prevState !== 'active' && nextState === 'active') {
        checkClipboard();
      }
      prevState = nextState;
    });

    return () => subscription.remove();
  }, [enabled, checkClipboard]);
}
