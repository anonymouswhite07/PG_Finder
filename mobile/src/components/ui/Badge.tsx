import React from "react";
import { Text, View } from "react-native";

import { useAppTheme } from "@/components/ui/SafeScreen";

interface BadgeProps {
  label: string;
  tone?: "orange" | "indigo" | "emerald" | "amber" | "slate" | "rose";
}

export function Badge({ label, tone = "orange" }: BadgeProps) {
  const theme = useAppTheme();

  const palette = {
    orange: { bg: theme.primarySoft, text: theme.primary },
    indigo: { bg: theme.primarySoft, text: theme.primary },
    emerald: { bg: theme.successSoft, text: theme.success },
    amber: { bg: theme.amberSoft, text: theme.amber },
    slate: { bg: theme.surfaceMuted, text: theme.textSecondary },
    rose: { bg: theme.dangerSoft, text: theme.danger },
  }[tone];

  return (
    <View
      style={{
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 999,
        backgroundColor: palette.bg,
        alignSelf: "flex-start",
      }}
    >
      <Text style={{ fontSize: 11, fontWeight: "700", color: palette.text }}>{label}</Text>
    </View>
  );
}
