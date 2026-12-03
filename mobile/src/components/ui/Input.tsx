import React from "react";
import { Text, TextInput, TextInputProps, View, ViewStyle } from "react-native";

import { useAppTheme } from "@/components/ui/SafeScreen";

interface InputProps extends TextInputProps {
  label: string;
  error?: string;
  containerStyle?: ViewStyle;
  containerClassName?: string;
}

export function Input({ label, error, containerStyle, ...props }: InputProps) {
  const theme = useAppTheme();

  return (
    <View style={[{ marginBottom: 14 }, containerStyle]}>
      <Text style={{ fontSize: 13, fontWeight: "600", color: theme.text, marginBottom: 6 }}>
        {label}
      </Text>
      <TextInput
        placeholderTextColor={theme.textMuted}
        style={{
          minHeight: 48,
          paddingHorizontal: 14,
          paddingVertical: 10,
          borderRadius: 14,
          backgroundColor: theme.surface,
          borderWidth: 1.5,
          borderColor: error ? theme.danger : theme.borderSubtle,
          color: theme.text,
          fontSize: 15,
        }}
        {...props}
      />
      {error ? (
        <Text style={{ fontSize: 12, color: theme.danger, marginTop: 4, fontWeight: "500" }}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
