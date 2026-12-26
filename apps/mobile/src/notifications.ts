import {
  AndroidImportance,
  SchedulableTriggerInputTypes,
  cancelScheduledNotificationAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
} from 'expo-notifications';
import { Platform } from 'react-native';

const CHANNEL_ID = 'recordatorios';
const REMINDER_ID = 'recordatorio-diario';
const HOUR = 20;

setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

interface ReminderState {
  goalMetToday: boolean;
  hasDueCards: boolean;
}

async function ensureChannel() {
  if (Platform.OS === 'android') {
    await setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Recordatorio diario',
      importance: AndroidImportance.DEFAULT,
    });
  }
}

async function cancelReminder() {
  await cancelScheduledNotificationAsync(REMINDER_ID).catch(() => undefined);
}

async function scheduleReminder({ hasDueCards }: ReminderState) {
  await scheduleNotificationAsync({
    identifier: REMINDER_ID,
    content: {
      title: 'Hi-Lo Club',
      body: hasDueCards
        ? 'Tienes repasos pendientes. Tu sesión de hoy dura 3 minutos.'
        : 'Tu sesión de hoy dura 3 minutos.',
    },
    trigger: {
      type: SchedulableTriggerInputTypes.DAILY,
      hour: HOUR,
      minute: 0,
      ...(Platform.OS === 'android' ? { channelId: CHANNEL_ID } : {}),
    },
  });
}

/**
 * Re-sincroniza el recordatorio con el estado: si ya se cumplió la meta de
 * hoy se cancela; si hay permiso y falta la meta, se programa a las 20:00.
 */
export async function syncDailyReminder(state: ReminderState): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await ensureChannel();
    if (state.goalMetToday) {
      await cancelReminder();
      return;
    }
    const { status } = await getPermissionsAsync();
    if (status !== 'granted') return;
    await cancelReminder();
    await scheduleReminder(state);
  } catch (error) {
    console.warn('syncDailyReminder failed', error);
  }
}

/** Pide permiso (una vez, tras la primera lección) y programa si se concede. */
export async function requestPermissionAndSync(state: ReminderState): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await ensureChannel();
    const { status } = await requestPermissionsAsync();
    if (status !== 'granted' || state.goalMetToday) return;
    await cancelReminder();
    await scheduleReminder(state);
  } catch (error) {
    console.warn('requestPermissionAndSync failed', error);
  }
}
