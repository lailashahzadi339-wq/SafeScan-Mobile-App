
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider as RouterThemeProvider,
  Stack,
} from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import {
  ThemeProvider as AppThemeProvider,
  useAppTheme,
} from '@/Context/ThemeContext';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { resolvedTheme } = useAppTheme();

  return (
    <RouterThemeProvider
      value={resolvedTheme === 'dark' ? DarkTheme : DefaultTheme}
    >
      <AnimatedSplashOverlay />

      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="sms-checker" />
        <Stack.Screen name="qr-scanner" />
      </Stack>
    </RouterThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AppThemeProvider>
      <RootNavigator />
    </AppThemeProvider>
  );
}
