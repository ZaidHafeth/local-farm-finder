import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

async function allowed() {
  // Android 13+ only shows the permission prompt once a channel exists.
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Default',
      // eslint-disable-next-line import/namespace -- enum re-exported with `export *`, which the plugin can't follow
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const { status } = await Notifications.getPermissionsAsync();
  if (status === 'granted') return true;
  return (await Notifications.requestPermissionsAsync()).status === 'granted';
}

/** Shows a phone notification right away. */
export async function notifyNow(title: string, body: string) {
  if (await allowed()) await Notifications.scheduleNotificationAsync({ content: { title, body }, trigger: null });
}

/** Turns the Monday 7 am reminder on or off. Returns false when notifications are not allowed. */
export async function setMondayReminder(on: boolean, title: string, body: string) {
  // ponytail: the reminder is the only scheduled notification, so cancelling all is safe.
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!on) return true;
  if (!(await allowed())) return false;
  await Notifications.scheduleNotificationAsync({
    content: { title, body },
    // weekday 1 is Sunday, so 2 is Monday.
    trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: 2, hour: 7, minute: 0 },
  });
  return true;
}

export const canNotify = true;
