import React from "react";
import { Image, RefreshControl, ScrollView, Text, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";

import { DailyQuoteCard } from "@/components/pg/DailyQuoteCard";
import { TrustScoreCard } from "@/components/pg/TrustScoreCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { LordiconIcon } from "@/components/ui/LordiconIcon";
import { SafeScreen, useAppTheme } from "@/components/ui/SafeScreen";
import { EmptyState, ErrorState, PGCardSkeleton } from "@/components/ui/StateViews";
import { getApiErrorMessage } from "@/services/api";
import { ownerService } from "@/services/owner";
import { syncQuoteToAndroidWidget } from "@/services/widgetBridge";
import { formatGenderLabel, formatRentRange, formatRoomTypeLabel } from "@/utils/format";

export default function OwnerDashboardScreen() {
  const router = useRouter();
  const theme = useAppTheme();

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
      <SafeScreen style={{ padding: 20 }}>
        <PGCardSkeleton />
        <PGCardSkeleton />
      </SafeScreen>
    );
  }

  if (dashQuery.isError || !dashQuery.data) {
    return (
      <SafeScreen style={{ justifyContent: "center" }}>
        <ErrorState
          message={getApiErrorMessage(dashQuery.error)}
          onRetry={() => dashQuery.refetch()}
        />
      </SafeScreen>
    );
  }

  const { owner, listings = [], total_favourites = 0, daily_quote } = dashQuery.data;
  const firstName = owner?.full_name?.split(" ")?.[0] || "Owner";

  return (
    <SafeScreen>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 48 }}
        refreshControl={
          <RefreshControl
            tintColor={theme.primary}
            colors={[theme.primary]}
            refreshing={dashQuery.isRefetching}
            onRefresh={() => dashQuery.refetch()}
          />
        }
      >
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <View>
            <Text style={{ fontSize: 12, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.8, color: theme.primary }}>
              PG Owner Portal
            </Text>
            <Text style={{ fontSize: 24, fontWeight: "900", color: theme.text }}>
              Hello, {firstName}
            </Text>
          </View>
          <Button
            title="+ Add PG"
            onPress={() => router.push("/(owner)/edit-pg")}
          />
        </View>

        <DailyQuoteCard quote={daily_quote} />

        <Card style={{ marginBottom: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View>
            <Text style={{ fontSize: 11, fontWeight: "700", textTransform: "uppercase", color: theme.textSecondary }}>
              Total Favourites Across PGs
            </Text>
            <Text style={{ fontSize: 32, fontWeight: "900", color: theme.primary, marginTop: 4 }}>
              {total_favourites}
            </Text>
          </View>
          <View
            style={{
              width: 54,
              height: 54,
              borderRadius: 18,
              backgroundColor: theme.primarySoft,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <LordiconIcon name="heart" size={32} color={theme.primary} />
          </View>
        </Card>

        <Text style={{ fontSize: 18, fontWeight: "800", color: theme.text, marginBottom: 12 }}>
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
            <View key={pg.id} style={{ marginBottom: 20 }}>
              <Card>
                {pg.images?.length > 0 ? (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                    {pg.images.map((img) => (
                      <Image
                        key={img.id}
                        source={{ uri: img.image_url }}
                        style={{ width: 220, height: 140, borderRadius: 14, marginRight: 10, backgroundColor: theme.surfaceMuted }}
                        resizeMode="cover"
                      />
                    ))}
                  </ScrollView>
                ) : null}

                <Text style={{ fontSize: 20, fontWeight: "800", color: theme.text, marginBottom: 4 }}>
                  {pg.name}
                </Text>
                <Text style={{ fontSize: 16, fontWeight: "800", color: theme.primary, marginBottom: 8 }}>
                  {formatRentRange(pg.rent_min, pg.rent_max)}
                </Text>

                <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
                  <LordiconIcon name="location" size={18} color={theme.primary} />
                  <Text style={{ fontSize: 13, color: theme.textSecondary, marginLeft: 6, flex: 1 }}>
                    {pg.address}
                  </Text>
                </View>

                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
                  <Badge label={formatGenderLabel(pg.gender_category)} tone="orange" />
                  <Badge label={formatRoomTypeLabel(pg.room_type)} tone="slate" />
                  <Badge
                    label={pg.food_available ? "With Food" : "No Food"}
                    tone={pg.food_available ? "emerald" : "amber"}
                  />
                  {pg.facilities?.wifi ? <Badge label="WiFi" tone="slate" /> : null}
                  {pg.facilities?.washing_machine ? <Badge label="Washing Machine" tone="slate" /> : null}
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
    </SafeScreen>
  );
}
