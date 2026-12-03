import React from "react";
import { Text, View } from "react-native";
import { AlertCircle, Inbox } from "lucide-react-native";

import { Button } from "@/components/ui/Button";

export function PGCardSkeleton() {
  return (
    <View className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden mb-4 p-3">
      <View className="h-44 rounded-xl bg-slate-200 dark:bg-slate-800 mb-3" />
      <View className="h-5 w-2/3 rounded bg-slate-200 dark:bg-slate-800 mb-2" />
      <View className="h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-800 mb-3" />
      <View className="flex-row gap-2">
        <View className="h-6 w-16 rounded-full bg-slate-200 dark:bg-slate-800" />
        <View className="h-6 w-20 rounded-full bg-slate-200 dark:bg-slate-800" />
      </View>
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
  return (
    <View className="items-center justify-center py-14 px-6">
      <View className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center mb-4">
        <Inbox size={28} color="#64748B" />
      </View>
      <Text className="text-lg font-semibold text-slate-900 dark:text-white text-center mb-1">
        {title}
      </Text>
      {subtitle ? (
        <Text className="text-sm text-slate-500 dark:text-slate-400 text-center mb-5">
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
  return (
    <View className="items-center justify-center py-12 px-6">
      <View className="w-14 h-14 rounded-full bg-rose-50 dark:bg-rose-950 items-center justify-center mb-3">
        <AlertCircle size={26} color="#E11D48" />
      </View>
      <Text className="text-base font-semibold text-slate-900 dark:text-white text-center mb-1">
        Unable to load data
      </Text>
      <Text className="text-sm text-slate-500 dark:text-slate-400 text-center mb-4">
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
        <View className="flex-1 bg-slate-50 dark:bg-slate-950 items-center justify-center p-6">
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
