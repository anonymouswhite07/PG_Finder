import React from "react";
import { FlatList, RefreshControl, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";

import { PGCard } from "@/components/pg/PGCard";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState, PGCardSkeleton } from "@/components/ui/StateViews";
import { getApiErrorMessage } from "@/services/api";
import { pgService } from "@/services/pg";
import { useCompareStore } from "@/store/compareStore";

export default function FavouritesScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { selected, togglePG, clear, isSelected } = useCompareStore();

  const favQuery = useQuery({
    queryKey: ["favourites"],
    queryFn: pgService.listFavourites,
  });

  const removeMutation = useMutation({
    mutationFn: (pgId: string) => pgService.removeFavourite(pgId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favourites"] });
      queryClient.invalidateQueries({ queryKey: ["pg-home"] });
      queryClient.invalidateQueries({ queryKey: ["pg-explore"] });
    },
  });

  const handleCompare = async () => {
    if (selected.length < 2) return;
    await pgService.saveComparison(selected.map((p) => p.id)).catch(() => {});
    router.push("/pg/compare");
  };

  const items = favQuery.data ?? [];

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950">
      <View className="px-5 pt-4 pb-3 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex-row items-center justify-between">
        <View>
          <Text className="text-xl font-extrabold text-slate-900 dark:text-white">
            Saved Favourites
          </Text>
          <Text className="text-xs text-slate-500 dark:text-slate-400">
            Select 2 or more PGs to compare side by side
          </Text>
        </View>
        {selected.length > 0 ? (
          <Text onPress={clear} className="text-xs font-bold text-rose-500">
            Clear ({selected.length})
          </Text>
        ) : null}
      </View>

      {favQuery.isLoading ? (
        <View className="p-5">
          <PGCardSkeleton />
          <PGCardSkeleton />
        </View>
      ) : favQuery.isError ? (
        <ErrorState
          message={getApiErrorMessage(favQuery.error)}
          onRetry={() => favQuery.refetch()}
        />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 20, paddingBottom: 100 }}
          refreshControl={
            <RefreshControl
              refreshing={favQuery.isRefetching}
              onRefresh={() => favQuery.refetch()}
            />
          }
          ListEmptyComponent={
            <EmptyState
              title="No saved PGs yet"
              subtitle="Tap the heart icon on any PG hostel to save it here for quick comparison."
              actionLabel="Browse PGs"
              onAction={() => router.push("/(user)/explore")}
            />
          }
          renderItem={({ item }) => (
            <PGCard
              pg={item}
              onPress={() => router.push(`/pg/${item.id}`)}
              onToggleFavourite={() => removeMutation.mutate(item.id)}
              showCompareToggle
              isCompared={isSelected(item.id)}
              onToggleCompare={() => togglePG(item)}
            />
          )}
        />
      )}

      {selected.length >= 2 ? (
        <View className="absolute bottom-4 left-5 right-5 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-indigo-200 dark:border-indigo-800 shadow-lg flex-row items-center justify-between">
          <Text className="text-sm font-bold text-slate-900 dark:text-white ml-2">
            {selected.length} PGs selected
          </Text>
          <Button title="Compare Now" onPress={handleCompare} />
        </View>
      ) : null}
    </SafeAreaView>
  );
}
