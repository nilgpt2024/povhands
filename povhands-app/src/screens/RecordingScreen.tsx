import React, { useState, useRef, useCallback, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Platform } from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { POVCameraView, type POVCameraViewHandle } from 'pov-camera';
import type { HandDetectionEvent, RecordingEvent, CameraErrorEvent } from 'pov-camera';
import { formatDuration } from '@/utils/format';
import { useCameraRecorder } from '@/hooks/useCameraRecorder';
import { requestAllPermissions, checkAllPermissions } from '@/utils/permissions';
import type { AnnotationData } from '@/types';

interface RecordingScreenProps {
  onRecordingComplete: (videoPath: string, annotationData: AnnotationData) => void;
}

export function RecordingScreen({ onRecordingComplete }: RecordingScreenProps) {
  const navigation = useNavigation();
  const cameraRef = useRef<POVCameraViewHandle>(null);
  const {
    isRecording,
    recordingTime,
    startRecording: startAnnotationRecording,
    stopRecording: stopAnnotationRecording,
    handleHandDetection,
    liveQuality,
  } = useCameraRecorder();
  const [statusText, setStatusText] = useState('准备就绪');
  const [showGuidelines, setShowGuidelines] = useState(true);
  const [hasPermissions, setHasPermissions] = useState(false);
  const [isNativeAvailable] = useState(Platform.OS === 'android');

  useEffect(() => {
    (async () => {
      const { camera, audio } = await checkAllPermissions();
      setHasPermissions(camera && audio);
    })();
  }, []);

  const handleRequestPermissions = useCallback(async () => {
    const { camera, audio } = await requestAllPermissions();
    setHasPermissions(camera && audio);
  }, []);

  const handleHandsDetected = useCallback((event: HandDetectionEvent) => {
    const visibility = Math.min(100, event.handCount * 50);

    if (visibility >= 90) {
      setStatusText('手部可见度: 优秀');
    } else if (visibility >= 70) {
      setStatusText('手部可见度: 良好');
    } else {
      setStatusText('请将双手保持在画面内');
    }

    if (event.landmarks && isRecording) {
      handleHandDetection(event.landmarks, Date.now(), event.brightness);
    }
  }, [isRecording, handleHandDetection]);

  const handleRecordingEvent = useCallback((event: RecordingEvent) => {
    switch (event.type) {
      case 'start':
        startAnnotationRecording();
        break;
      case 'complete': {
        const annotationData = stopAnnotationRecording(event.path, event.thumbnailPath);
        onRecordingComplete(event.path, annotationData);
        break;
      }
      case 'error':
        stopAnnotationRecording(event.path);
        setStatusText(`录制失败: ${event.path}`);
        break;
      case 'stopped':
        stopAnnotationRecording(event.path);
        break;
    }
  }, [onRecordingComplete, startAnnotationRecording, stopAnnotationRecording]);

  const handleCameraError = useCallback((event: CameraErrorEvent) => {
    setStatusText(`相机错误: ${event.message}`);
  }, []);

  const handleStartRecording = useCallback(() => {
    cameraRef.current?.startRecording();
  }, []);

  const handleStopRecording = useCallback(() => {
    cameraRef.current?.stopRecording();
  }, []);

  if (!isNativeAvailable) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>相机仅支持 Android 设备</Text>
      </View>
    );
  }

  if (!hasPermissions) {
    return (
      <View style={styles.container}>
        <MaterialIcons name="camera-alt" size={64} color="#4b5563" />
        <Text style={styles.text}>需要相机和麦克风权限</Text>
        <TouchableOpacity
          style={styles.emptyButton}
          onPress={handleRequestPermissions}
        >
          <Text style={{ color: 'white', fontSize: 16, fontWeight: '600' }}>授予权限</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <POVCameraView
            ref={cameraRef}
            style={styles.camera}
            facing="front"
            enableHandDetection={true}
            onHandsDetected={handleHandsDetected}
            onRecordingEvent={handleRecordingEvent}
            onCameraError={handleCameraError}
          />

      {/* Top bar */}
      <View style={styles.topBar} pointerEvents="box-none">
        <TouchableOpacity style={styles.closeButton} onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={28} color="white" />
        </TouchableOpacity>
        {isRecording && (
          <View style={styles.recordingIndicator}>
            <View style={styles.recordingDot} />
            <Text style={styles.recordingTimeText}>{formatDuration(recordingTime)}</Text>
          </View>
        )}
        <View style={styles.placeholder} />
      </View>

      {/* Guidelines overlay */}
      {showGuidelines && !isRecording && (
        <View style={styles.guidelinesContainer} pointerEvents="none">
          <View style={styles.guideFrame}>
            <View style={styles.guideCorner} />
            <View style={[styles.guideCorner, styles.topRight]} />
            <View style={[styles.guideCorner, styles.bottomLeft]} />
            <View style={[styles.guideCorner, styles.bottomRight]} />
          </View>
          <Text style={styles.guideText}>将双手置于框内</Text>
        </View>
      )}

      {/* Quality indicators */}
      {isRecording && (
        <View style={styles.qualityPanel} pointerEvents="none">
          <View style={styles.qualityItem}>
            <MaterialIcons name="visibility" size={14} color={liveQuality.handVisibility >= 70 ? '#22c55e' : '#ef4444'} />
            <Text style={[styles.qualityText, { color: liveQuality.handVisibility >= 70 ? '#22c55e' : '#ef4444' }]}>
              可见度 {liveQuality.handVisibility}%
            </Text>
          </View>
          <View style={styles.qualityItem}>
            <MaterialIcons name="pan-tool" size={14} color={liveQuality.stability >= 70 ? '#22c55e' : '#f59e0b'} />
            <Text style={[styles.qualityText, { color: liveQuality.stability >= 70 ? '#22c55e' : '#f59e0b' }]}>
              稳定性 {liveQuality.stability}%
            </Text>
          </View>
          <View style={styles.qualityItem}>
            <MaterialIcons name="wb-sunny" size={14} color={liveQuality.lighting >= 70 ? '#22c55e' : '#f59e0b'} />
            <Text style={[styles.qualityText, { color: liveQuality.lighting >= 70 ? '#22c55e' : '#f59e0b' }]}>
              光照 {liveQuality.lighting}%
            </Text>
          </View>
          <View style={styles.qualityItem}>
            <MaterialIcons name="crop" size={14} color={liveQuality.composition >= 70 ? '#22c55e' : '#f59e0b'} />
            <Text style={[styles.qualityText, { color: liveQuality.composition >= 70 ? '#22c55e' : '#f59e0b' }]}>
              构图 {liveQuality.composition}%
            </Text>
          </View>
          <Text style={styles.statusText}>{statusText}</Text>
        </View>
      )}

      {/* Bottom controls */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => setShowGuidelines(!showGuidelines)}
        >
          <Ionicons name={showGuidelines ? 'grid' : 'grid-outline'} size={28} color="white" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.recordButton, isRecording && styles.stopButton]}
          onPress={isRecording ? handleStopRecording : handleStartRecording}
        >
          {isRecording ? (
            <View style={styles.stopInner} />
          ) : (
            <View style={styles.recordInner} />
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.iconButton} onPress={() => cameraRef.current?.switchCamera()}>
          <Ionicons name="camera-reverse" size={28} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0f',
  },
  camera: {
    ...StyleSheet.absoluteFillObject,
  },
  topBar: {
    position: 'absolute',
    top: 40,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'white',
  },
  recordingTimeText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: 'monospace',
  },
  placeholder: {
    width: 40,
  },
  guidelinesContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: '40%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  guideFrame: {
    width: '70%',
    aspectRatio: 1,
    borderWidth: 2,
    borderColor: 'rgba(99, 102, 241, 0.5)',
    borderRadius: 16,
    position: 'relative',
  },
  guideCorner: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderLeftWidth: 3,
    borderTopWidth: 3,
    borderColor: '#6366f1',
    top: -2,
    left: -2,
  },
  topRight: {
    left: undefined,
    right: -2,
    borderLeftWidth: 0,
    borderRightWidth: 3,
  },
  bottomLeft: {
    top: undefined,
    bottom: -2,
    borderTopWidth: 0,
    borderBottomWidth: 3,
  },
  bottomRight: {
    top: undefined,
    bottom: -2,
    left: undefined,
    right: -2,
    borderLeftWidth: 0,
    borderRightWidth: 3,
    borderTopWidth: 0,
    borderBottomWidth: 3,
  },
  guideText: {
    marginTop: 16,
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  qualityPanel: {
    position: 'absolute',
    top: 100,
    left: 16,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 12,
    borderRadius: 12,
    gap: 6,
  },
  qualityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  qualityText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statusText: {
    color: '#e5e7eb',
    fontSize: 12,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 40,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#ef4444',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  stopButton: {
    borderRadius: 16,
  },
  recordInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#dc2626',
  },
  stopInner: {
    width: 32,
    height: 32,
    borderRadius: 4,
    backgroundColor: 'white',
  },
  text: {
    color: 'white',
    marginTop: 16,
    fontSize: 16,
  },
  emptyButton: {
    marginTop: 24,
    paddingHorizontal: 32,
    paddingVertical: 12,
    backgroundColor: '#6366f1',
    borderRadius: 24,
  },
});
