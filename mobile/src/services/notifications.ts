import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import { getOfflineDailyQuote } from "@/constants/quotes";
import { api } from "@/services/api";

const DAILY_QUOTE_SCHEDULED_DATE_KEY = "pg_finder_daily_quote_scheduled_v1";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function initializeNotifications(isAuthenticated: boolean): Promise<void> {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    if (finalStatus !== "granted") return;

    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync("pg-alerts", {
        name: "PG Alerts & Daily Quotes",
        importance: Notifications.AndroidImportance.HIGH,
      });
    }

    await scheduleDailyQuoteAt8AMIST();

    if (isAuthenticated) {
      try {
        const tokenData = await Notifications.getDevicePushTokenAsync();
        if (tokenData?.data) {
          await api.post("/notifications/register-device", {
            token: String(tokenData.data),
            platform: Platform.OS === "ios" ? "ios" : "android",
            subscribe_all_users: true,
          });
        }
      } catch {
        // Device push token requires Firebase/APNs native config in production
      }
    }
  } catch {
    // Ignore in unsupported environments
  }
}

/**
 * Schedules the 8:00 AM Asia/Kolkata daily motivational quote notification
 * locally so it works even offline, preventing duplicate schedules per day.
 */
export async function scheduleDailyQuoteAt8AMIST(): Promise<void> {
  const todayIST = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const alreadyScheduled = await AsyncStorage.getItem(DAILY_QUOTE_SCHEDULED_DATE_KEY);
  if (alreadyScheduled === todayIST) return;

  const quote = getOfflineDailyQuote();
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "PG Finder Daily Inspiration",
      body: `"${quote.text}" — ${quote.author}`,
      data: { type: "daily_quote" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 8,
      minute: 0,
    },
  });
  await AsyncStorage.setItem(DAILY_QUOTE_SCHEDULED_DATE_KEY, todayIST);
}
