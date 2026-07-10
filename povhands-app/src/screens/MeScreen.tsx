import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProfileScreen } from './ProfileScreen';
import { MessagesScreen } from './MessagesScreen';

type TabKey = 'profile' | 'messages';

export function MeScreen() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TabKey>('profile');

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <Text style={styles.title}>我的</Text>
      </View>

      <View style={styles.segmentContainer}>
        <TouchableOpacity
          style={[styles.segmentButton, activeTab === 'profile' && styles.segmentButtonActive]}
          onPress={() => setActiveTab('profile')}
        >
          <Text style={[styles.segmentText, activeTab === 'profile' && styles.segmentTextActive]}>个人中心</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.segmentButton, activeTab === 'messages' && styles.segmentButtonActive]}
          onPress={() => setActiveTab('messages')}
        >
          <Text style={[styles.segmentText, activeTab === 'messages' && styles.segmentTextActive]}>消息</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabContent}>
        {activeTab === 'profile' ? (
          <ProfileScreen
            hideHeader
            onGoToMessages={() => setActiveTab('messages')}
            onGoToMyVideos={() => navigation.navigate('HomeTab')}
          />
        ) : (
          <MessagesScreen hideHeader />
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
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: 'white',
  },
  segmentContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginVertical: 12,
    backgroundColor: '#1f2937',
    borderRadius: 12,
    padding: 4,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  segmentButtonActive: {
    backgroundColor: '#6366f1',
  },
  segmentText: {
    color: '#9ca3af',
    fontSize: 14,
    fontWeight: '600',
  },
  segmentTextActive: {
    color: 'white',
  },
  tabContent: {
    flex: 1,
  },
});
