import React from "react";
import { Text, View } from "react-native";

interface BadgeProps {
  label: string;
  tone?: "indigo" | "emerald" | "amber" | "slate" | "rose";
}

export function Badge({ label, tone = "slate" }: BadgeProps) {
  const styles = {
    indigo: "bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300",
    emerald: "bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300",
    amber: "bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300",
    slate: "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300",
    rose: "bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300",
  }[tone];

  const [bg, darkBg, text, darkText] = styles.split(" ");

  return (
    <View className={`px-2.5 py-1 rounded-full self-start ${bg} ${darkBg}`}>
      <Text className={`text-xs font-semibold ${text} ${darkText}`}>{label}</Text>
    </View>
  );
}
