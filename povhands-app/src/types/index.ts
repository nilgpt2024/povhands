export interface HandLandmark {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

export interface FrameAnnotation {
  timestamp: number;
  hands: {
    landmarks: HandLandmark[];
    handType: 'Left' | 'Right';
  }[];
  quality: {
    handVisibility: number;
    stability: number;
    lighting: number;
    composition: number;
  };
}

export interface OperationNode {
  timestamp: number;
  type: string;
  description: string;
  handPose: 'grasp' | 'pinch' | 'tap' | 'swipe' | 'rotate' | 'unknown';
}

export interface AnnotationData {
  version: string;
  videoId: string;
  videoPath: string;
  thumbnailPath: string;
  duration: number;
  createdAt: string;
  frames: FrameAnnotation[];
  operations: OperationNode[];
  qualityScore: number;
  qualityBreakdown: {
    handVisibility: number;
    stability: number;
    completeness: number;
    lighting: number;
    composition: number;
  };
  /** 用户通过手机系统分享上传后，回填的视频链接 */
  videoUrl?: string;
  /** 第三方平台：youtube / bilibili / tiktok / other */
  platform?: string;
  /** 内容分类 ID */
  category?: string;
  /** 操作类型 */
  operationType?: string;
  /** 视频标题 */
  title?: string;
  /** 视频描述 */
  description?: string;
  /** 提交状态 */
  status?: 'draft' | 'submitted';
  /** 提交时间 ISO 字符串 */
  submittedAt?: string;
}

export interface VideoRecord {
  id: string;
  title: string;
  description: string;
  annotationData: AnnotationData;
  status: 'draft' | 'uploaded' | 'submitted';
  submittedAt?: string;
}

/** UI 层统一使用的视频项类型，等价于 AnnotationData */
export type VideoItem = AnnotationData;

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
}

export interface Platform {
  id: string;
  name: string;
  icon: string;
}

export interface AppMessage {
  id: string;
  type: 'submit' | 'sync' | 'system';
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
  data?: Record<string, unknown>;
}
