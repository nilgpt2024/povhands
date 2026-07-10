import { Platform } from 'react-native';

declare const __DEV__: boolean;

const isDev = typeof __DEV__ !== 'undefined' ? __DEV__ : false;

/** POVHands 后端 API 配置 */
export const API_BASE_URL = isDev
  ? 'http://localhost:8788'
  : 'https://pov.suipce.com';

/** 应用版本 */
export const APP_VERSION = '1.0.0';

/** 是否允许开发日志 */
export const ENABLE_DEV_LOGS = isDev;

/** 平台信息 */
export const PLATFORM = Platform.OS;
