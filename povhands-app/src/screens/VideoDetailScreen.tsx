import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, ScrollView, Alert, Share, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import { formatDuration } from '@/utils/format';
import { getAIReadinessLevel } from '@/utils/quality';
import type { VideoItem } from '@/types';

interface VideoDetailScreenProps {
  video: VideoItem;
  onBack: () => void;
  onSubmit: (video: VideoItem) => void;
  onDelete: (videoId: string) => void;
}

export function VideoDetailScreen({ video, onBack, onSubmit, onDelete }: VideoDetailScreenProps) {
  const insets = useSafeAreaInsets();
  const [showQualityDetails, setShowQualityDetails] = useState(false);
  const [showAnnotations, setShowAnnotations] = useState(false);

  const readiness = getAIReadinessLevel(video.qualityScore);

  const qualityItems = [
    { key: 'handVisibility', label: '手部可见度', icon: 'visibility', weight: 30, color: '#22c55e' },
    { key: 'stability', label: '稳定性', icon: 'pause-circle', weight: 25, color: '#6366f1' },
    { key: 'completeness', label: '完整性', icon: 'check-circle', weight: 20, color: '#8b5cf6' },
    { key: 'lighting', label: '光照', icon: 'sunny', weight: 15, color: '#f59e0b' },
    { key: 'composition', label: '构图', icon: 'crop', weight: 10, color: '#3b82f6' },
  ];

  const getScoreColor = (score: number) => {
    if (score >= 90) return '#22c55e';
    if (score >= 80) return '#6366f1';
    if (score >= 70) return '#f59e0b';
    return '#ef4444';
  };

  const toImageUri = (path?: string) => {
    if (!path) return '';
    if (/^(https?|file|content):\/\//.test(path)) return path;
    return `file://${path}`;
  };

  const handlePlayVideo = () => {
    if (!video.videoPath) {
      Alert.alert('提示', '视频文件路径不存在');
      return;
    }
    Share.share({
      title: video.title || 'POVHands 视频',
      message: '查看这段 POV 手部操作视频',
      url: Platform.OS === 'ios' ? video.videoPath : undefined,
    }).catch(() => {});
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Ionicons name="arrow-back" size={28} color="white" />
        </TouchableOpacity>
        <View style={styles.headerTitle}>
          <Text style={styles.title}>视频详情</Text>
        </View>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => {
            Alert.alert('删除视频', '确定删除这个视频吗？此操作不可恢复。', [
              { text: '取消', style: 'cancel' },
              { text: '删除', style: 'destructive', onPress: () => onDelete(video.videoId) },
            ]);
          }}
        >
          <Ionicons name="trash" size={24} color="#ef4444" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.videoSection}>
          <View style={styles.videoPlayer}>
            {video.thumbnailPath ? (
              <Image
                source={{ uri: toImageUri(video.thumbnailPath) }}
                style={styles.thumbnailImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.thumbnailPlaceholder}>
                <MaterialIcons name="videocam" size={48} color="#4b5563" />
              </View>
            )}
            <TouchableOpacity style={styles.playButton} onPress={handlePlayVideo} activeOpacity={0.8}>
              <MaterialIcons name="play-arrow" size={48} color="white" />
            </TouchableOpacity>
            <View style={styles.durationBadge}>
              <Text style={styles.durationText}>{formatDuration(video.duration)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.scoreSection}>
          <View style={styles.scoreCard}>
            <View style={styles.scoreMain}>
              <View style={[styles.scoreCircle, { backgroundColor: getScoreColor(video.qualityScore) }]}>
                <Text style={styles.scoreNumber}>{video.qualityScore}</Text>
              </View>
              <View style={styles.scoreInfo}>
                <Text style={styles.scoreLabel}>AI训练就绪度</Text>
                <Text style={[styles.readinessLabel, { color: getScoreColor(video.qualityScore) }]}>
                  {readiness.label}
                </Text>
              </View>
            </View>
            <TouchableOpacity 
              style={styles.detailsButton}
              onPress={() => setShowQualityDetails(!showQualityDetails)}
            >
              <Text style={styles.detailsButtonText}>
                {showQualityDetails ? '收起详情' : '查看详情'}
              </Text>
              <Ionicons 
                name={showQualityDetails ? 'chevron-up' : 'chevron-down'} 
                size={16} 
                color="#6366f1" 
              />
            </TouchableOpacity>
          </View>

          {showQualityDetails && (
            <View style={styles.qualityDetails}>
              {qualityItems.map((item) => (
                <View key={item.key} style={styles.qualityItem}>
                  <View style={styles.qualityHeader}>
                    <MaterialIcons name={item.icon as any} size={16} color={item.color} />
                    <Text style={styles.qualityLabel}>{item.label}</Text>
                    <Text style={styles.qualityWeight}>{item.weight}%</Text>
                  </View>
                  <View style={styles.qualityBar}>
                    <View 
                      style={[styles.qualityBarFill, { width: `${(video.qualityBreakdown as any)[item.key]}%`, backgroundColor: item.color }]}
                    />
                  </View>
                  <Text style={styles.qualityValue}>{(video.qualityBreakdown as any)[item.key]}%</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.annotationSection}>
          <View style={styles.annotationHeader}>
            <View style={styles.annotationTitle}>
              <FontAwesome5 name="share-alt" size={20} color="#6366f1" />
              <Text style={styles.annotationLabel}>提交状态</Text>
            </View>
            <View style={[styles.statusBadge, video.status === 'submitted' ? styles.statusSubmitted : styles.statusDraft]}>
              <Text style={styles.statusText}>
                {video.status === 'submitted' ? '已提交' : '草稿'}
              </Text>
            </View>
          </View>

          {video.status === 'submitted' ? (
            <View style={styles.annotationContent}>
              <View style={styles.annotationRow}>
                <Text style={styles.annotationKey}>平台</Text>
                <Text style={styles.annotationValue}>{video.platform ?? '-'}</Text>
              </View>
              <View style={styles.annotationRow}>
                <Text style={styles.annotationKey}>分类</Text>
                <Text style={styles.annotationValue}>{video.category ?? '-'}</Text>
              </View>
              <View style={styles.annotationRow}>
                <Text style={styles.annotationKey}>操作类型</Text>
                <Text style={styles.annotationValue}>{video.operationType ?? '-'}</Text>
              </View>
              <View style={styles.annotationRow}>
                <Text style={styles.annotationKey}>视频链接</Text>
                <Text style={[styles.annotationValue, styles.linkValue]} numberOfLines={1}>
                  {video.videoUrl ?? '-'}
                </Text>
              </View>
              <View style={styles.annotationRow}>
                <Text style={styles.annotationKey}>提交时间</Text>
                <Text style={styles.annotationValue}>
                  {video.submittedAt ? new Date(video.submittedAt).toLocaleString('zh-CN') : '-'}
                </Text>
              </View>
            </View>
          ) : (
            <View style={styles.annotationContent}>
              <Text style={styles.emptyAnnotationText}>
                尚未提交。请先分享到第三方平台，再回到本页点击“提交到平台”回填链接。
              </Text>
            </View>
          )}
        </View>

        <View style={styles.annotationSection}>
          <TouchableOpacity
            style={styles.annotationHeader}
            onPress={() => setShowAnnotations(!showAnnotations)}
          >
            <View style={styles.annotationTitle}>
              <FontAwesome5 name="file-code" size={20} color="#6366f1" />
              <Text style={styles.annotationLabel}>标注数据</Text>
            </View>
            <Ionicons
              name={showAnnotations ? 'chevron-up' : 'chevron-down'}
              size={16}
              color="#9ca3af"
            />
          </TouchableOpacity>

          {showAnnotations && (
            <View style={styles.annotationContent}>
              <View style={styles.annotationRow}>
                <Text style={styles.annotationKey}>视频ID</Text>
                <Text style={styles.annotationValue}>{video.videoId}</Text>
              </View>
              <View style={styles.annotationRow}>
                <Text style={styles.annotationKey}>帧数</Text>
                <Text style={styles.annotationValue}>{(video.frames?.length ?? 0)} 帧</Text>
              </View>
              <View style={styles.annotationRow}>
                <Text style={styles.annotationKey}>操作数</Text>
                <Text style={styles.annotationValue}>{(video.operations?.length ?? 0)} 个</Text>
              </View>
              <View style={styles.annotationRow}>
                <Text style={styles.annotationKey}>创建时间</Text>
                <Text style={styles.annotationValue}>{new Date(video.createdAt).toLocaleString('zh-CN')}</Text>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 16 }]}>
        <TouchableOpacity style={styles.cancelButton} onPress={onBack}>
          <Text style={styles.cancelButtonText}>取消</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.submitButton} onPress={() => onSubmit(video)}>
          <Text style={styles.submitButtonText}>
            {video.status === 'submitted' ? '重新提交' : '提交到平台'}
          </Text>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: '#111118',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1f2937',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  deleteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#1f2937',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  videoSection: {
    backgroundColor: '#111118',
    padding: 16,
  },
  videoPlayer: {
    aspectRatio: 16 / 9,
    backgroundColor: '#1f2937',
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  thumbnailPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#374151',
  },
  playButton: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -24 }, { translateY: -24 }],
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  durationBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  durationText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  scoreSection: {
    backgroundColor: '#111118',
    margin: 16,
    borderRadius: 12,
    padding: 16,
  },
  scoreCard: {
    backgroundColor: '#1f2937',
    borderRadius: 12,
    padding: 16,
  },
  scoreMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  scoreCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreNumber: {
    color: 'white',
    fontSize: 28,
    fontWeight: '700',
  },
  scoreInfo: {
    flex: 1,
  },
  scoreLabel: {
    color: '#9ca3af',
    fontSize: 14,
  },
  readinessLabel: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 4,
  },
  detailsButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#374151',
  },
  detailsButtonText: {
    color: '#6366f1',
    fontSize: 14,
    fontWeight: '500',
  },
  qualityDetails: {
    marginTop: 16,
    backgroundColor: '#1f2937',
    borderRadius: 12,
    padding: 16,
  },
  qualityItem: {
    marginBottom: 16,
  },
  qualityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  qualityLabel: {
    flex: 1,
    color: 'white',
    fontSize: 14,
  },
  qualityWeight: {
    color: '#9ca3af',
    fontSize: 12,
  },
  qualityBar: {
    height: 6,
    backgroundColor: '#374151',
    borderRadius: 3,
    overflow: 'hidden',
  },
  qualityBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  qualityValue: {
    color: '#9ca3af',
    fontSize: 12,
    marginTop: 4,
    textAlign: 'right',
  },
  annotationSection: {
    backgroundColor: '#111118',
    margin: 16,
    borderRadius: 12,
    padding: 16,
  },
  annotationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  annotationTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  annotationLabel: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusDraft: {
    backgroundColor: '#374151',
  },
  statusSubmitted: {
    backgroundColor: '#10b981',
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  linkValue: {
    color: '#6366f1',
    maxWidth: '60%',
  },
  emptyAnnotationText: {
    color: '#9ca3af',
    fontSize: 14,
    lineHeight: 20,
  },
  annotationContent: {
    marginTop: 12,
    backgroundColor: '#1f2937',
    borderRadius: 8,
    padding: 12,
  },
  annotationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
  },
  annotationKey: {
    color: '#9ca3af',
    fontSize: 14,
  },
  annotationValue: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  bottomBar: {
    flexDirection: 'row',
    gap: 16,
    padding: 16,
    backgroundColor: '#111118',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    backgroundColor: '#1f2937',
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#9ca3af',
    fontSize: 16,
    fontWeight: '600',
  },
  submitButton: {
    flex: 2,
    paddingVertical: 14,
    backgroundColor: '#6366f1',
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
