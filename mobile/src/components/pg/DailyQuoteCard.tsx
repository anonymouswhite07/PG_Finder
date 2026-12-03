import React from "react";
import { Text, View } from "react-native";

import { LordiconIcon } from "@/components/ui/LordiconIcon";
import { useAppTheme } from "@/components/ui/SafeScreen";
import { DailyQuote } from "@/types";

export function DailyQuoteCard({ quote }: { quote?: DailyQuote | null }) {
  const theme = useAppTheme();
  if (!quote) return null;

  return (
    <View
      style={{
        backgroundColor: theme.primary,
        borderRadius: 22,
        padding: 18,
        marginBottom: 20,
        shadowColor: theme.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.25,
        shadowRadius: 12,
        elevation: 5,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
        <View
          style={{
            width: 30,
            height: 30,
            borderRadius: 15,
            backgroundColor: "rgba(255,255,255,0.22)",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <LordiconIcon name="sparkles" size={22} color="#FFFFFF" />
        </View>
        <Text
          style={{
            fontSize: 11,
            fontWeight: "700",
            textTransform: "uppercase",
            letterSpacing: 1,
            color: "#FFEDD5",
            marginLeft: 8,
          }}
        >
          Daily Motivation · {quote.timezone}
        </Text>
      </View>
      <Text style={{ color: "#FFFFFF", fontSize: 16, fontWeight: "600", lineHeight: 23, marginBottom: 8 }}>
        "{quote.text}"
      </Text>
      <Text style={{ color: "#FFEDD5", fontSize: 12, fontWeight: "700" }}>— {quote.author}</Text>
    </View>
  );
}
