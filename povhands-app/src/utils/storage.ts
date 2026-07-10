import * as FileSystem from 'expo-file-system';
import type { AnnotationData, AppMessage } from '@/types';

const STORAGE_DIR = `${FileSystem.documentDirectory}povhands/`;
const ANNOTATIONS_DIR = `${STORAGE_DIR}annotations/`;
const VIDEOS_DIR = `${STORAGE_DIR}videos/`;
const THUMBNAILS_DIR = `${STORAGE_DIR}thumbnails/`;
const MESSAGES_FILE = `${STORAGE_DIR}messages.json`;

export async function ensureDirectories() {
  await FileSystem.makeDirectoryAsync(STORAGE_DIR, { intermediates: true });
  await FileSystem.makeDirectoryAsync(ANNOTATIONS_DIR, { intermediates: true });
  await FileSystem.makeDirectoryAsync(VIDEOS_DIR, { intermediates: true });
  await FileSystem.makeDirectoryAsync(THUMBNAILS_DIR, { intermediates: true });
}

export function generateId(): string {
  return `vid_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

export async function saveAnnotationData(data: AnnotationData): Promise<string> {
  await ensureDirectories();
  const path = `${ANNOTATIONS_DIR}${data.videoId}.json`;
  await FileSystem.writeAsStringAsync(path, JSON.stringify(data, null, 2));
  return path;
}

export async function updateAnnotationData(
  videoId: string,
  patch: Partial<AnnotationData>
): Promise<AnnotationData | null> {
  const existing = await loadAnnotationData(videoId);
  if (!existing) return null;
  const updated = { ...existing, ...patch };
  await saveAnnotationData(updated);
  return updated;
}

export async function loadAnnotationData(videoId: string): Promise<AnnotationData | null> {
  const path = `${ANNOTATIONS_DIR}${videoId}.json`;
  try {
    const content = await FileSystem.readAsStringAsync(path);
    return JSON.parse(content) as AnnotationData;
  } catch {
    return null;
  }
}

export async function deleteAnnotationData(videoId: string): Promise<void> {
  const path = `${ANNOTATIONS_DIR}${videoId}.json`;
  try {
    await FileSystem.deleteAsync(path);
  } catch {}
}

export async function listAnnotations(): Promise<AnnotationData[]> {
  try {
    const files = await FileSystem.readDirectoryAsync(ANNOTATIONS_DIR);
    const annotations: AnnotationData[] = [];
    for (const file of files) {
      if (file.endsWith('.json')) {
        const content = await FileSystem.readAsStringAsync(`${ANNOTATIONS_DIR}${file}`);
        annotations.push(JSON.parse(content) as AnnotationData);
      }
    }
    return annotations.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch {
    return [];
  }
}

async function loadMessages(): Promise<AppMessage[]> {
  try {
    const content = await FileSystem.readAsStringAsync(MESSAGES_FILE);
    return JSON.parse(content) as AppMessage[];
  } catch {
    return [];
  }
}

async function saveMessages(messages: AppMessage[]): Promise<void> {
  await ensureDirectories();
  await FileSystem.writeAsStringAsync(MESSAGES_FILE, JSON.stringify(messages, null, 2));
}

export async function addMessage(message: Omit<AppMessage, 'id' | 'createdAt' | 'read'>): Promise<AppMessage> {
  const messages = await loadMessages();
  const newMessage: AppMessage = {
    ...message,
    id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    read: false,
    createdAt: new Date().toISOString(),
  };
  messages.unshift(newMessage);
  // 最多保留 100 条消息
  if (messages.length > 100) messages.length = 100;
  await saveMessages(messages);
  return newMessage;
}

export async function listMessages(): Promise<AppMessage[]> {
  return loadMessages();
}

export async function markMessageRead(messageId: string): Promise<void> {
  const messages = await loadMessages();
  const index = messages.findIndex((m) => m.id === messageId);
  if (index === -1) return;
  messages[index] = { ...messages[index], read: true };
  await saveMessages(messages);
}

export async function markAllMessagesRead(): Promise<void> {
  const messages = await loadMessages();
  const updated = messages.map((m) => ({ ...m, read: true }));
  await saveMessages(updated);
}

export async function deleteMessage(messageId: string): Promise<void> {
  const messages = await loadMessages();
  await saveMessages(messages.filter((m) => m.id !== messageId));
}

export async function clearMessages(): Promise<void> {
  await saveMessages([]);
}

export async function clearAllLocalData(): Promise<void> {
  await FileSystem.deleteAsync(STORAGE_DIR, { idempotent: true });
}
