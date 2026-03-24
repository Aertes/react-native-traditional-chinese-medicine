import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Colors } from '../constants/theme';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,   // 5 分钟缓存
      gcTime: 1000 * 60 * 30,     // 30 分钟 GC
      retry: 2,
    },
  },
});

export default function RootLayout() {
  // 字体加载在开发环境中是可选的
  let loaded = true;
  try {
    const { useFonts: useSystemFonts } = require('expo-font');
    const [fontsLoaded] = useSystemFonts({
      SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
    });
    loaded = fontsLoaded;
  } catch (error) {
    // 开发环境下忽略字体错误
    console.debug('Fonts not available, using system defaults');
  }

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync();
  }, [loaded]);

  if (!loaded) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
              name="herb/[id]"
              options={{
                headerShown: true,
                headerTitle: '药材详情',
                headerTintColor: Colors.vermilion,
                headerStyle: { backgroundColor: Colors.parchment },
                presentation: 'card',
              }}
            />
            <Stack.Screen
              name="formula/[id]"
              options={{
                headerShown: true,
                headerTitle: '方剂详情',
                headerTintColor: Colors.vermilion,
                headerStyle: { backgroundColor: Colors.parchment },
                presentation: 'card',
              }}
            />
            <Stack.Screen
              name="diagnosis/[id]"
              options={{
                headerShown: true,
                headerTitle: 'AI 问诊',
                headerTintColor: Colors.vermilion,
                headerStyle: { backgroundColor: Colors.parchment },
                presentation: 'modal',
              }}
            />
          </Stack>
          <StatusBar style="dark" backgroundColor={Colors.parchment} />
        </GestureHandlerRootView>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
