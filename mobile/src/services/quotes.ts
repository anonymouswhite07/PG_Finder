import { getOfflineDailyQuote } from "@/constants/quotes";
import { api } from "@/services/api";
import { syncQuoteToAndroidWidget } from "@/services/widgetBridge";
import { DailyQuote } from "@/types";

export const quoteService = {
  async getTodayQuote(latestPgName?: string): Promise<DailyQuote> {
    try {
      const { data } = await api.get<DailyQuote>("/quotes/today");
      await syncQuoteToAndroidWidget(data.text, data.author, latestPgName);
      return data;
    } catch {
      const offline = getOfflineDailyQuote();
      await syncQuoteToAndroidWidget(offline.text, offline.author, latestPgName);
      return offline;
    }
  },
};
