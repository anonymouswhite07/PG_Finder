import React from "react";
import { View, ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DARK_THEME, LIGHT_THEME } from "@/constants/theme";
import { useThemeStore } from "@/store/themeStore";

export function useAppTheme() {
  const isDark = useThemeStore((s) => s.isDark);
  return isDark ? DARK_THEME : LIGHT_THEME;
}

export function SafeScreen({
  children,
  style,
  backgroundColor,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  backgroundColor?: string;
}) {
  const insets = useSafeAreaInsets();
  const theme = useAppTheme();

  return (
    <View
      style={[
        {
          flex: 1,
          paddingTop: insets.top,
          backgroundColor: backgroundColor ?? theme.bg,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
