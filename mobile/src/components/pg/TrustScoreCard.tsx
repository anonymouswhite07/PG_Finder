import React from "react";
import { Text, View } from "react-native";
import { Info, ShieldCheck } from "lucide-react-native";

import { Card } from "@/components/ui/Card";
import { TrustScoreBreakdown } from "@/types";

export function TrustScoreCard({
  score,
  breakdown,
}: {
  score: number;
  breakdown?: TrustScoreBreakdown | null;
}) {
  const barColor =
    score >= 80 ? "bg-emerald-500" : score >= 50 ? "bg-amber-500" : "bg-rose-500";

  return (
    <Card className="mb-4">
      <View className="flex-row items-center justify-between mb-2">
        <View className="flex-row items-center">
          <ShieldCheck size={20} color="#10B981" />
          <Text className="text-base font-bold text-slate-900 dark:text-white ml-2">
            PG Trust Score
          </Text>
        </View>
        <Text className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
          {score}/100
        </Text>
      </View>

      <View className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden mb-3">
        <View className={`h-full rounded-full ${barColor}`} style={{ width: `${score}%` }} />
      </View>

      {breakdown?.missing_items?.length ? (
        <View className="mb-3">
          <Text className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Missing for 100% completeness:
          </Text>
          {breakdown.missing_items.map((item, idx) => (
            <Text key={idx} className="text-xs text-slate-500 dark:text-slate-400 ml-1">
              • {item}
            </Text>
          ))}
        </View>
      ) : (
        <Text className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mb-2">
          All listing completeness criteria provided.
        </Text>
      )}

      <View className="flex-row items-start bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl">
        <Info size={14} color="#64748B" style={{ marginTop: 2 }} />
        <Text className="text-[11px] text-slate-500 dark:text-slate-400 ml-1.5 flex-1">
          {breakdown?.disclaimer ??
            "Completeness score based on provided listing details. This does not constitute legal or physical verification."}
        </Text>
      </View>
    </Card>
  );
}
