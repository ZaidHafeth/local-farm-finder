import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Switch, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button, ItemRow, Screen } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { strings } from '@/lib/i18n';
import { canNotify, setMondayReminder } from '@/lib/notify';
import { parseWeek, type Item } from '@/lib/parse-week';
import { useStore } from '@/lib/store';

export default function PostScreen() {
  const { lang, farms, refresh, publish } = useStore();
  const theme = useTheme();
  const t = strings[lang];
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );
  const [picked, setPicked] = useState<string>();
  const farmId = picked ?? farms[0]?.id;
  const [code, setCode] = useState('');
  const [text, setText] = useState('');
  const [preview, setPreview] = useState<Item[] | null>(null);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<'ok' | 'wrong-code' | 'error' | null>(null);
  const [remind, setRemind] = useState(false);
  const [remindNote, setRemindNote] = useState('');

  const toggleRemind = async (on: boolean) => {
    setRemind(on);
    const ok = await setMondayReminder(on, t.remindTitle, t.remindBody);
    if (!ok) setRemind(false);
    setRemindNote(ok ? '' : t.notificationsOff);
  };

  return (
    <Screen title={t.postTitle}>
      <ThemedText themeColor="textSecondary">{t.postHint}</ThemedText>

      <View style={styles.group}>
        <ThemedText type="smallBold">{t.yourFarm}</ThemedText>
        <View style={styles.wrap}>
          {farms.map(f => (
            <Button
              key={f.id}
              kind="quiet"
              label={f.name}
              selected={f.id === farmId}
              onPress={() => {
                setPicked(f.id);
                setResult(null);
              }}
            />
          ))}
        </View>
      </View>

      <View style={styles.group}>
        <ThemedText type="smallBold">{t.farmCode}</ThemedText>
        <TextInput
          value={code}
          onChangeText={value => {
            setCode(value);
            setResult(null);
          }}
          autoCapitalize="none"
          autoCorrect={false}
          accessibilityLabel={t.farmCode}
          style={[styles.code, { color: theme.text, borderColor: theme.line }]}
        />
        <ThemedText type="small" themeColor="textSecondary">
          {t.codeHint}
        </ThemedText>
      </View>

      <View style={[styles.bubble, { backgroundColor: theme.accent }]}>
        <TextInput
          multiline
          value={text}
          onChangeText={value => {
            setText(value);
            setResult(null);
          }}
          placeholder={t.placeholder}
          placeholderTextColor={theme.onAccent + 'B3'}
          accessibilityLabel={t.postHint}
          style={[styles.input, { color: theme.onAccent }]}
        />
      </View>

      <View style={styles.actions}>
        <Button kind="outline" label={t.read} disabled={!text.trim()} onPress={() => setPreview(parseWeek(text))} />
      </View>

      {preview?.length === 0 && <ThemedText style={{ color: theme.warn }}>{t.noItems}</ThemedText>}

      {preview && preview.length > 0 && (
        <ThemedView type="backgroundElement" style={styles.card}>
          {preview.map(item => (
            <ItemRow key={item.name} item={item} now={new Date()} lang={lang} />
          ))}
          <View style={styles.actions}>
            <Button
              label={t.publish}
              disabled={sending || result === 'ok' || !farmId || !code.trim()}
              onPress={async () => {
                if (!farmId) return;
                setSending(true);
                setResult(await publish(farmId, code.trim(), text));
                setSending(false);
              }}
            />
          </View>
          {result === 'ok' && <ThemedText style={{ color: theme.accent }}>{t.published}</ThemedText>}
          {result === 'wrong-code' && <ThemedText style={{ color: theme.warn }}>{t.wrongCode}</ThemedText>}
          {result === 'error' && <ThemedText style={{ color: theme.warn }}>{t.postError}</ThemedText>}
        </ThemedView>
      )}

      {canNotify && (
        <View style={styles.group}>
          <View style={styles.remind}>
            <ThemedText style={styles.remindLabel}>{t.remind}</ThemedText>
            <Switch
              value={remind}
              onValueChange={toggleRemind}
              accessibilityLabel={t.remind}
              trackColor={{ true: theme.accent }}
            />
          </View>
          {remindNote !== '' && (
            <ThemedText type="small" style={{ color: theme.warn }}>
              {remindNote}
            </ThemedText>
          )}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  group: { gap: Spacing.two },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  // Looks like an outgoing text message, since that is how farmers already share their list.
  bubble: {
    alignSelf: 'flex-end',
    width: '92%',
    borderRadius: 20,
    borderBottomRightRadius: 6,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  input: { minHeight: 120, fontSize: 17, lineHeight: 24, textAlignVertical: 'top' },
  code: { minHeight: 44, maxWidth: 240, fontSize: 17, borderWidth: 1.5, borderRadius: 12, paddingHorizontal: Spacing.three },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: Spacing.two },
  card: { borderRadius: 16, padding: Spacing.three, gap: Spacing.two },
  remind: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.three },
  remindLabel: { flex: 1 },
});
