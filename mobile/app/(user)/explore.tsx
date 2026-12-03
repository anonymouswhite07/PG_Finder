import React, { useEffect, useState } from "react";
import { FlatList, Platform, RefreshControl, Text, TextInput, TouchableOpacity, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { List, Map as MapIcon } from "lucide-react-native";

import { FilterSheet } from "@/components/pg/FilterSheet";
import { PGCard } from "@/components/pg/PGCard";
import { LordiconIcon } from "@/components/ui/LordiconIcon";
import { SafeScreen, useAppTheme } from "@/components/ui/SafeScreen";
import { EmptyState, ErrorState, PGCardSkeleton } from "@/components/ui/StateViews";
import { getApiErrorMessage } from "@/services/api";
import { PGFilterParams, pgService } from "@/services/pg";

const HAS_REAL_MAPS_KEY =
  Boolean(process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY) &&
  process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY !== "your-google-maps-api-key";

export default function ExploreScreen() {
  const router = useRouter();
  const theme = useAppTheme();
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
    <SafeScreen>
      <View
        style={{
          paddingHorizontal: 20,
          paddingTop: 14,
          paddingBottom: 14,
          backgroundColor: theme.surface,
          borderBottomWidth: 1,
          borderBottomColor: theme.borderSubtle,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <Text style={{ fontSize: 20, fontWeight: "900", color: theme.text }}>
            All PG Hostels
          </Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TouchableOpacity
              onPress={() => setMapMode((m) => !m)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 7,
                borderRadius: 12,
                backgroundColor: theme.primarySoft,
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              {mapMode ? <List size={16} color={theme.primary} /> : <MapIcon size={16} color={theme.primary} />}
              <Text style={{ fontSize: 12, fontWeight: "700", color: theme.primary, marginLeft: 5 }}>
                {mapMode ? "List" : "Map"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setShowFilters(true)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 7,
                borderRadius: 12,
                backgroundColor: theme.primary,
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <LordiconIcon name="sliders" size={18} color="#FFFFFF" />
              <Text style={{ fontSize: 12, fontWeight: "700", color: "#FFFFFF", marginLeft: 4 }}>
                Filters
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: theme.bg,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: theme.borderSubtle,
            paddingHorizontal: 12,
            height: 44,
          }}
        >
          <LordiconIcon name="search" size={20} color={theme.primary} />
          <TextInput
            placeholder="Search by PG name, city, or locality..."
            placeholderTextColor={theme.textMuted}
            value={search}
            onChangeText={(v) => {
              setSearch(v);
              setPage(1);
            }}
            style={{ flex: 1, marginLeft: 8, color: theme.text, fontSize: 14 }}
          />
        </View>
      </View>

      {mapMode ? (
        Platform.OS === "ios" || HAS_REAL_MAPS_KEY ? (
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
        ) : (
          <View style={{ flex: 1, padding: 20 }}>
            <Text style={{ fontSize: 14, fontWeight: "700", color: theme.text, marginBottom: 12 }}>
              PG Locations ({items.length}) — Add EXPO_PUBLIC_GOOGLE_MAPS_API_KEY for live map tiles
            </Text>
            <FlatList
              data={items}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <PGCard pg={item} onPress={() => router.push(`/pg/${item.id}`)} />
              )}
            />
          </View>
        )
      ) : query.isLoading ? (
        <View style={{ padding: 20 }}>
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
              tintColor={theme.primary}
              colors={[theme.primary]}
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
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 14, marginTop: 8 }}>
                <TouchableOpacity
                  disabled={page <= 1}
                  onPress={() => setPage((p) => Math.max(1, p - 1))}
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 8,
                    borderRadius: 12,
                    backgroundColor: theme.surface,
                    borderWidth: 1,
                    borderColor: theme.borderSubtle,
                    opacity: page <= 1 ? 0.4 : 1,
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: "700", color: theme.text }}>Previous</Text>
                </TouchableOpacity>
                <Text style={{ fontSize: 12, fontWeight: "700", color: theme.textSecondary }}>
                  Page {page} of {totalPages}
                </Text>
                <TouchableOpacity
                  disabled={page >= totalPages}
                  onPress={() => setPage((p) => Math.min(totalPages, p + 1))}
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 8,
                    borderRadius: 12,
                    backgroundColor: theme.surface,
                    borderWidth: 1,
                    borderColor: theme.borderSubtle,
                    opacity: page >= totalPages ? 0.4 : 1,
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: "700", color: theme.text }}>Next</Text>
                </TouchableOpacity>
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
    </SafeScreen>
  );
}
