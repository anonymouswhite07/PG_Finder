import React, { useEffect, useState } from "react";
import { RefreshControl, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { Calculator, ChevronDown } from "lucide-react-native";

import { DailyQuoteCard } from "@/components/pg/DailyQuoteCard";
import { LocationPickerModal } from "@/components/pg/LocationPickerModal";
import { PGCard } from "@/components/pg/PGCard";
import { RentBudgetCalculatorModal } from "@/components/pg/RentBudgetCalculatorModal";
import { LordiconIcon } from "@/components/ui/LordiconIcon";
import { SafeScreen, useAppTheme } from "@/components/ui/SafeScreen";
import { EmptyState, ErrorState, PGCardSkeleton } from "@/components/ui/StateViews";
import { getApiErrorMessage } from "@/services/api";
import { authService } from "@/services/auth";
import { pgService } from "@/services/pg";
import { quoteService } from "@/services/quotes";
import { useLocationStore } from "@/store/locationStore";

export default function UserHomeScreen() {
  const router = useRouter();
  const theme = useAppTheme();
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

  const firstName = profileQuery.data?.full_name?.split(" ")?.[0] || "Explorer";
  const items = nearbyQuery.data?.items ?? [];

  return (
    <SafeScreen>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        refreshControl={
          <RefreshControl
            tintColor={theme.primary}
            colors={[theme.primary]}
            refreshing={nearbyQuery.isRefetching}
            onRefresh={() => {
              nearbyQuery.refetch();
              quoteQuery.refetch();
              recentViewedQuery.refetch();
            }}
          />
        }
      >
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text style={{ fontSize: 12, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.8, color: theme.primary }}>
              Welcome back, {firstName}
            </Text>
            <TouchableOpacity
              onPress={() => setShowLocModal(true)}
              style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}
            >
              <LordiconIcon name="location" size={22} color={theme.primary} />
              <Text style={{ fontSize: 18, fontWeight: "800", color: theme.text, marginLeft: 6 }} numberOfLines={1}>
                {locality ? `${locality}, ${city}` : city}
              </Text>
              <ChevronDown size={18} color={theme.textSecondary} style={{ marginLeft: 4 }} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={() => setShowCalcModal(true)}
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              backgroundColor: theme.surface,
              borderWidth: 1,
              borderColor: theme.borderSubtle,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Calculator size={20} color={theme.primary} />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: theme.surface,
            borderWidth: 1.5,
            borderColor: theme.borderSubtle,
            borderRadius: 16,
            paddingHorizontal: 14,
            height: 50,
            marginBottom: 18,
          }}
        >
          <LordiconIcon name="search" size={22} color={theme.primary} />
          <TextInput
            placeholder="Search PG name, area, or city..."
            placeholderTextColor={theme.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={() =>
              router.push({ pathname: "/(user)/explore", params: { q: searchQuery } })
            }
            returnKeyType="search"
            style={{ flex: 1, marginLeft: 10, color: theme.text, fontSize: 14 }}
          />
        </View>

        <DailyQuoteCard quote={quoteQuery.data} />

        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <Text style={{ fontSize: 18, fontWeight: "800", color: theme.text }}>
            Nearby PG Hostels
          </Text>
          <TouchableOpacity onPress={() => router.push("/(user)/explore")}>
            <Text style={{ fontSize: 14, fontWeight: "700", color: theme.primary }}>See All</Text>
          </TouchableOpacity>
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

        {recentViewedQuery.data && recentViewedQuery.data.length > 0 ? (
          <View style={{ marginTop: 12 }}>
            <Text style={{ fontSize: 18, fontWeight: "800", color: theme.text, marginBottom: 12 }}>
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
    </SafeScreen>
  );
}
