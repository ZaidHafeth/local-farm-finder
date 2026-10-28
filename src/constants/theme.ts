/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

// Piedmont pine for actions; red clay only for "last day" items.
export const Colors = {
  light: {
    text: '#1B2420',
    background: '#F4F6F2',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#E3E9E3',
    textSecondary: '#55615A',
    line: '#DCE3DC',
    accent: '#1E5A43',
    onAccent: '#FFFFFF',
    warn: '#A4452C',
  },
  dark: {
    text: '#E8EEE9',
    background: '#111714',
    backgroundElement: '#1B2420',
    backgroundSelected: '#26322C',
    textSecondary: '#A9B5AE',
    line: '#2C3832',
    accent: '#7CC4A2',
    onAccent: '#0F1F18',
    warn: '#F09A80',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
