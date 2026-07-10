export interface HandLandmark {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

export interface HandDetectionEvent {
  handCount: number;
  isBothHands: boolean;
  landmarks?: HandLandmark[][];
  brightness?: number;
}

export interface RecordingEvent {
  type: 'start' | 'complete' | 'error' | 'stopped';
  path: string;
  thumbnailPath?: string;
}

export interface CameraErrorEvent {
  message: string;
}

export interface POVCameraViewProps {
  facing?: 'front' | 'back';
  enableHandDetection?: boolean;
  onHandsDetected?: (event: HandDetectionEvent) => void;
  onRecordingEvent?: (event: RecordingEvent) => void;
  onCameraError?: (event: CameraErrorEvent) => void;
  style?: any;
}
