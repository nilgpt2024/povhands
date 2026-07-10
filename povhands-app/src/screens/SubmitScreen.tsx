import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput, Alert, Share, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import type { VideoItem } from '@/types';
import { OPERATION_TYPES } from '@/data';
import { useVideos } from '@/contexts/VideoContext';
import { useAppConfig } from '@/contexts/AppConfigContext';
import { submitVideo } from '@/api/videos';
import { addMessage } from '@/utils/storage';
import { normalizePlatform, inferPlatformFromUrl } from '@/utils/platform';
import { useDeepLinkUrl } from '@/hooks/useDeepLinkUrl';
import { useClipboardOnFocus } from '@/hooks/useClipboardOnFocus';
import * as Clipboard from 'expo-clipboard';

interface SubmitScreenProps {
  video: VideoItem;
  onBack: () => void;
  onSubmitSuccess: () => void;
}

export function SubmitScreen({ video, onBack, onSubmitSuccess }: SubmitScreenProps) {
  const insets = useSafeAreaInsets();
  const { updateVideo } = useVideos();
  const { categories: CATEGORIES, platforms: PLATFORMS } = useAppConfig();
  const [selectedPlatform, setSelectedPlatform] = useState(video.platform ?? '');
  const [videoUrl, setVideoUrl] = useState(video.videoUrl ?? '');
  const [category, setCategory] = useState(video.category ?? '');
  const [operationType, setOperationType] = useState(video.operationType ?? '');
  const [title, setTitle] = useState(video.title ?? '');
  const [description, setDescription] = useState(video.description ?? '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { url: deepLinkUrl, consume: consumeDeepLink } = useDeepLinkUrl();

  const isUrlLike = useCallback((text: string) => {
    return /^https?:\/\//i.test(text.trim());
  }, []);

  const applyVideoUrl = useCallback((url: string) => {
    setVideoUrl(url);
    // 根据链接自动推断平台
    const inferred = inferPlatformFromUrl(url);
    if (inferred !== 'other') {
      setSelectedPlatform(inferred);
    }
  }, []);

  const pasteFromClipboard = useCallback(async (silent = false) => {
    try {
      const text = await Clipboard.getStringAsync();
      const trimmed = text.trim();
      if (!trimmed) {
        if (!silent) Alert.alert('粘贴板为空', '没有检测到链接');
        return;
      }
      if (!isUrlLike(trimmed)) {
        if (!silent) Alert.alert('未检测到链接', '粘贴板内容不是有效的 URL');
        return;
      }
      applyVideoUrl(trimmed);
      if (!silent) Alert.alert('已粘贴', '视频链接已填入');
    } catch (error) {
      if (!silent) Alert.alert('读取失败', String(error));
    }
  }, [isUrlLike, applyVideoUrl]);

  // 页面进入时若链接为空，尝试读取剪贴板
  useEffect(() => {
    if (videoUrl) return;
    pasteFromClipboard(true).catch(() => {});
  }, [pasteFromClipboard, videoUrl]);

  // Deep Link 回填
  useEffect(() => {
    if (deepLinkUrl) {
      applyVideoUrl(deepLinkUrl);
      consumeDeepLink();
    }
  }, [deepLinkUrl, applyVideoUrl, consumeDeepLink]);

  // 从第三方 App 分享返回后自动读取剪贴板
  useClipboardOnFocus(!isSubmitting && !videoUrl, applyVideoUrl);

  const handleShareVideo = useCallback(async () => {
    if (!video.videoPath) {
      Alert.alert('提示', '视频路径不存在');
      return;
    }
    try {
      await Share.share({
        title: '上传 POVHands 视频',
        message: '我刚刚录制了一段 POV 手部操作视频，现在上传到平台。',
        url: Platform.OS === 'ios' ? video.videoPath : undefined,
      });
    } catch (error) {
      Alert.alert('分享失败', String(error));
    }
  }, [video.videoPath]);

  const handleSubmit = async () => {
    if (!selectedPlatform) {
      Alert.alert('提示', '请选择视频平台');
      return;
    }
    if (!videoUrl) {
      Alert.alert('提示', '请输入视频链接');
      return;
    }
    if (!category) {
      Alert.alert('提示', '请选择分类');
      return;
    }

    setIsSubmitting(true);

    try {
      const submittedAt = new Date().toISOString();
      const updated = await updateVideo(video.videoId, {
        platform: selectedPlatform,
        videoUrl,
        category,
        operationType,
        title,
        description,
        status: 'submitted',
        submittedAt,
      });

      if (!updated) {
        setIsSubmitting(false);
        Alert.alert('提交失败', '本地视频记录不存在');
        return;
      }

      await submitVideo({
        id: updated.videoId,
        videoUrl,
        platform: selectedPlatform,
        category,
        operationType,
        title,
        description,
        duration: updated.duration,
        qualityScore: updated.qualityScore,
        qualityBreakdown: updated.qualityBreakdown,
        submittedAt,
        createdAt: updated.createdAt,
        annotationData: updated,
      });

      await addMessage({
        type: 'submit',
        title: '视频提交成功',
        body: `${title || '未命名视频'} 已同步到 ${selectedPlatform}`,
        data: { videoId: updated.videoId, platform: selectedPlatform },
      });

      Alert.alert('提交成功', '视频信息已保存并同步到平台', [
        { text: '确定', onPress: onSubmitSuccess }
      ]);
    } catch (error) {
      await addMessage({
        type: 'sync',
        title: '视频同步失败',
        body: `${title || '未命名视频'} 本地已保存，但同步到平台失败：${String(error)}`,
        data: { videoId: video.videoId, error: String(error) },
      });
      Alert.alert('同步失败', String(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <TouchableOpacity style={styles.backButton} onPress={onBack}>
          <Ionicons name="arrow-back" size={28} color="white" />
        </TouchableOpacity>
        <Text style={styles.title}>提交视频</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>选择平台</Text>
          <View style={styles.platformGrid}>
            {PLATFORMS.map((platform) => (
              <TouchableOpacity
                key={platform.id}
                style={[styles.platformButton, selectedPlatform === platform.id && styles.platformButtonActive]}
                onPress={() => setSelectedPlatform(platform.id)}
              >
                <MaterialIcons 
                  name={platform.icon as any} 
                  size={24} 
                  color={selectedPlatform === platform.id ? '#6366f1' : '#9ca3af'} 
                />
                <Text style={[styles.platformText, selectedPlatform === platform.id && styles.platformTextActive]}>
                  {platform.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>第一步：分享上传视频</Text>
          <Text style={styles.sectionHint}>
            使用手机系统分享把视频上传到 YouTube / Bilibili / TikTok 等平台
          </Text>
          <TouchableOpacity style={styles.shareButton} onPress={handleShareVideo}>
            <Ionicons name="share-outline" size={20} color="white" />
            <Text style={styles.shareButtonText}>分享视频</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>第二步：回填视频链接</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={[styles.input, styles.inputFlex]}
              placeholder="请输入视频链接"
              placeholderTextColor="#6b7280"
              value={videoUrl}
              onChangeText={setVideoUrl}
              keyboardType="url"
              autoCapitalize="none"
            />
            <TouchableOpacity style={styles.pasteButton} onPress={() => pasteFromClipboard(false)}>
              <Ionicons name="clipboard-outline" size={20} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>选择分类</Text>
          <ScrollView horizontal style={styles.categoryScroll}>
            <View style={styles.categoryList}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.categoryButton, category === cat.id && styles.categoryButtonActive]}
                  onPress={() => setCategory(cat.id)}
                >
                  <Text style={[styles.categoryText, category === cat.id && styles.categoryTextActive]}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>主要操作</Text>
          <ScrollView horizontal style={styles.categoryScroll}>
            <View style={styles.categoryList}>
              {OPERATION_TYPES.map((op) => (
                <TouchableOpacity
                  key={op}
                  style={[styles.categoryButton, operationType === op && styles.categoryButtonActive]}
                  onPress={() => setOperationType(op)}
                >
                  <Text style={[styles.categoryText, operationType === op && styles.categoryTextActive]}>
                    {op}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>视频标题</Text>
          <TextInput
            style={styles.input}
            placeholder="请输入视频标题"
            placeholderTextColor="#6b7280"
            value={title}
            onChangeText={setTitle}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>视频描述</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="请输入视频描述（可选）"
            placeholderTextColor="#6b7280"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
          />
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>视频质量分数</Text>
            <Text style={[styles.infoValue, { color: video.qualityScore >= 80 ? '#22c55e' : '#f59e0b' }]}>
              {video.qualityScore}分
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>自动标注</Text>
            <Text style={styles.infoValue}>已包含手部关键点数据</Text>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 16 }]}>
        <TouchableOpacity style={styles.cancelButton} onPress={onBack}>
          <Text style={styles.cancelButtonText}>取消</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={isSubmitting}>
          <Text style={styles.submitButtonText}>
            {isSubmitting ? '提交中...' : '确认提交'}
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
  title: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  sectionHint: {
    color: '#9ca3af',
    fontSize: 13,
    marginBottom: 12,
    lineHeight: 18,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    backgroundColor: '#10b981',
    borderRadius: 12,
  },
  shareButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  platformGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  platformButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#1f2937',
    borderRadius: 12,
    width: '46%',
  },
  platformButtonActive: {
    backgroundColor: '#6366f1',
  },
  platformText: {
    color: '#9ca3af',
    fontSize: 14,
    fontWeight: '500',
  },
  platformTextActive: {
    color: 'white',
  },
  input: {
    backgroundColor: '#1f2937',
    borderRadius: 12,
    padding: 16,
    color: 'white',
    fontSize: 16,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  inputFlex: {
    flex: 1,
  },
  pasteButton: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textArea: {
    minHeight: 100,
  },
  categoryScroll: {
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  categoryList: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 4,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#1f2937',
    borderRadius: 20,
  },
  categoryButtonActive: {
    backgroundColor: '#6366f1',
  },
  categoryText: {
    color: '#9ca3af',
    fontSize: 14,
    fontWeight: '500',
  },
  categoryTextActive: {
    color: 'white',
  },
  infoCard: {
    backgroundColor: '#1f2937',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
  },
  infoLabel: {
    color: '#9ca3af',
    fontSize: 14,
  },
  infoValue: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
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
