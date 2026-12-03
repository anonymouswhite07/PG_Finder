import React from "react";
import { FlatList, RefreshControl, Text, TouchableOpacity, View } from "react-native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";

import { PGCard } from "@/components/pg/PGCard";
import { Button } from "@/components/ui/Button";
import { SafeScreen, useAppTheme } from "@/components/ui/SafeScreen";
import { EmptyState, ErrorState, PGCardSkeleton } from "@/components/ui/StateViews";
import { getApiErrorMessage } from "@/services/api";
import { pgService } from "@/services/pg";
import { useCompareStore } from "@/store/compareStore";

export default function FavouritesScreen() {
  const router = useRouter();
  const theme = useAppTheme();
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
    <SafeScreen>
      <View
        style={{
          paddingHorizontal: 20,
          paddingTop: 14,
          paddingBottom: 14,
          backgroundColor: theme.surface,
          borderBottomWidth: 1,
          borderBottomColor: theme.borderSubtle,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View>
          <Text style={{ fontSize: 20, fontWeight: "900", color: theme.text }}>
            Saved Favourites
          </Text>
          <Text style={{ fontSize: 12, color: theme.textSecondary }}>
            Select 2 or more PGs to compare side by side
          </Text>
        </View>
        {selected.length > 0 ? (
          <TouchableOpacity onPress={clear}>
            <Text style={{ fontSize: 12, fontWeight: "700", color: theme.danger }}>
              Clear ({selected.length})
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {favQuery.isLoading ? (
        <View style={{ padding: 20 }}>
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
              tintColor={theme.primary}
              colors={[theme.primary]}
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
        <View
          style={{
            position: "absolute",
            bottom: 16,
            left: 20,
            right: 20,
            backgroundColor: theme.surface,
            padding: 12,
            borderRadius: 18,
            borderWidth: 1.5,
            borderColor: theme.primary,
            shadowColor: theme.primary,
            shadowOpacity: 0.2,
            shadowRadius: 10,
            elevation: 6,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text style={{ fontSize: 14, fontWeight: "800", color: theme.text, marginLeft: 8 }}>
            {selected.length} PGs selected
          </Text>
          <Button title="Compare Now" onPress={handleCompare} />
        </View>
      ) : null}
    </SafeScreen>
  );
}
