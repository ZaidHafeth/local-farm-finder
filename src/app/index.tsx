import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button, ItemRow, Screen } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { strings } from '@/lib/i18n';
import { isFresh } from '@/lib/parse-week';
import { useStore } from '@/lib/store';

export default function ThisWeekScreen() {
  const { lang, farms, following, toggleFollow } = useStore();
  const t = strings[lang];
  const now = new Date();
  const fresh = farms
    .map(f => ({ ...f, items: f.items.filter(i => isFresh(i, now)) }))
    .filter(f => f.items.length > 0);

  return (
    <Screen title={t.weekTitle}>
      <ThemedText type="small" themeColor="textSecondary">
        {t.weekNote}
      </ThemedText>

      {fresh.length === 0 && <ThemedText>{t.nothingFresh}</ThemedText>}

      {fresh.map(farm => {
        const isFollowing = following.includes(farm.id);
        return (
          <ThemedView key={farm.id} type="backgroundElement" style={styles.farm}>
            <View style={styles.farmHead}>
              <View style={styles.farmName}>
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
              <ItemRow key={item.name} item={item} now={now} lang={lang} />
            ))}
          </ThemedView>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  farm: { borderRadius: 16, padding: Spacing.three, gap: Spacing.two },
  farmHead: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, paddingBottom: Spacing.one },
  farmName: { flex: 1 },
  name: { fontSize: 20, lineHeight: 26, fontWeight: 700 },
});
