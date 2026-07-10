import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput, FlatList, Image, ActivityIndicator, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { listVideos } from '@/api/videos';
import { useAppConfig } from '@/contexts/AppConfigContext';
import type { VideoItem } from '@/types';
import { formatDuration } from '@/utils/format';

const platformLabel: Record<string, string> = {
  youtube: 'YouTube',
  bilibili: 'B站',
  tiktok: 'TikTok',
  other: '其他',
};

interface DiscoverScreenProps {
  hideHeader?: boolean;
}

export function DiscoverScreen({ hideHeader = false }: DiscoverScreenProps) {
  const insets = useSafeAreaInsets();
  const { categories: CATEGORIES } = useAppConfig();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadVideos = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    setError(null);
    try {
      const data = await listVideos(selectedCategory || undefined);
      setVideos(data);
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    loadVideos();
  }, [loadVideos]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadVideos(false);
  }, [loadVideos]);

  const filteredVideos = useMemo(() => {
    let result = [...videos];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (v) =>
          (v.title?.toLowerCase().includes(q) ?? false) ||
          (v.description?.toLowerCase().includes(q) ?? false) ||
          (v.operationType?.toLowerCase().includes(q) ?? false)
      );
    }
    return result;
  }, [videos, searchQuery]);

  const renderVideoCard = ({ item }: { item: VideoItem }) => (
    <TouchableOpacity style={styles.videoCard}>
      <View style={styles.videoThumbnail}>
        {item.thumbnailPath ? (
          <Image source={{ uri: item.thumbnailPath }} style={styles.thumbnailImage} />
        ) : (
          <View style={styles.thumbnailPlaceholder}>
            <MaterialIcons name="videocam" size={32} color="#4b5563" />
          </View>
        )}
        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>{formatDuration(item.duration)}</Text>
        </View>
        <View style={styles.platformBadge}>
          <Text style={styles.platformText}>{platformLabel[item.platform || 'other'] || '其他'}</Text>
        </View>
      </View>
      <View style={styles.videoBody}>
        <Text style={styles.videoTitle} numberOfLines={2}>
          {item.title || '未命名视频'}
        </Text>
        <View style={styles.videoMeta}>
          <View style={styles.qualityBadge}>
            <Text style={styles.qualityText}>{item.qualityScore}</Text>
          </View>
          <Text style={styles.categoryTag}>
            {CATEGORIES.find((c) => c.id === item.category)?.name || item.category || '未分类'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {!hideHeader && (
        <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
          <Text style={styles.title}>发现</Text>
          <Text style={styles.subtitle}>探索优质POV操作视频</Text>
        </View>
      )}

      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color="#6b7280" />
        <TextInput
          style={styles.searchInput}
          placeholder="搜索视频、分类、标签..."
          placeholderTextColor="#6b7280"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery ? (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color="#6b7280" />
          </TouchableOpacity>
        ) : null}
      </View>

      <ScrollView horizontal style={styles.categoryScroll} showsHorizontalScrollIndicator={false}>
        <View style={styles.categoryList}>
          <TouchableOpacity
            style={[styles.categoryButton, !selectedCategory && styles.categoryButtonActive]}
            onPress={() => setSelectedCategory('')}
          >
            <Text style={[styles.categoryText, !selectedCategory && styles.categoryTextActive]}>全部</Text>
          </TouchableOpacity>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[styles.categoryButton, selectedCategory === cat.id && styles.categoryButtonActive]}
              onPress={() => setSelectedCategory(selectedCategory === cat.id ? '' : cat.id)}
            >
              <Text style={styles.categoryEmoji}>{cat.icon}</Text>
              <Text style={[styles.categoryText, selectedCategory === cat.id && styles.categoryTextActive]}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#6366f1" />
        </View>
      ) : error ? (
        <View style={styles.centered}>
          <MaterialIcons name="error-outline" size={48} color="#ef4444" />
          <Text style={styles.errorText}>加载失败</Text>
          <Text style={styles.errorSubtext}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => loadVideos()}>
            <Text style={styles.retryButtonText}>重试</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredVideos}
          renderItem={renderVideoCard}
          keyExtractor={(item) => item.videoId}
          numColumns={2}
          contentContainerStyle={[styles.videoGrid, { paddingBottom: insets.bottom + 16 }]}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6366f1" />}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <MaterialIcons name="search-off" size={48} color="#4b5563" />
              <Text style={styles.emptyText}>未找到匹配视频</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0f' },
  header: { paddingHorizontal: 20 },
  title: { fontSize: 28, fontWeight: '700', color: 'white' },
  subtitle: { fontSize: 14, color: '#9ca3af', marginTop: 4 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginBottom: 12,
    backgroundColor: '#1f2937', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12,
  },
  searchInput: { flex: 1, color: 'white', fontSize: 16, marginLeft: 12 },
  categoryScroll: { marginHorizontal: 16, marginBottom: 12, height: 44 },
  categoryList: { flexDirection: 'row', gap: 8, alignItems: 'center', height: '100%' },
  categoryButton: {
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8,
    backgroundColor: '#1f2937', borderRadius: 20, alignSelf: 'center',
  },
  categoryButtonActive: { backgroundColor: '#6366f1' },
  categoryText: { color: '#9ca3af', fontSize: 13, fontWeight: '500' },
  categoryTextActive: { color: 'white' },
  categoryEmoji: { fontSize: 15, lineHeight: 20 },
  videoGrid: { padding: 16 },
  videoCard: { flex: 1, marginBottom: 16, marginHorizontal: 6, backgroundColor: '#1f2937', borderRadius: 12, overflow: 'hidden' },
  videoThumbnail: { aspectRatio: 16 / 9, backgroundColor: '#374151', position: 'relative' },
  thumbnailImage: { width: '100%', height: '100%' },
  thumbnailPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  durationBadge: {
    position: 'absolute', bottom: 8, right: 8, backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 6, paddingVertical: 3, borderRadius: 4,
  },
  durationText: { color: 'white', fontSize: 11, fontWeight: '500' },
  platformBadge: {
    position: 'absolute', top: 8, left: 8, backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4,
  },
  platformText: { color: 'white', fontSize: 11, fontWeight: '500' },
  videoBody: { padding: 12 },
  videoTitle: { color: 'white', fontSize: 14, fontWeight: '600', marginBottom: 8 },
  videoMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  qualityBadge: { backgroundColor: '#6366f1', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  qualityText: { color: 'white', fontSize: 12, fontWeight: '700' },
  categoryTag: { color: '#6b7280', fontSize: 11 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 60 },
  emptyText: { color: '#9ca3af', fontSize: 16, marginTop: 12 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: { color: '#ef4444', fontSize: 16, fontWeight: '600', marginTop: 12 },
  errorSubtext: { color: '#9ca3af', fontSize: 13, marginTop: 4, textAlign: 'center', paddingHorizontal: 32 },
  retryButton: {
    marginTop: 16, backgroundColor: '#6366f1', paddingHorizontal: 24, paddingVertical: 10, borderRadius: 20,
  },
  retryButtonText: { color: 'white', fontSize: 14, fontWeight: '600' },
});
