import React from "react";
import { ActivityIndicator, Pressable, Text } from "react-native";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "outline" | "danger";
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}

export function Button({
  title,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  className = "",
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const containerStyles = {
    primary: "bg-indigo-600 active:bg-indigo-700",
    secondary: "bg-emerald-600 active:bg-emerald-700",
    outline: "bg-transparent border border-slate-300 dark:border-slate-700 active:bg-slate-100 dark:active:bg-slate-800",
    danger: "bg-rose-600 active:bg-rose-700",
  }[variant];

  const textStyles = {
    primary: "text-white",
    secondary: "text-white",
    outline: "text-slate-900 dark:text-slate-100",
    danger: "text-white",
  }[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      className={`h-12 rounded-xl px-5 flex-row items-center justify-center ${containerStyles} ${
        isDisabled ? "opacity-60" : ""
      } ${className}`}
    >
      {loading ? (
        <ActivityIndicator color={variant === "outline" ? "#4F46E5" : "#FFFFFF"} />
      ) : (
        <Text className={`font-semibold text-base ${textStyles}`}>{title}</Text>
      )}
    </Pressable>
  );
}
