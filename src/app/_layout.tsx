import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { CampusColors } from '@/constants/colors';

SplashScreen.preventAutoHideAsync();

// Root navigator: a Stack. The (tabs) group is the first screen of the stack,
// and category/[id] is pushed on top of it (so it opens without the tab bar).
export default function RootLayout() {
  return (
    <ThemeProvider value={DefaultTheme}>
      <AnimatedSplashOverlay />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: CampusColors.primary },
          headerTintColor: CampusColors.textOnPrimary,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: CampusColors.background },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false, title: 'Home' }} />
        <Stack.Screen name="category/[id]" options={{ title: 'Category' }} />
      </Stack>
    </ThemeProvider>
  );
}
