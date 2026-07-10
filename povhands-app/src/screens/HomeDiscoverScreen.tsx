import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { HomeScreen } from './HomeScreen';
import { DiscoverScreen } from './DiscoverScreen';

type TabKey = 'home' | 'discover';

export function HomeDiscoverScreen() {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TabKey>('home');

  const onStartRecording = () => navigation.navigate('Recording');

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <View style={styles.headerContent}>
          <Text style={styles.title}>POV Hands</Text>
          <Text style={styles.subtitle}>第一人称视角双手操作视频</Text>
        </View>
        <TouchableOpacity style={styles.recordButton} onPress={onStartRecording}>
          <Ionicons name="camera" size={24} color="white" />
        </TouchableOpacity>
      </View>

      <View style={styles.segmentContainer}>
        <TouchableOpacity
          style={[styles.segmentButton, activeTab === 'home' && styles.segmentButtonActive]}
          onPress={() => setActiveTab('home')}
        >
          <Text style={[styles.segmentText, activeTab === 'home' && styles.segmentTextActive]}>我的视频</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.segmentButton, activeTab === 'discover' && styles.segmentButtonActive]}
          onPress={() => setActiveTab('discover')}
        >
          <Text style={[styles.segmentText, activeTab === 'discover' && styles.segmentTextActive]}>发现</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.tabContent}>
        {activeTab === 'home' ? (
          <HomeScreen hideHeader hideRecordButton />
        ) : (
          <DiscoverScreen hideHeader />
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
