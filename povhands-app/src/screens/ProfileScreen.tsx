import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { listAnnotations, listMessages, clearAllLocalData } from '@/utils/storage';
import type { AnnotationData } from '@/types';

interface ProfileStats {
  totalVideos: number;
  submittedVideos: number;
  totalDuration: number;
  avgQuality: number;
  unreadMessages: number;
}

const MENU_ITEMS: {
  icon: keyof typeof MaterialIcons.glyphMap;
  label: string;
  color: string;
  action: 'videos' | 'messages' | 'clear' | 'about';
  badgeKey?: keyof ProfileStats;
}[] = [
  { icon: 'videocam', label: '我的视频', color: '#6366f1', action: 'videos' },
  { icon: 'mail', label: '消息中心', color: '#22c55e', action: 'messages', badgeKey: 'unreadMessages' },
  { icon: 'delete-forever', label: '清空本地数据', color: '#ef4444', action: 'clear' },
  { icon: 'info', label: '关于', color: '#6b7280', action: 'about' },
];

interface ProfileScreenProps {
  hideHeader?: boolean;
  onGoToMessages?: () => void;
  onGoToMyVideos?: () => void;
}

export function ProfileScreen({ hideHeader = false, onGoToMessages, onGoToMyVideos }: ProfileScreenProps) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const [annotations, setAnnotations] = useState<AnnotationData[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadData = useCallback(async () => {
    const [videos, messages] = await Promise.all([listAnnotations(), listMessages()]);
    setAnnotations(videos);
    setUnreadCount(messages.filter((m) => !m.read).length);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const stats: ProfileStats = useMemo(() => {
    const totalVideos = annotations.length;
    const submittedVideos = annotations.filter((a) => a.status === 'submitted').length;
    const totalDuration = annotations.reduce((sum, a) => sum + (a.duration ?? 0), 0);
    const avgQuality = totalVideos > 0
      ? annotations.reduce((sum, a) => sum + (a.qualityScore ?? 0), 0) / totalVideos
      : 0;
    return {
      totalVideos,
      submittedVideos,
      totalDuration,
      avgQuality: Math.round(avgQuality),
      unreadMessages: unreadCount,
    };
  }, [annotations, unreadCount]);

  const formatDuration = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
    return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
  };

  const handleClearData = useCallback(() => {
    Alert.alert(
      '清空本地数据',
      '确定删除所有本地视频、标注和消息吗？此操作不可恢复。',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '清空',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAllLocalData();
              await loadData();
              Alert.alert('已清空', '所有本地数据已删除');
            } catch (error) {
              Alert.alert('清空失败', String(error));
            }
          },
        },
      ]
    );
  }, [loadData]);

  const handleAbout = useCallback(() => {
    Alert.alert(
      '关于 POVHands',
      `版本：1.0.0\n\nPOVHands 是第一人称双手操作视频数据收集平台。\n\n平台不存储原始视频文件，仅保存元数据与标注数据。`
    );
  }, []);

  const handleMenuPress = useCallback((action: typeof MENU_ITEMS[number]['action']) => {
    switch (action) {
      case 'clear':
        handleClearData();
        break;
      case 'about':
        handleAbout();
        break;
      case 'videos':
        onGoToMyVideos?.();
        break;
      case 'messages':
        onGoToMessages?.();
        break;
    }
  }, [handleClearData, handleAbout, onGoToMyVideos, onGoToMessages]);

  const statCards: { label: string; value: string; icon: keyof typeof MaterialIcons.glyphMap; color: string }[] = [
    { label: '录制视频', value: String(stats.totalVideos), icon: 'videocam', color: '#6366f1' },
    { label: '已提交', value: String(stats.submittedVideos), icon: 'check-circle', color: '#22c55e' },
    { label: '总时长', value: formatDuration(stats.totalDuration), icon: 'timer', color: '#f59e0b' },
    { label: '平均质量', value: `${stats.avgQuality}`, icon: 'high-quality', color: '#06b6d4' },
  ];

  return (
    <View style={styles.container}>
      {!hideHeader && (
        <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
          <Text style={styles.title}>我的</Text>
        </View>
      )}

      <ScrollView style={styles.content}>
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <MaterialIcons name="person" size={40} color="#6366f1" />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.nickname}>POV 贡献者</Text>
            <Text style={styles.bio}>已录制 {stats.totalVideos} 条视频 · 提交 {stats.submittedVideos} 条</Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          {statCards.map((stat) => (
            <View key={stat.label} style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: `${stat.color}20` }]}>
                <MaterialIcons name={stat.icon} size={24} color={stat.color} />
              </View>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        <View style={styles.menuSection}>
          {MENU_ITEMS.map((item, i) => {
            const badge = item.badgeKey ? stats[item.badgeKey] : undefined;
            return (
              <TouchableOpacity
                key={item.label}
                style={[styles.menuItem, i < MENU_ITEMS.length - 1 && styles.menuItemBorder]}
                onPress={() => handleMenuPress(item.action)}
              >
                <View style={styles.menuLeft}>
                  <MaterialIcons name={item.icon} size={22} color={item.color} />
                  <Text style={styles.menuLabel}>{item.label}</Text>
                </View>
                <View style={styles.menuRight}>
                  {!!badge && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{badge}</Text>
                    </View>
                  )}
                  <Ionicons name="chevron-forward" size={20} color="#4b5563" />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.footer}>POVHands · 不存储原始视频</Text>
        <View style={{ height: insets.bottom + 16 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0f' },
  header: { paddingHorizontal: 20 },
  title: { fontSize: 28, fontWeight: '700', color: 'white' },
  content: { flex: 1, paddingHorizontal: 16 },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1f2937',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  avatar: { width: 64, height: 64, borderRadius: 32, backgroundColor: '#374151', alignItems: 'center', justifyContent: 'center' },
  profileInfo: { flex: 1, marginLeft: 16 },
  nickname: { color: 'white', fontSize: 20, fontWeight: '700' },
  bio: { color: '#9ca3af', fontSize: 13, marginTop: 4 },
  statsGrid: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  statCard: { flex: 1, backgroundColor: '#1f2937', borderRadius: 12, padding: 14, alignItems: 'center' },
  statIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  statValue: { color: 'white', fontSize: 20, fontWeight: '700' },
  statLabel: { color: '#9ca3af', fontSize: 12, marginTop: 4 },
  menuSection: { backgroundColor: '#1f2937', borderRadius: 12, marginBottom: 32 },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: '#374151' },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  menuLabel: { color: 'white', fontSize: 16 },
  menuRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#ef4444',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeText: { color: 'white', fontSize: 12, fontWeight: '700' },
  footer: { color: '#4b5563', fontSize: 12, textAlign: 'center', marginBottom: 32 },
});
