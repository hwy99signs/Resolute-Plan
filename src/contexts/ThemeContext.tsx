import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'react-native';
import { elitePalette, eliteLightPalette } from '../theme/elite';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeColors {
  background: string;
  surface: string;
  card: string;
  text: string;
  textSecondary: string;
  primary: string;
  primaryLight: string;
  border: string;
  success: string;
  error: string;
  warning: string;
}

interface ThemeContextType {
  themeMode: ThemeMode;
  isDarkMode: boolean;
  colors: ThemeColors;
  setThemeMode: (mode: ThemeMode) => void;
}

const lightColors: ThemeColors = {
  background: eliteLightPalette.background,
  surface: eliteLightPalette.surface,
  card: eliteLightPalette.card,
  text: eliteLightPalette.text,
  textSecondary: eliteLightPalette.textSecondary,
  primary: eliteLightPalette.primary,
  primaryLight: eliteLightPalette.primaryLight,
  border: eliteLightPalette.border,
  success: eliteLightPalette.success,
  error: eliteLightPalette.error,
  warning: eliteLightPalette.warning,
};

const darkColors: ThemeColors = {
  background: elitePalette.background,
  surface: elitePalette.surface,
  card: elitePalette.card,
  text: elitePalette.text,
  textSecondary: elitePalette.textSecondary,
  primary: elitePalette.primary,
  primaryLight: elitePalette.primaryLight,
  border: elitePalette.border,
  success: elitePalette.success,
  error: elitePalette.error,
  warning: elitePalette.warning,
};

const THEME_STORAGE_KEY = '@theme_mode';
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('dark');
  const isDarkMode = themeMode === 'dark' || (themeMode === 'system' && systemColorScheme === 'dark');
  const colors = isDarkMode ? darkColors : lightColors;

  useEffect(() => {
    const loadThemePreference = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') {
          setThemeModeState(savedTheme);
        }
      } catch (error) {
        console.error('Error loading theme preference:', error);
      }
    };
    loadThemePreference();
  }, []);

  const setThemeMode = async (mode: ThemeMode) => {
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch (error) {
      console.error('Error saving theme preference:', error);
    } finally {
      setThemeModeState(mode);
    }
  };

  return (
    <ThemeContext.Provider value={{ themeMode, isDarkMode, colors, setThemeMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
}
