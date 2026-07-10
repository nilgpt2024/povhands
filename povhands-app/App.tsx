import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { VideoProvider } from '@/contexts/VideoContext';
import { AppConfigProvider } from '@/contexts/AppConfigContext';
import { AppNavigator } from '@/navigation/AppNavigator';

export default function App() {
  return (
    <AppConfigProvider>
      <VideoProvider>
        <NavigationContainer>
          <StatusBar style="light" />
          <AppNavigator />
        </NavigationContainer>
      </VideoProvider>
    </AppConfigProvider>
  );
}
