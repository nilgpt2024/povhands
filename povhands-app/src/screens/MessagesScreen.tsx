import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { listMessages, markMessageRead, markAllMessagesRead, deleteMessage, clearMessages } from '@/utils/storage';
import type { AppMessage } from '@/types';

const MESSAGE_META: Record<AppMessage['type'], { icon: keyof typeof MaterialIcons.glyphMap; color: string; label: string }> = {
  submit: { icon: 'check-circle', color: '#22c55e', label: '提交' },
  sync: { icon: 'cloud-done', color: '#6366f1', label: '同步' },
  system: { icon: 'notifications', color: '#06b6d4', label: '系统' },
};

function formatTime(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}小时前`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}天前`;
  return date.toLocaleDateString('zh-CN');
}

interface MessagesScreenProps {
  hideHeader?: boolean;
}

export function MessagesScreen({ hideHeader = false }: MessagesScreenProps) {
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<AppMessage[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    const data = await listMessages();
    setMessages(data);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const handlePress = useCallback(async (message: AppMessage) => {
    if (!message.read) {
      await markMessageRead(message.id);
      await load();
    }
  }, [load]);

  const handleDelete = useCallback(async (messageId: string) => {
    Alert.alert('删除消息', '确定删除这条消息吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '删除',
        style: 'destructive',
        onPress: async () => {
          await deleteMessage(messageId);
          await load();
        },
      },
    ]);
  }, [load]);

  const handleMarkAllRead = useCallback(async () => {
    await markAllMessagesRead();
    await load();
  }, [load]);

  const handleClearAll = useCallback(() => {
    Alert.alert('清空消息', '确定清空所有消息吗？此操作不可恢复。', [
      { text: '取消', style: 'cancel' },
      {
        text: '清空',
        style: 'destructive',
        onPress: async () => {
          await clearMessages();
          await load();
        },
      },
    ]);
  }, [load]);

  const unreadCount = messages.filter((m) => !m.read).length;
  const meta = MESSAGE_META;

  const renderItem = ({ item }: { item: AppMessage }) => {
    const config = meta[item.type];
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => handlePress(item)}
        onLongPress={() => handleDelete(item.id)}
        style={[styles.messageCard, !item.read && styles.messageCardUnread]}
      >
        <View style={[styles.iconCircle, { backgroundColor: `${config.color}20` }]}>
          <MaterialIcons name={config.icon} size={24} color={config.color} />
        </View>
        <View style={styles.messageBody}>
          <View style={styles.messageHeader}>
            <View style={styles.titleRow}>
              {!item.read && <View style={styles.unreadDot} />}
              <Text style={styles.messageTitle}>{item.title}</Text>
            </View>
            <Text style={styles.messageTime}>{formatTime(item.createdAt)}</Text>
          </View>
          <Text style={styles.messageDesc}>{item.body}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {!hideHeader && (
        <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
          <View>
            <Text style={styles.title}>消息</Text>
            <Text style={styles.subtitle}>
              {unreadCount > 0 ? `${unreadCount} 条未读` : '提交、同步与系统通知'}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.iconButton} onPress={handleMarkAllRead} disabled={unreadCount === 0}>
              <Ionicons name="mail-open-outline" size={22} color={unreadCount > 0 ? 'white' : '#6b7280'} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.iconButton} onPress={handleClearAll} disabled={messages.length === 0}>
              <Ionicons name="trash-outline" size={22} color={messages.length > 0 ? '#ef4444' : '#6b7280'} />
            </TouchableOpacity>
          </View>
        </View>
      )}

      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 32 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#6366f1" />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <MaterialIcons name="notifications-none" size={64} color="#4b5563" />
            <Text style={styles.emptyText}>暂无消息</Text>
            <Text style={styles.emptySubtext}>提交视频或系统通知会显示在这里</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0f' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
  },
  title: { fontSize: 28, fontWeight: '700', color: 'white' },
  subtitle: { fontSize: 14, color: '#9ca3af', marginTop: 4 },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1f2937',
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: { padding: 16, paddingBottom: 32 },
  messageCard: {
    flexDirection: 'row',
    gap: 14,
    padding: 16,
    backgroundColor: '#1f2937',
    borderRadius: 12,
    marginBottom: 10,
    borderLeftWidth: 3,
    borderLeftColor: 'transparent',
  },
  messageCardUnread: {
    backgroundColor: '#111827',
    borderLeftColor: '#6366f1',
  },
  iconCircle: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  messageBody: { flex: 1 },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, marginRight: 8 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#6366f1' },
  messageTitle: { color: 'white', fontSize: 15, fontWeight: '600' },
  messageTime: { color: '#6b7280', fontSize: 12 },
  messageDesc: { color: '#9ca3af', fontSize: 13, lineHeight: 18 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 100 },
  emptyText: { color: 'white', fontSize: 20, fontWeight: '600', marginTop: 16 },
  emptySubtext: { color: '#9ca3af', fontSize: 14, marginTop: 8, textAlign: 'center' },
});
