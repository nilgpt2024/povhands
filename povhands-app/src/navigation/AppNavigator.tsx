import React from 'react';
import { View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { HomeDiscoverScreen } from '@/screens/HomeDiscoverScreen';
import { RecordingScreen } from '@/screens/RecordingScreen';
import { MeScreen } from '@/screens/MeScreen';
import { VideoDetailScreen } from '@/screens/VideoDetailScreen';
import { SubmitScreen } from '@/screens/SubmitScreen';
import { useVideos } from '@/contexts/VideoContext';
import type { VideoItem } from '@/types';

export type RootStackParamList = {
  MainTabs: undefined;
  Recording: undefined;
  VideoDetail: { video: VideoItem };
  Submit: { video: VideoItem };
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#111118',
          borderTopColor: '#2a2a3a',
          borderTopWidth: 1,
          paddingBottom: 8,
          paddingTop: 8,
          height: 60,
        },
        tabBarActiveTintColor: '#6366f1',
        tabBarInactiveTintColor: '#6b7280',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeDiscoverScreen}
        options={{
          tabBarLabel: '首页',
          tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="RecordTab"
        options={{
          tabBarLabel: '录制+',
          tabBarIcon: ({ color, size }) => <MaterialIcons name="videocam" size={size} color={color} />,
        }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            navigation.navigate('Recording');
          },
        })}
      >
        {() => <View />}
      </Tab.Screen>
      <Tab.Screen
        name="MeTab"
        component={MeScreen}
        options={{
          tabBarLabel: '我的',
          tabBarIcon: ({ color, size }) => <Ionicons name="person" size={size} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  const { saveVideo, removeVideo } = useVideos();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      <Stack.Screen name="Recording">
        {(props) => (
          <RecordingScreen
            onRecordingComplete={(_path, data) => {
              saveVideo(data);
              props.navigation.goBack();
            }}
          />
        )}
      </Stack.Screen>
      <Stack.Screen name="VideoDetail">
        {(props) => {
          const { video } = props.route.params;
          return (
            <VideoDetailScreen
              video={video}
              onBack={() => props.navigation.goBack()}
              onSubmit={(v) => props.navigation.navigate('Submit', { video: v })}
              onDelete={removeVideo}
            />
          );
        }}
      </Stack.Screen>
      <Stack.Screen name="Submit">
        {(props) => {
          const { video } = props.route.params;
          return (
            <SubmitScreen
              video={video}
              onBack={() => props.navigation.goBack()}
              onSubmitSuccess={() => props.navigation.navigate('MainTabs')}
            />
          );
        }}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
