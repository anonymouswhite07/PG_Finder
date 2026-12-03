import { NativeModules, Platform } from "react-native";

interface WidgetStorageModuleType {
  updateWidgetData?: (quoteText: string, quoteAuthor: string, latestPg: string) => Promise<void>;
}

const WidgetStorageModule: WidgetStorageModuleType | undefined =
  NativeModules?.WidgetStorageModule;

export async function syncQuoteToAndroidWidget(
  quoteText: string,
  quoteAuthor: string,
  latestPg = ""
): Promise<void> {
  if (Platform.OS !== "android") return;
  try {
    if (WidgetStorageModule?.updateWidgetData) {
      await WidgetStorageModule.updateWidgetData(quoteText, quoteAuthor, latestPg);
    }
  } catch {
    // Native module is active in Expo dev/release builds
  }
}
