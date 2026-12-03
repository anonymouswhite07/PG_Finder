import React, { useEffect, useState } from "react";
import { Pressable, RefreshControl, ScrollView, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { Calculator, ChevronDown, MapPin, Search } from "lucide-react-native";

import { DailyQuoteCard } from "@/components/pg/DailyQuoteCard";
import { LocationPickerModal } from "@/components/pg/LocationPickerModal";
import { PGCard } from "@/components/pg/PGCard";
import { RentBudgetCalculatorModal } from "@/components/pg/RentBudgetCalculatorModal";
import { EmptyState, ErrorState, PGCardSkeleton } from "@/components/ui/StateViews";
import { getApiErrorMessage } from "@/services/api";
import { authService } from "@/services/auth";
import { pgService } from "@/services/pg";
import { quoteService } from "@/services/quotes";
import { useLocationStore } from "@/store/locationStore";

export default function UserHomeScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { city, locality, latitude, longitude, setLocation, setPermissionStatus } =
    useLocationStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [showLocModal, setShowLocModal] = useState(false);
  const [showCalcModal, setShowCalcModal] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          setPermissionStatus("denied");
          return;
        }
        setPermissionStatus("granted");
        const pos = await Location.getCurrentPositionAsync({});
        const geo = await Location.reverseGeocodeAsync({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
        if (geo.length > 0) {
          setLocation({
            city: geo[0].city || geo[0].subregion || "Chennai",
            locality: geo[0].district || geo[0].street || "",
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        }
      } catch {
        setPermissionStatus("denied");
      }
    })();
  }, [setLocation, setPermissionStatus]);

  const profileQuery = useQuery({
    queryKey: ["user-profile"],
    queryFn: authService.getMyProfile,
  });

  const nearbyQuery = useQuery({
    queryKey: ["pg-home", city, locality, latitude, longitude],
    queryFn: () =>
      pgService.list({
        city,
        locality: locality || undefined,
        lat: latitude ?? undefined,
        lng: longitude ?? undefined,
        limit: 10,
      }),
  });

  const recentViewedQuery = useQuery({
    queryKey: ["pg-recently-viewed"],
    queryFn: pgService.getRecentlyViewed,
  });

  const latestPgName = nearbyQuery.data?.items?.[0]?.name;
  const quoteQuery = useQuery({
    queryKey: ["daily-quote", latestPgName],
    queryFn: () => quoteService.getTodayQuote(latestPgName),
  });

  const favMutation = useMutation({
    mutationFn: async ({ id, isFav }: { id: string; isFav: boolean }) => {
      if (isFav) await pgService.removeFavourite(id);
      else await pgService.addFavourite(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pg-home"] });
      queryClient.invalidateQueries({ queryKey: ["pg-explore"] });
      queryClient.invalidateQueries({ queryKey: ["favourites"] });
    },
  });

  const firstName = profileQuery.data?.full_name?.split(" ")[0] || "Explorer";
  const items = nearbyQuery.data?.items ?? [];

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950">
      <ScrollView
        contentContainerClassName="p-5 pb-10"
        refreshControl={
          <RefreshControl
            refreshing={nearbyQuery.isRefetching}
            onRefresh={() => {
              nearbyQuery.refetch();
              quoteQuery.refetch();
              recentViewedQuery.refetch();
            }}
          />
        }
      >
        {/* Header Greeting & Location Selector */}
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-1 mr-3">
            <Text className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Welcome back, {firstName}
            </Text>
            <Pressable
              onPress={() => setShowLocModal(true)}
              className="flex-row items-center mt-1"
            >
              <MapPin size={18} color="#4F46E5" />
              <Text className="text-lg font-extrabold text-slate-900 dark:text-white ml-1.5" numberOfLines={1}>
                {locality ? `${locality}, ${city}` : city}
              </Text>
              <ChevronDown size={18} color="#64748B" style={{ marginLeft: 4 }} />
            </Pressable>
          </View>

          <Pressable
            onPress={() => setShowCalcModal(true)}
            className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 items-center justify-center"
          >
            <Calculator size={19} color="#4F46E5" />
          </Pressable>
        </View>

        {/* Search Bar */}
        <View className="flex-row items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl px-3.5 h-12 mb-5">
          <Search size={18} color="#94A3B8" />
          <TextInput
            placeholder="Search PG name, area, or city..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={() =>
              router.push({ pathname: "/(user)/explore", params: { q: searchQuery } })
            }
            returnKeyType="search"
            className="flex-1 ml-2.5 text-slate-900 dark:text-white text-sm"
          />
        </View>

        {/* Daily Motivational Quote */}
        <DailyQuoteCard quote={quoteQuery.data} />

        {/* Nearby & Featured PGs */}
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-lg font-bold text-slate-900 dark:text-white">
            Nearby PG Hostels
          </Text>
          <Pressable onPress={() => router.push("/(user)/explore")}>
            <Text className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
              See All
            </Text>
          </Pressable>
        </View>

        {nearbyQuery.isLoading ? (
          <>
            <PGCardSkeleton />
            <PGCardSkeleton />
          </>
        ) : nearbyQuery.isError ? (
          <ErrorState
            message={getApiErrorMessage(nearbyQuery.error)}
            onRetry={() => nearbyQuery.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            title="No PG hostels available in this location."
            subtitle="Try switching to another area or browse all PGs."
            actionLabel="Change Location"
            onAction={() => setShowLocModal(true)}
          />
        ) : (
          items.map((pg) => (
            <PGCard
              key={pg.id}
              pg={pg}
              onPress={() => router.push(`/pg/${pg.id}`)}
              onToggleFavourite={() =>
                favMutation.mutate({ id: pg.id, isFav: pg.is_favourite })
              }
            />
          ))
        )}

        {/* Recently Viewed */}
        {recentViewedQuery.data && recentViewedQuery.data.length > 0 ? (
          <View className="mt-4">
            <Text className="text-lg font-bold text-slate-900 dark:text-white mb-3">
              Recently Viewed
            </Text>
            {recentViewedQuery.data.slice(0, 3).map((pg) => (
              <PGCard
                key={`recent-${pg.id}`}
                pg={pg}
                onPress={() => router.push(`/pg/${pg.id}`)}
              />
            ))}
          </View>
        ) : null}
      </ScrollView>

      <LocationPickerModal
        visible={showLocModal}
        onClose={() => setShowLocModal(false)}
        onSelect={(newCity, newLocality) =>
          setLocation({ city: newCity, locality: newLocality, latitude: null, longitude: null })
        }
      />

      <RentBudgetCalculatorModal
        visible={showCalcModal}
        onClose={() => setShowCalcModal(false)}
        onApplyBudget={(maxRent) =>
          router.push({ pathname: "/(user)/explore", params: { maxRent: String(maxRent) } })
        }
      />
    </SafeAreaView>
  );
}
