import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../api/client';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestPermissions(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function scheduleReminders() {
  await Notifications.cancelAllScheduledNotificationsAsync();

  const userId = await AsyncStorage.getItem('userId');
  const userName = await AsyncStorage.getItem('userName');
  if (!userId) return;

  let medicines: any[] = [];
  try {
    medicines = await api.getMedicines(userId);
  } catch {
    return;
  }

  if (!medicines?.length) return;

  const greeting = userName ? `Hey ${userName}` : 'Hey there';

  for (const med of medicines) {
    const schedules = med.schedules || [];
    for (const sched of schedules) {
      if (!sched.time) continue;
      const [hours, minutes] = sched.time.split(':').map(Number);

      const slotLabel = sched.meal_anchor
        ? sched.meal_anchor.charAt(0).toUpperCase() + sched.meal_anchor.slice(1)
        : 'Custom';

      await Notifications.scheduleNotificationAsync({
        content: {
          title: `${greeting}, time for ${med.name}!`,
          body: `${med.dosage} \u2022 ${slotLabel} dose`,
          data: { medicineId: med.id, scheduleId: sched.id },
          sound: 'default',
          ...(Platform.OS === 'android' ? { priority: Notifications.AndroidNotificationPriority.HIGH } : {}),
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: hours,
          minute: minutes,
        },
      });
    }
  }
}

export async function setupNotifications() {
  const granted = await requestPermissions();
  if (!granted) return;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('reminders', {
      name: 'Medication Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#5B2D8E',
      sound: 'default',
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    });
  }

  await scheduleReminders();
}
