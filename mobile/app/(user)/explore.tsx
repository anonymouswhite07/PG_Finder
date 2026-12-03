import React, { useEffect, useState } from "react";
import { FlatList, Pressable, RefreshControl, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MapView, { Marker } from "react-native-maps";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { List, Map, Search, SlidersHorizontal } from "lucide-react-native";

import { FilterSheet } from "@/components/pg/FilterSheet";
import { PGCard } from "@/components/pg/PGCard";
import { EmptyState, ErrorState, PGCardSkeleton } from "@/components/ui/StateViews";
import { getApiErrorMessage } from "@/services/api";
import { PGFilterParams, pgService } from "@/services/pg";

export default function ExploreScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string; maxRent?: string }>();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState(params.q || "");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [mapMode, setMapMode] = useState(false);
  const [filters, setFilters] = useState<PGFilterParams>({
    max_rent: params.maxRent ? Number(params.maxRent) : undefined,
    sort_by: "newest",
  });

  useEffect(() => {
    if (params.q !== undefined) setSearch(params.q);
    if (params.maxRent) {
      setFilters((prev) => ({ ...prev, max_rent: Number(params.maxRent) }));
    }
  }, [params.q, params.maxRent]);

  const query = useQuery({
    queryKey: ["pg-explore", search, filters, page],
    queryFn: () =>
      pgService.list({
        ...filters,
        search: search.trim() || undefined,
        page,
        limit: 10,
      }),
  });

  const favMutation = useMutation({
    mutationFn: async ({ id, isFav }: { id: string; isFav: boolean }) => {
      if (isFav) await pgService.removeFavourite(id);
      else await pgService.addFavourite(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pg-explore"] });
      queryClient.invalidateQueries({ queryKey: ["pg-home"] });
      queryClient.invalidateQueries({ queryKey: ["favourites"] });
    },
  });

  const items = query.data?.items ?? [];
  const totalPages = query.data?.pages ?? 1;

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950">
      <View className="px-5 pt-4 pb-3 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800">
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-xl font-extrabold text-slate-900 dark:text-white">
            All PG Hostels
          </Text>
          <View className="flex-row gap-2">
            <Pressable
              onPress={() => setMapMode((m) => !m)}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 flex-row items-center"
            >
              {mapMode ? <List size={16} color="#4F46E5" /> : <Map size={16} color="#4F46E5" />}
              <Text className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 ml-1">
                {mapMode ? "List" : "Map"}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setShowFilters(true)}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 flex-row items-center"
            >
              <SlidersHorizontal size={15} color="#FFFFFF" />
              <Text className="text-xs font-semibold text-white ml-1">Filters</Text>
            </Pressable>
          </View>
        </View>

        <View className="flex-row items-center bg-slate-100 dark:bg-slate-800 rounded-xl px-3 h-11">
          <Search size={17} color="#94A3B8" />
          <TextInput
            placeholder="Search by PG name, city, or locality..."
            placeholderTextColor="#94A3B8"
            value={search}
            onChangeText={(v) => {
              setSearch(v);
              setPage(1);
            }}
            className="flex-1 ml-2 text-slate-900 dark:text-white text-sm"
          />
        </View>
      </View>

      {mapMode ? (
        <MapView
          style={{ flex: 1 }}
          initialRegion={{
            latitude: items[0]?.latitude || 12.9716,
            longitude: items[0]?.longitude || 80.2206,
            latitudeDelta: 0.15,
            longitudeDelta: 0.15,
          }}
        >
          {items
            .filter((p) => p.latitude && p.longitude)
            .map((pg) => (
              <Marker
                key={pg.id}
                coordinate={{ latitude: pg.latitude!, longitude: pg.longitude! }}
                title={pg.name}
                description={`Rs. ${pg.rent_min} - Rs. ${pg.rent_max}`}
                onCalloutPress={() => router.push(`/pg/${pg.id}`)}
              />
            ))}
        </MapView>
      ) : query.isLoading ? (
        <View className="p-5">
          <PGCardSkeleton />
          <PGCardSkeleton />
        </View>
      ) : query.isError ? (
        <ErrorState
          message={getApiErrorMessage(query.error)}
          onRetry={() => query.refetch()}
        />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 20, paddingBottom: 32 }}
          refreshControl={
            <RefreshControl
              refreshing={query.isRefetching}
              onRefresh={() => query.refetch()}
            />
          }
          ListEmptyComponent={
            <EmptyState
              title="No matching PG hostels"
              subtitle="Try adjusting your search or filter criteria."
              actionLabel="Clear Filters"
              onAction={() => {
                setSearch("");
                setFilters({ sort_by: "newest" });
                setPage(1);
              }}
            />
          }
          renderItem={({ item }) => (
            <PGCard
              pg={item}
              onPress={() => router.push(`/pg/${item.id}`)}
              onToggleFavourite={() =>
                favMutation.mutate({ id: item.id, isFav: item.is_favourite })
              }
            />
          )}
          ListFooterComponent={
            totalPages > 1 ? (
              <View className="flex-row items-center justify-center gap-4 mt-2">
                <Pressable
                  disabled={page <= 1}
                  onPress={() => setPage((p) => Math.max(1, p - 1))}
                  className={`px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 ${
                    page <= 1 ? "opacity-40" : ""
                  }`}
                >
                  <Text className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Previous
                  </Text>
                </Pressable>
                <Text className="text-xs font-semibold text-slate-500">
                  Page {page} of {totalPages}
                </Text>
                <Pressable
                  disabled={page >= totalPages}
                  onPress={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className={`px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 ${
                    page >= totalPages ? "opacity-40" : ""
                  }`}
                >
                  <Text className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Next
                  </Text>
                </Pressable>
              </View>
            ) : null
          }
        />
      )}

      <FilterSheet
        visible={showFilters}
        initialFilters={filters}
        onClose={() => setShowFilters(false)}
        onApply={(next) => {
          setFilters(next);
          setPage(1);
        }}
      />
    </SafeAreaView>
  );
}
