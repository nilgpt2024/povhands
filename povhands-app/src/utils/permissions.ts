import { Platform, PermissionsAndroid } from 'react-native';
import { Camera } from 'expo-camera';

export async function requestCameraPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;
  const { status } = await Camera.requestCameraPermissionsAsync();
  return status === 'granted';
}

export async function requestAudioPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return false;
  const { status } = await Camera.requestMicrophonePermissionsAsync();
  return status === 'granted';
}

export async function requestAllPermissions(): Promise<{ camera: boolean; audio: boolean }> {
  if (Platform.OS !== 'android') {
    return { camera: false, audio: false };
  }

  // 使用原生 requestMultiple 一次性弹出相机+麦克风权限对话框，
  // 避免 expo-camera 连续请求两个权限导致弹窗一闪或被覆盖。
  const result = await PermissionsAndroid.requestMultiple([
    PermissionsAndroid.PERMISSIONS.CAMERA!,
    PermissionsAndroid.PERMISSIONS.RECORD_AUDIO!,
  ]);

  return {
    camera: result[PermissionsAndroid.PERMISSIONS.CAMERA!] === PermissionsAndroid.RESULTS.GRANTED,
    audio: result[PermissionsAndroid.PERMISSIONS.RECORD_AUDIO!] === PermissionsAndroid.RESULTS.GRANTED,
  };
}

export async function checkAllPermissions(): Promise<{ camera: boolean; audio: boolean }> {
  if (Platform.OS !== 'android') {
    return { camera: false, audio: false };
  }

  const [camera, audio] = await Promise.all([
    PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.CAMERA!),
    PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO!),
  ]);

  return { camera, audio };
}
