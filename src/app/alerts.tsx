import { useFocusEffect } from 'expo-router';
import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Screen } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { locale, strings } from '@/lib/i18n';
import { useStore } from '@/lib/store';

export default function AlertsScreen() {
  const { lang, alerts, farms, markAllRead } = useStore();
  const t = strings[lang];
  useFocusEffect(markAllRead);

  return (
    <Screen title={t.alertsTitle}>
      {alerts.length === 0 && <ThemedText themeColor="textSecondary">{t.noAlerts}</ThemedText>}
      {alerts.map(a => {
        const farm = farms.find(f => f.id === a.farmId);
        return (
          <ThemedView key={a.id} type="backgroundElement" style={styles.alert}>
            <ThemedText style={styles.text}>{t.posted(farm?.name ?? '', a.count)}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {a.at.toLocaleString(locale(lang), { weekday: 'long', hour: 'numeric', minute: '2-digit' })}
            </ThemedText>
          </ThemedView>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  alert: { borderRadius: 16, padding: Spacing.three, gap: Spacing.half },
  text: { fontWeight: 600 },
});
