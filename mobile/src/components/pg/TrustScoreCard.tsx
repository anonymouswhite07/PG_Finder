import React from "react";
import { Text, View } from "react-native";

import { Card } from "@/components/ui/Card";
import { LordiconIcon } from "@/components/ui/LordiconIcon";
import { useAppTheme } from "@/components/ui/SafeScreen";
import { TrustScoreBreakdown } from "@/types";

export function TrustScoreCard({
  score,
  breakdown,
}: {
  score: number;
  breakdown?: TrustScoreBreakdown | null;
}) {
  const theme = useAppTheme();
  const barColor =
    score >= 80 ? theme.success : score >= 50 ? theme.primary : theme.danger;

  return (
    <Card style={{ marginBottom: 16 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <LordiconIcon name="shield" size={24} color={theme.primary} />
          <Text style={{ fontSize: 16, fontWeight: "700", color: theme.text, marginLeft: 8 }}>
            PG Trust Score
          </Text>
        </View>
        <Text style={{ fontSize: 18, fontWeight: "800", color: barColor }}>
          {score}/100
        </Text>
      </View>

      <View
        style={{
          height: 10,
          borderRadius: 999,
          backgroundColor: theme.surfaceMuted,
          overflow: "hidden",
          marginBottom: 12,
        }}
      >
        <View style={{ height: "100%", borderRadius: 999, backgroundColor: barColor, width: `${score}%` }} />
      </View>

      {breakdown?.missing_items?.length ? (
        <View style={{ marginBottom: 10 }}>
          <Text style={{ fontSize: 12, fontWeight: "700", color: theme.text, marginBottom: 4 }}>
            Missing for 100% completeness:
          </Text>
          {breakdown.missing_items.map((item, idx) => (
            <Text key={idx} style={{ fontSize: 12, color: theme.textSecondary, marginLeft: 4 }}>
              • {item}
            </Text>
          ))}
        </View>
      ) : (
        <Text style={{ fontSize: 12, color: theme.success, fontWeight: "600", marginBottom: 8 }}>
          All listing completeness criteria provided.
        </Text>
      )}

      <View
        style={{
          backgroundColor: theme.surfaceMuted,
          padding: 10,
          borderRadius: 12,
        }}
      >
        <Text style={{ fontSize: 11, color: theme.textSecondary, lineHeight: 16 }}>
          {breakdown?.disclaimer ??
            "Completeness score based on provided listing details. This does not constitute legal or physical verification."}
        </Text>
      </View>
    </Card>
  );
}
