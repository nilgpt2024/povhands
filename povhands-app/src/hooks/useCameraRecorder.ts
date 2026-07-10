import { useCallback, useState, useRef, useEffect } from 'react';
import type { CameraRecordingOptions } from 'expo-camera';
import type { AnnotationData, FrameAnnotation, HandLandmark } from '@/types';
import { generateId } from '@/utils/storage';
import {
  calculateQualityBreakdown,
  calculateQualityScore,
  calculateFrameStability,
  calculateFrameComposition,
  calculateLightingScore,
} from '@/utils/quality';
import { recognizeOperations } from '@/utils/gesture';

interface UseCameraRecorderReturn {
  isRecording: boolean;
  recordingTime: number;
  startRecording: () => void;
  stopRecording: (videoUri: string, thumbnailPath?: string) => AnnotationData;
  handleHandDetection: (hands: HandLandmark[][], timestamp: number, brightness?: number) => void;
  recordingOptions: CameraRecordingOptions;
  liveQuality: { handVisibility: number; stability: number; lighting: number; composition: number };
}

export function useCameraRecorder(): UseCameraRecorderReturn {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [liveQuality, setLiveQuality] = useState({ handVisibility: 0, stability: 100, lighting: 75, composition: 0 });
  const framesRef = useRef<FrameAnnotation[]>([]);
  const prevHandsRef = useRef<{ landmarks: HandLandmark[] }[] | null>(null);
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  const recordingOptions: CameraRecordingOptions = {
    maxDuration: 300,
  };

  const handleHandDetection = useCallback((hands: HandLandmark[][], timestamp: number, brightness?: number) => {
    if (!isRecording || hands.length === 0) return;

    const allLandmarks = hands.flat();
    const handVisibility = allLandmarks.length > 0
      ? Math.round(allLandmarks.reduce((sum, lm) => sum + (lm.visibility ?? 0), 0) / allLandmarks.length * 100)
      : 0;

    const handsData = hands.map((landmarks, index) => ({
      landmarks,
      handType: (index === 0 ? 'Right' : 'Left') as 'Left' | 'Right',
    }));

    // 计算真实稳定性：与上一帧的关键点位移对比
    const stability = prevHandsRef.current
      ? calculateFrameStability(prevHandsRef.current, handsData)
      : 100;

    // 计算真实构图：手部是否居中
    const composition = calculateFrameComposition(handsData);

    // 计算真实光照：从原生层亮度值转换
    const lighting = brightness != null ? calculateLightingScore(brightness) : 75;

    const frame: FrameAnnotation = {
      timestamp,
      hands: handsData,
      quality: {
        handVisibility,
        stability,
        lighting,
        composition,
      },
    };

    framesRef.current.push(frame);
    prevHandsRef.current = handsData;
    setLiveQuality({ handVisibility, stability, lighting, composition });
  }, [isRecording]);

  const startRecording = useCallback(() => {
    if (isRecording) return;

    framesRef.current = [];
    prevHandsRef.current = null;
    startTimeRef.current = Date.now();
    setRecordingTime(0);
    setIsRecording(true);
    setLiveQuality({ handVisibility: 0, stability: 100, lighting: 75, composition: 0 });

    timerRef.current = setInterval(() => {
      setRecordingTime(Math.floor((Date.now() - startTimeRef.current) / 1000));
    }, 1000) as unknown as number;
  }, [isRecording]);

  const stopRecording = useCallback((videoUri: string, thumbnailPath?: string): AnnotationData => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    const finalRecordingTime = Math.floor((Date.now() - startTimeRef.current) / 1000);
    setRecordingTime(finalRecordingTime);
    setIsRecording(false);

    const frames = framesRef.current;
    const duration = finalRecordingTime;
    const breakdown = calculateQualityBreakdown(frames);
    const qualityScore = calculateQualityScore(breakdown);
    const operations = recognizeOperations(frames);

    const data: AnnotationData = {
      version: '1.0',
      videoId: generateId(),
      videoPath: videoUri,
      thumbnailPath: thumbnailPath ?? '',
      duration,
      createdAt: new Date().toISOString(),
      frames,
      operations,
      qualityScore,
      qualityBreakdown: breakdown,
    };

    prevHandsRef.current = null;
    return data;
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  return {
    isRecording,
    recordingTime,
    startRecording,
    stopRecording,
    handleHandDetection,
    recordingOptions,
    liveQuality,
  };
}
