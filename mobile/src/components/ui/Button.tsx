import React from "react";
import { ActivityIndicator, Text, TouchableOpacity, ViewStyle } from "react-native";

import { useAppTheme } from "@/components/ui/SafeScreen";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "outline" | "danger";
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  className?: string;
}

export function Button({
  title,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  style,
}: ButtonProps) {
  const theme = useAppTheme();
  const isDisabled = disabled || loading;

  const bg = {
    primary: theme.primary,
    secondary: theme.primaryLight,
    outline: theme.surface,
    danger: theme.danger,
  }[variant];

  const textColor = {
    primary: "#FFFFFF",
    secondary: "#FFFFFF",
    outline: theme.primary,
    danger: "#FFFFFF",
  }[variant];

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onPress}
      disabled={isDisabled}
      style={[
        {
          height: 50,
          borderRadius: 14,
          paddingHorizontal: 20,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: bg,
          borderWidth: variant === "outline" ? 1.5 : 0,
          borderColor: variant === "outline" ? theme.primary : "transparent",
          opacity: isDisabled ? 0.6 : 1,
          shadowColor: variant === "primary" ? theme.primary : "#000",
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: variant === "primary" ? 0.2 : 0.04,
          shadowRadius: 6,
          elevation: variant === "primary" ? 3 : 0,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={{ fontWeight: "700", fontSize: 15, color: textColor }}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}
