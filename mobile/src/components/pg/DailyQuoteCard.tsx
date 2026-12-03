import React from "react";
import { Text, View } from "react-native";
import { Sparkles } from "lucide-react-native";

import { DailyQuote } from "@/types";

export function DailyQuoteCard({ quote }: { quote?: DailyQuote | null }) {
  if (!quote) return null;
  return (
    <View className="bg-indigo-600 dark:bg-indigo-900 rounded-2xl p-4 mb-5 shadow-sm">
      <View className="flex-row items-center mb-2">
        <Sparkles size={16} color="#C7D2FE" />
        <Text className="text-xs font-semibold uppercase tracking-wider text-indigo-200 ml-1.5">
          Daily Motivation · {quote.timezone}
        </Text>
      </View>
      <Text className="text-white text-base font-medium leading-6 mb-2">
        "{quote.text}"
      </Text>
      <Text className="text-indigo-200 text-xs font-semibold">— {quote.author}</Text>
    </View>
  );
}
