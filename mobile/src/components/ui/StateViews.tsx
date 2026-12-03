import React from "react";
import { Text, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { LordiconIcon } from "@/components/ui/LordiconIcon";
import { useAppTheme } from "@/components/ui/SafeScreen";

export function PGCardSkeleton() {
  const theme = useAppTheme();
  return (
    <View
      style={{
        backgroundColor: theme.surface,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: theme.borderSubtle,
        padding: 14,
        marginBottom: 14,
      }}
    >
      <View style={{ height: 170, borderRadius: 14, backgroundColor: theme.surfaceMuted, marginBottom: 12 }} />
      <View style={{ height: 20, width: "66%", borderRadius: 8, backgroundColor: theme.surfaceMuted, marginBottom: 8 }} />
      <View style={{ height: 14, width: "48%", borderRadius: 8, backgroundColor: theme.surfaceMuted }} />
    </View>
  );
}

export function EmptyState({
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const theme = useAppTheme();
  return (
    <View style={{ alignItems: "center", justifyContent: "center", paddingVertical: 48, paddingHorizontal: 24 }}>
      <View
        style={{
          width: 72,
          height: 72,
          borderRadius: 36,
          backgroundColor: theme.primarySoft,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 16,
        }}
      >
        <LordiconIcon name="compass" size={44} color={theme.primary} />
      </View>
      <Text style={{ fontSize: 18, fontWeight: "700", color: theme.text, textAlign: "center", marginBottom: 6 }}>
        {title}
      </Text>
      {subtitle ? (
        <Text style={{ fontSize: 14, color: theme.textSecondary, textAlign: "center", marginBottom: 18, lineHeight: 20 }}>
          {subtitle}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button title={actionLabel} onPress={onAction} variant="outline" />
      ) : null}
    </View>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  const theme = useAppTheme();
  return (
    <View style={{ alignItems: "center", justifyContent: "center", paddingVertical: 44, paddingHorizontal: 24 }}>
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: theme.dangerSoft,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 14,
        }}
      >
        <LordiconIcon name="shield" size={38} color={theme.danger} />
      </View>
      <Text style={{ fontSize: 16, fontWeight: "700", color: theme.text, textAlign: "center", marginBottom: 6 }}>
        Unable to load data
      </Text>
      <Text style={{ fontSize: 14, color: theme.textSecondary, textAlign: "center", marginBottom: 16 }}>
        {message}
      </Text>
      {onRetry ? <Button title="Try Again" onPress={onRetry} /> : null}
    </View>
  );
}

export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; errorMsg: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMsg: "" };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorMsg: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={{ flex: 1, backgroundColor: "#FFF9F5", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <ErrorState
            message={this.state.errorMsg || "An unexpected error occurred."}
            onRetry={() => this.setState({ hasError: false, errorMsg: "" })}
          />
        </View>
      );
    }
    return this.props.children;
  }
}
