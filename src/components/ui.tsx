import { type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { freshLabel, strings, type Lang } from '@/lib/i18n';
import type { Item } from '@/lib/parse-week';
import { useStore } from '@/lib/store';

export function Screen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <ThemedView style={styles.fill}>
      <SafeAreaView style={styles.fill} edges={['top']}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.column}>
            <View style={styles.header}>
              <ThemedText type="subtitle" style={styles.title} accessibilityRole="header">
                {title}
              </ThemedText>
              <LangToggle />
            </View>
            {children}
          </View>
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'outline' | 'quiet';
  selected?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
};

export function Button({ label, onPress, kind = 'primary', selected, disabled, accessibilityLabel }: ButtonProps) {
  const theme = useTheme();
  const filled = kind === 'primary' || selected;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled, selected }}
      style={({ pressed }) => [
        styles.button,
        kind === 'quiet' && !selected
          ? { backgroundColor: theme.backgroundSelected }
          : { borderColor: theme.accent, backgroundColor: filled ? theme.accent : 'transparent' },
        (pressed || disabled) && styles.dim,
      ]}>
      <ThemedText type="smallBold" style={{ color: filled ? theme.onAccent : kind === 'quiet' ? theme.text : theme.accent }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

function LangToggle() {
  const { lang, setLang } = useStore();
  const option = (value: Lang, label: string, name: string) => (
    <Button
      kind="quiet"
      label={label}
      accessibilityLabel={name}
      selected={lang === value}
      onPress={() => setLang(value)}
    />
  );
  return (
    <View style={styles.row}>
      {option('en', 'EN', 'English')}
      {option('es', 'ES', 'Español')}
    </View>
  );
}

export function ItemRow({ item, now, lang, timeZone }: { item: Item; now: Date; lang: Lang; timeZone?: string }) {
  const theme = useTheme();
  const label = freshLabel(item, now, lang, timeZone);
  const lastDay = label === strings[lang].lastDay;
  return (
    <View style={[styles.item, { borderTopColor: theme.line }]}>
      <View style={styles.spread}>
        <ThemedText style={styles.itemName}>{item.name}</ThemedText>
        <ThemedText type="smallBold">{item.price ?? ''}</ThemedText>
      </View>
      <View style={styles.spread}>
        <ThemedText type="small" themeColor="textSecondary">
          {item.qty ?? ''}
        </ThemedText>
        <ThemedText type="small" style={{ color: lastDay ? theme.warn : theme.textSecondary }}>
          {label}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scroll: {
    paddingHorizontal: Spacing.three,
    paddingTop: Platform.OS === 'web' ? 96 : Spacing.three,
    paddingBottom: BottomTabInset + Spacing.four,
    alignItems: 'center',
  },
  column: { width: '100%', maxWidth: MaxContentWidth, gap: Spacing.three },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.two },
  title: { fontSize: 28, lineHeight: 34, flexShrink: 1 },
  row: { flexDirection: 'row', gap: Spacing.one },
  button: {
    minHeight: 44,
    paddingHorizontal: Spacing.three,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dim: { opacity: 0.6 },
  item: { paddingVertical: Spacing.two, borderTopWidth: StyleSheet.hairlineWidth, gap: Spacing.half },
  spread: { flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.three },
  itemName: { fontSize: 17, fontWeight: 700, flexShrink: 1 },
});
