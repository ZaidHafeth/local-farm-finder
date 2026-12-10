import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button, ItemRow, Screen } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { FEED_URL, type Farm } from '@/lib/api';
import { strings, type Lang } from '@/lib/i18n';
import { isFresh } from '@/lib/parse-week';
import { useStore } from '@/lib/store';

export default function ThisWeekScreen() {
  const { lang, farms, status, refresh, following, toggleFollow } = useStore();
  const theme = useTheme();
  const t = strings[lang];
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );
  const now = new Date();
  const fresh = farms
    .map(f => ({ ...f, items: f.items.filter(i => isFresh(i, now)) }))
    .filter(f => f.items.length > 0);

  return (
    <Screen title={t.weekTitle}>
      <ThemedText type="small" themeColor="textSecondary">
        {t.weekNote}
      </ThemedText>

      {status === 'loading' && <ThemedText themeColor="textSecondary">{t.loading}</ThemedText>}
      {status === 'error' && (
        <View style={styles.row}>
          <ThemedText style={[styles.grow, { color: theme.warn }]}>{t.loadError}</ThemedText>
          <Button kind="outline" label={t.retry} onPress={refresh} />
        </View>
      )}
      {status === 'ready' && fresh.length === 0 && <ThemedText>{t.nothingFresh}</ThemedText>}

      {fresh.map(farm => {
        const isFollowing = following.includes(farm.id);
        return (
          <ThemedView key={farm.id} type="backgroundElement" style={styles.farm}>
            <View style={styles.row}>
              <View style={styles.grow}>
                <ThemedText style={styles.name}>{farm.name}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {farm.town}
                </ThemedText>
              </View>
              <Button
                kind="outline"
                selected={isFollowing}
                label={isFollowing ? t.following : t.follow}
                accessibilityLabel={`${isFollowing ? t.following : t.follow} ${farm.name}`}
                onPress={() => toggleFollow(farm.id)}
              />
            </View>
            {farm.items.map(item => (
              <ItemRow key={item.name} item={item} now={now} lang={lang} timeZone={farm.timeZone} />
            ))}
            <PayRow farm={farm} lang={lang} />
          </ThemedView>
        );
      })}

      {status === 'ready' && (
        <ThemedText type="small" themeColor="textSecondary">
          {t.feedNote}{' '}
          <ThemedText
            type="small"
            accessibilityRole="link"
            style={[styles.link, { color: theme.accent }]}
            onPress={() => Linking.openURL(FEED_URL)}>
            {t.feedLink}
          </ThemedText>
        </ThemedText>
      )}
    </Screen>
  );
}

/** How to pay the farmer: a button when the farm gave a payment link, plain text otherwise. */
function PayRow({ farm, lang }: { farm: Farm; lang: Lang }) {
  const t = strings[lang];
  if (farm.pay.length === 0) return null;
  const links = farm.pay.filter(p => p.url);
  const plain = farm.pay
    .filter(p => !p.url)
    .map(p => (p.handle ? `${t.payMethod[p.method]} ${p.handle}` : t.payMethod[p.method]));
  return (
    <View style={styles.pay}>
      <ThemedText type="small" themeColor="textSecondary" style={styles.grow}>
        {[t.pay, plain.join(' · ')].filter(Boolean).join(' ')}
      </ThemedText>
      {links.map(p => (
        <Button
          key={p.method}
          kind="quiet"
          label={t.payMethod[p.method]}
          accessibilityLabel={t.payWith(t.payMethod[p.method], farm.name)}
          onPress={() => Linking.openURL(p.url!)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  farm: { borderRadius: 16, padding: Spacing.three, gap: Spacing.two },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, paddingBottom: Spacing.one },
  grow: { flex: 1 },
  name: { fontSize: 20, lineHeight: 26, fontWeight: 700 },
  pay: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: Spacing.two, paddingTop: Spacing.one },
  link: { textDecorationLine: 'underline' },
});
