import React from "react";
import { Text, TextInput, TextInputProps, View } from "react-native";

interface InputProps extends TextInputProps {
  label: string;
  error?: string;
  containerClassName?: string;
}

export function Input({ label, error, containerClassName = "", ...props }: InputProps) {
  return (
    <View className={`mb-4 ${containerClassName}`}>
      <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
        {label}
      </Text>
      <TextInput
        placeholderTextColor="#94A3B8"
        className={`min-h-[48px] px-4 rounded-xl bg-slate-50 dark:bg-slate-900 border text-slate-900 dark:text-white text-base ${
          error ? "border-rose-500" : "border-slate-200 dark:border-slate-700"
        }`}
        {...props}
      />
      {error ? (
        <Text className="text-xs text-rose-500 mt-1 font-medium">{error}</Text>
      ) : null}
    </View>
  );
}
