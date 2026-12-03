
import { Ionicons } from '@expo/vector-icons';
import { Slot, usePathname, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppTheme } from '@/Context/ThemeContext';

const tabs = [
  { name: 'Home', route: '/', icon: 'home', outline: 'home-outline', path: '/' },
  { name: 'Explore', route: '/explore', icon: 'compass', outline: 'compass-outline', path: '/explore' },
  { name: 'History', route: '/history', icon: 'time', outline: 'time-outline', path: '/history' },
  { name: 'Settings', route: '/settings', icon: 'settings', outline: 'settings-outline', path: '/settings' },
] as const;

export default function AppTabs() {
  const { colors, resolvedTheme } = useAppTheme();
  const pathname = usePathname();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const isDark = resolvedTheme === 'dark';

  return (
    <View style={styles.container}>
      <View style={styles.screen}>
        <Slot />
      </View>

      <View
        style={[
          styles.bottomArea,
          { paddingBottom: Math.max(insets.bottom, 10) },
        ]}
      >
        <View
          style={[
            styles.tabBar,
            {
              backgroundColor: colors.tabBackground,
              borderColor: colors.border,
            },
            isDark ? styles.darkShadow : styles.lightShadow,
          ]}
        >
          {tabs.map((tab) => {
            const active =
              tab.path === '/'
                ? pathname === '/' || pathname === '/index'
                : pathname === tab.path ||
                  pathname.startsWith(tab.path + '/');

            return (
              <Pressable
                key={tab.name}
                onPress={() => router.navigate(tab.route)}
                style={styles.tab}
                accessibilityRole="button"
                accessibilityLabel={tab.name}
                accessibilityState={{ selected: active }}
              >
                <Ionicons
                  name={active ? tab.icon : tab.outline}
                  size={25}
                  color={active ? colors.primary : colors.secondaryText}
                />

                <View
                  style={[
                    styles.dot,
                    {
                      backgroundColor: active
                        ? colors.primary
                        : 'transparent',
                    },
                  ]}
                />
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  screen: {
    flex: 1,
  },
  bottomArea: {
    alignItems: 'center',
    paddingTop: 8,
    paddingHorizontal: 20,
  },
  tabBar: {
    width: '100%',
    maxWidth: 430,
    height: 66,
    borderRadius: 40,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 12,
  },
  tab: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  lightShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.10,
    shadowRadius: 10,
    elevation: 6,
  },
  darkShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.30,
    shadowRadius: 10,
    elevation: 6,
  },
});
