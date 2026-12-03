import React from "react";
import { Image, RefreshControl, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Heart, MapPin, Plus } from "lucide-react-native";

import { DailyQuoteCard } from "@/components/pg/DailyQuoteCard";
import { TrustScoreCard } from "@/components/pg/TrustScoreCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState, ErrorState, PGCardSkeleton } from "@/components/ui/StateViews";
import { getApiErrorMessage } from "@/services/api";
import { ownerService } from "@/services/owner";
import { syncQuoteToAndroidWidget } from "@/services/widgetBridge";
import { formatGenderLabel, formatRentRange, formatRoomTypeLabel } from "@/utils/format";

export default function OwnerDashboardScreen() {
  const router = useRouter();

  const dashQuery = useQuery({
    queryKey: ["owner-dashboard"],
    queryFn: async () => {
      const data = await ownerService.getDashboard();
      if (data.daily_quote) {
        await syncQuoteToAndroidWidget(
          data.daily_quote.text,
          data.daily_quote.author,
          data.listings?.[0]?.name || ""
        );
      }
      return data;
    },
  });

  if (dashQuery.isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950 p-5">
        <PGCardSkeleton />
        <PGCardSkeleton />
      </SafeAreaView>
    );
  }

  if (dashQuery.isError || !dashQuery.data) {
    return (
      <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950 justify-center">
        <ErrorState
          message={getApiErrorMessage(dashQuery.error)}
          onRetry={() => dashQuery.refetch()}
        />
      </SafeAreaView>
    );
  }

  const { owner, listings, total_favourites, daily_quote } = dashQuery.data;

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950">
      <ScrollView
        contentContainerClassName="p-5 pb-12"
        refreshControl={
          <RefreshControl
            refreshing={dashQuery.isRefetching}
            onRefresh={() => dashQuery.refetch()}
          />
        }
      >
        <View className="flex-row items-center justify-between mb-4">
          <View>
            <Text className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              PG Owner Portal
            </Text>
            <Text className="text-2xl font-extrabold text-slate-900 dark:text-white">
              Hello, {owner.full_name.split(" ")[0]}
            </Text>
          </View>
          <Button
            title="Add PG"
            variant="secondary"
            onPress={() => router.push("/(owner)/edit-pg")}
          />
        </View>

        <DailyQuoteCard quote={daily_quote} />

        {/* Summary KPI */}
        <Card className="mb-5 flex-row items-center justify-between">
          <View>
            <Text className="text-xs font-semibold uppercase text-slate-400">
              Total Favourites Across PGs
            </Text>
            <Text className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
              {total_favourites}
            </Text>
          </View>
          <View className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950 items-center justify-center">
            <Heart size={24} color="#E11D48" fill="#E11D48" />
          </View>
        </Card>

        <Text className="text-lg font-bold text-slate-900 dark:text-white mb-3">
          Your PG Listings ({listings.length})
        </Text>

        {listings.length === 0 ? (
          <EmptyState
            title="No PG listings yet"
            subtitle="Publish your PG hostel to reach thousands of students and working professionals."
            actionLabel="Create PG Listing"
            onAction={() => router.push("/(owner)/edit-pg")}
          />
        ) : (
          listings.map((pg) => (
            <View key={pg.id} className="mb-5">
              <Card>
                {pg.images.length > 0 ? (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
                    {pg.images.map((img) => (
                      <Image
                        key={img.id}
                        source={{ uri: img.image_url }}
                        className="w-56 h-36 rounded-xl mr-2.5 bg-slate-200"
                        resizeMode="cover"
                      />
                    ))}
                  </ScrollView>
                ) : null}

                <Text className="text-xl font-bold text-slate-900 dark:text-white mb-1">
                  {pg.name}
                </Text>
                <Text className="text-base font-bold text-emerald-600 dark:text-emerald-400 mb-2">
                  {formatRentRange(pg.rent_min, pg.rent_max)}
                </Text>

                <View className="flex-row items-center mb-3">
                  <MapPin size={14} color="#64748B" />
                  <Text className="text-xs text-slate-500 dark:text-slate-400 ml-1 flex-1">
                    {pg.address}
                  </Text>
                </View>

                <View className="flex-row flex-wrap gap-2 mb-4">
                  <Badge label={formatGenderLabel(pg.gender_category)} tone="indigo" />
                  <Badge label={formatRoomTypeLabel(pg.room_type)} tone="slate" />
                  <Badge
                    label={pg.food_available ? "With Food" : "No Food"}
                    tone={pg.food_available ? "emerald" : "amber"}
                  />
                  {pg.facilities?.wifi ? <Badge label="WiFi" tone="slate" /> : null}
                  {pg.facilities?.washing_machine ? (
                    <Badge label="Washing Machine" tone="slate" />
                  ) : null}
                  {pg.facilities?.parking ? <Badge label="Parking" tone="slate" /> : null}
                </View>

                <TrustScoreCard score={pg.trust_score} breakdown={pg.trust_breakdown} />

                <Button
                  title="Edit PG Details & Photos"
                  variant="outline"
                  onPress={() =>
                    router.push({ pathname: "/(owner)/edit-pg", params: { pgId: pg.id } })
                  }
                />
              </Card>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
