import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import type { AnnotationData, VideoItem } from '@/types';
import { ensureDirectories, saveAnnotationData, updateAnnotationData, deleteAnnotationData, listAnnotations } from '@/utils/storage';

interface VideoContextValue {
  videos: VideoItem[];
  loading: boolean;
  refreshVideos: () => Promise<void>;
  saveVideo: (annotationData: AnnotationData) => Promise<void>;
  updateVideo: (videoId: string, patch: Partial<AnnotationData>) => Promise<AnnotationData | null>;
  removeVideo: (videoId: string) => Promise<void>;
}

const VideoContext = createContext<VideoContextValue | undefined>(undefined);

export function VideoProvider({ children }: { children: React.ReactNode }) {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshVideos = useCallback(async () => {
    setLoading(true);
    await ensureDirectories();
    const annotations = await listAnnotations();
    setVideos(annotations);
    setLoading(false);
  }, []);

  const saveVideo = useCallback(async (annotationData: AnnotationData) => {
    await saveAnnotationData(annotationData);
    await refreshVideos();
  }, [refreshVideos]);

  const updateVideo = useCallback(async (videoId: string, patch: Partial<AnnotationData>) => {
    const updated = await updateAnnotationData(videoId, patch);
    await refreshVideos();
    return updated;
  }, [refreshVideos]);

  const removeVideo = useCallback(async (videoId: string) => {
    await deleteAnnotationData(videoId);
    await refreshVideos();
  }, [refreshVideos]);

  useEffect(() => {
    refreshVideos();
  }, [refreshVideos]);

  const value = useMemo(
    () => ({ videos, loading, refreshVideos, saveVideo, updateVideo, removeVideo }),
    [videos, loading, refreshVideos, saveVideo, updateVideo, removeVideo]
  );

  return <VideoContext.Provider value={value}>{children}</VideoContext.Provider>;
}

export function useVideos(): VideoContextValue {
  const context = useContext(VideoContext);
  if (!context) {
    throw new Error('useVideos must be used within a VideoProvider');
  }
  return context;
}
