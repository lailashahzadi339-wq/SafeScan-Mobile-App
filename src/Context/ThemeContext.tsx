
import {
    createContext,
    ReactNode,
    useContext,
    useEffect,
    useMemo,
    useState,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'safescan_theme';

// LIGHT THEME — ARCTIC AURORA
const lightColors = {
  background: '#F4F6FB',
  card: '#FFFFFF',
  primary: '#5367D5',
  primaryLight: '#E8EBFF',
  text: '#18213A',
  secondaryText: '#68738B',
  border: '#E1E6F0',
  success: '#159B8A',
  danger: '#D94C63',
  warningBackground: '#FFF3DD',
  warningText: '#94651D',
  inputBackground: '#FFFFFF',
  tabBackground: '#FFFFFF',
  glassCard: 'rgba(255, 255, 255, 0.82)',
  glassBorder: 'rgba(255, 255, 255, 0.95)',
  glow: 'rgba(83, 103, 213, 0.15)',
};

// DARK THEME — MIDNIGHT AURORA
const darkColors = {
  background: '#0B1020',
  card: '#151F35',
  primary: '#7185FF',
  primaryLight: '#222D55',
  text: '#F0F3FF',
  secondaryText: '#A6B0C8',
  border: '#293653',
  success: '#35C6B5',
  danger: '#FF718B',
  warningBackground: '#40351F',
  warningText: '#F2C879',
  inputBackground: '#18243B',
  tabBackground: '#111A2D',
  glassCard: 'rgba(24, 35, 59, 0.82)',
  glassBorder: 'rgba(155, 173, 220, 0.18)',
  glow: 'rgba(113, 133, 255, 0.20)',
};

type ThemeColors = typeof lightColors;

type ThemeContextType = {
  mode: ThemeMode;
  resolvedTheme: ThemeMode;
  colors: ThemeColors;
  setTheme: (mode: ThemeMode) => Promise<void>;
};

const ThemeContext = createContext<ThemeContextType | undefined>(
  undefined
);

export function ThemeProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [mode, setMode] = useState<ThemeMode>('light');

  useEffect(() => {
    async function loadTheme() {
      try {
        const savedTheme = await AsyncStorage.getItem(
          THEME_STORAGE_KEY
        );

        if (savedTheme === 'light' || savedTheme === 'dark') {
          setMode(savedTheme);
        }
      } catch (error) {
        console.log('Could not load saved theme:', error);
      }
    }

    loadTheme();
  }, []);

  async function setTheme(newMode: ThemeMode) {
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, newMode);
      setMode(newMode);
    } catch (error) {
      console.log('Could not save theme:', error);
    }
  }

  const resolvedTheme = mode;

  const colors =
    resolvedTheme === 'dark' ? darkColors : lightColors;

  const value = useMemo(
    () => ({
      mode,
      resolvedTheme,
      colors,
      setTheme,
    }),
    [mode, resolvedTheme]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      'useAppTheme must be used inside ThemeProvider'
    );
  }

  return context;
}
