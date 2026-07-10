import React, { useEffect, useRef } from 'react';
import {
  requireNativeComponent,
  UIManager,
  findNodeHandle,
  Platform,
  DeviceEventEmitter,
  type HostComponent,
  type ViewProps,
} from 'react-native';
import type {
  POVCameraViewProps,
  HandDetectionEvent,
  RecordingEvent,
  CameraErrorEvent,
} from './POVCameraTypes';

const LINKING_ERROR =
  'The native POVCameraView component is not available. Make sure to run `npx expo prebuild` and rebuild the app.';

const ComponentName = 'POVCameraView';

const NativePOVCameraView = requireNativeComponent<POVCameraViewProps & ViewProps>(
  ComponentName
) as HostComponent<POVCameraViewProps & ViewProps>;

if (!NativePOVCameraView) {
  throw new Error(LINKING_ERROR);
}

export const POVCameraViewComponent = React.forwardRef<POVCameraViewHandle, POVCameraViewProps>(
  ({ onHandsDetected, onRecordingEvent, onCameraError, ...restProps }, ref) => {
    const nativeRef = useRef<React.ElementRef<typeof NativePOVCameraView>>(null);

    // 原生层目前通过 RCTDeviceEventEmitter 发送全局事件。
    // 当前应用同时只存在一个相机实例，因此直接监听全局事件即可。
    // 若未来需要同时渲染多个相机视图，需要在原生事件中加入 view tag 并按 tag 过滤。
    useEffect(() => {
      const handSub = DeviceEventEmitter.addListener('onHandsDetected', (event: HandDetectionEvent) => {
        onHandsDetected?.(event);
      });
      const recordingSub = DeviceEventEmitter.addListener('onRecordingEvent', (event: RecordingEvent) => {
        onRecordingEvent?.(event);
      });
      const errorSub = DeviceEventEmitter.addListener('onCameraError', (event: CameraErrorEvent) => {
        onCameraError?.(event);
      });

      return () => {
        handSub.remove();
        recordingSub.remove();
        errorSub.remove();
      };
    }, [onHandsDetected, onRecordingEvent, onCameraError]);

    React.useImperativeHandle(ref, () => ({
      startRecording: () => dispatchCommand(nativeRef.current, 'startRecording'),
      stopRecording: () => dispatchCommand(nativeRef.current, 'stopRecording'),
      switchCamera: () => dispatchCommand(nativeRef.current, 'switchCamera'),
    }));

    return <NativePOVCameraView ref={nativeRef} {...restProps} />;
  }
);

POVCameraViewComponent.displayName = 'POVCameraView';

export interface POVCameraViewHandle {
  startRecording: () => void;
  stopRecording: () => void;
  switchCamera: () => void;
}

function dispatchCommand(view: React.ElementRef<typeof NativePOVCameraView> | null, command: string) {
  if (Platform.OS !== 'android' || !view) return;
  const viewId = findNodeHandle(view);
  if (!viewId) return;

  const config = UIManager.getViewManagerConfig(ComponentName);
  if (!config?.Commands?.[command]) return;

  UIManager.dispatchViewManagerCommand(viewId, config.Commands[command], undefined);
}

export default POVCameraViewComponent;
