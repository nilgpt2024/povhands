import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Image, ActivityIndicator, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { formatDuration } from '@/utils/format';
import { getAIReadinessLevel } from '@/utils/quality';
import { useVideos } from '@/contexts/VideoContext';
import { useAppConfig } from '@/contexts/AppConfigContext';
import type { VideoItem } from '@/types';

interface HomeScreenProps {
  hideHeader?: boolean;
  hideRecordButton?: boolean;
}

export function HomeScreen({ hideHeader = false, hideRecordButton = false }: HomeScreenProps) {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { videos, loading } = useVideos();
  const { categories: remoteCategories } = useAppConfig();
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredVideos = useMemo(() => {
    if (selectedCategory === 'all') return videos;
    return videos.filter((v) => v.category === selectedCategory);
  }, [videos, selectedCategory]);

  const categories = useMemo(() => [
    { id: 'all', name: '全部', icon: 'layers' as const },
    ...remoteCategories.slice(0, 6).map((cat) => ({ id: cat.id, name: cat.name, icon: cat.icon as any })),
  ], [remoteCategories]);

  const onStartRecording = () => navigation.navigate('Recording' as any);
  const onVideoSelect = (video: VideoItem) => navigation.navigate('VideoDetail' as any, { video });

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

  const renderVideoCard = ({ item }: { item: VideoItem }) => {
    const readiness = getAIReadinessLevel(item.qualityScore);
    
    return (
      <TouchableOpacity 
        style={styles.videoCard}
        onPress={() => onVideoSelect(item)}
      >
        <View style={styles.videoThumbnail}>
          {item.thumbnailPath ? (
            <Image
              source={{ uri: toImageUri(item.thumbnailPath) }}
              style={styles.thumbnailImage}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.thumbnailPlaceholder}>
              <MaterialIcons name="videocam" size={32} color="#4b5563" />
            </View>
          )}
          <View style={styles.durationBadge}>
            <Text style={styles.durationText}>{formatDuration(item.duration)}</Text>
          </View>
        </View>
        <View style={styles.videoInfo}>
          <View style={styles.scoreRow}>
            <View style={[styles.scoreBadge, { backgroundColor: getScoreColor(item.qualityScore) }]}>
              <Text style={styles.scoreText}>{item.qualityScore}</Text>
            </View>
            <Text style={[styles.readinessText, { color: getScoreColor(item.qualityScore) }]}>
              {readiness.label}
            </Text>
          </View>
          <Text style={styles.dateText}>{new Date(item.createdAt).toLocaleDateString('zh-CN')}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {!hideHeader && (
        <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
          <View style={styles.headerContent}>
            <Text style={styles.title}>POV Hands</Text>
            <Text style={styles.subtitle}>第一人称视角双手操作视频</Text>
          </View>
          {!hideRecordButton && (
            <TouchableOpacity style={styles.recordButton} onPress={onStartRecording}>
              <Ionicons name="camera" size={24} color="white" />
            </TouchableOpacity>
          )}
        </View>
      )}

      <ScrollView horizontal style={styles.categoryScroll} showsHorizontalScrollIndicator={false}>
        <View style={styles.categoryList}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.categoryButton, selectedCategory === cat.id && styles.categoryButtonActive]}
              onPress={() => setSelectedCategory(cat.id)}
            >
              <Text style={styles.categoryEmoji}>{cat.icon}</Text>
              <Text style={[styles.categoryText, selectedCategory === cat.id && styles.categoryTextActive]}>
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={styles.content}>
        {filteredVideos.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialIcons name="video-library" size={64} color="#4b5563" />
            <Text style={styles.emptyText}>暂无录制视频</Text>
            <Text style={styles.emptySubtext}>点击右上角开始录制</Text>
            <TouchableOpacity style={styles.emptyButton} onPress={onStartRecording}>
              <Text style={styles.emptyButtonText}>开始录制</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={filteredVideos}
            renderItem={renderVideoCard}
            keyExtractor={(item) => item.videoId}
            numColumns={2}
            columnWrapperStyle={styles.columnWrapper}
            contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
            style={styles.videoList}
          />
        )}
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
    paddingHorizontal: 20,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: 'white',
  },
  subtitle: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 4,
  },
  recordButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryScroll: {
    paddingHorizontal: 16,
    marginBottom: 16,
    height: 48,
  },
  categoryList: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    height: '100%',
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#1f2937',
    borderRadius: 20,
    alignSelf: 'center',
  },
  categoryButtonActive: {
    backgroundColor: '#6366f1',
  },
  categoryEmoji: {
    fontSize: 16,
  },
  categoryText: {
    color: '#9ca3af',
    fontSize: 14,
    fontWeight: '500',
  },
  categoryTextActive: {
    color: 'white',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  videoCard: {
    width: '48%',
    marginBottom: 16,
    backgroundColor: '#1f2937',
    borderRadius: 12,
    overflow: 'hidden',
  },
  videoList: {
    flex: 1,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  videoThumbnail: {
    aspectRatio: 16 / 9,
    backgroundColor: '#374151',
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
  },
  durationBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  durationText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  videoInfo: {
    padding: 12,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  scoreBadge: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  readinessText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dateText: {
    color: '#9ca3af',
    fontSize: 12,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyText: {
    color: 'white',
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
  },
  emptySubtext: {
    color: '#9ca3af',
    fontSize: 14,
    marginTop: 8,
  },
  emptyButton: {
    marginTop: 24,
    paddingHorizontal: 32,
    paddingVertical: 12,
    backgroundColor: '#6366f1',
    borderRadius: 24,
  },
  emptyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
