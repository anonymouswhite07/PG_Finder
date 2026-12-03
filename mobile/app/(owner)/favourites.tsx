import React from "react";
import { RefreshControl, ScrollView, Text, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { Lock } from "lucide-react-native";

import { Card } from "@/components/ui/Card";
import { LordiconIcon } from "@/components/ui/LordiconIcon";
import { SafeScreen, useAppTheme } from "@/components/ui/SafeScreen";
import { ErrorState, PGCardSkeleton } from "@/components/ui/StateViews";
import { getApiErrorMessage } from "@/services/api";
import { ownerService } from "@/services/owner";

export default function OwnerFavouritesScreen() {
  const theme = useAppTheme();
  const favCountQuery = useQuery({
    queryKey: ["owner-favourites-count"],
    queryFn: ownerService.getFavouritesCount,
  });

  if (favCountQuery.isLoading) {
    return (
      <SafeScreen style={{ padding: 20 }}>
        <PGCardSkeleton />
      </SafeScreen>
    );
  }

  if (favCountQuery.isError || !favCountQuery.data) {
    return (
      <SafeScreen style={{ justifyContent: "center" }}>
        <ErrorState
          message={getApiErrorMessage(favCountQuery.error)}
          onRetry={() => favCountQuery.refetch()}
        />
      </SafeScreen>
    );
  }

  const { total_favourites, listings = [] } = favCountQuery.data;

  return (
    <SafeScreen>
      <ScrollView
        contentContainerStyle={{ padding: 20 }}
        refreshControl={
          <RefreshControl
            tintColor={theme.primary}
            colors={[theme.primary]}
            refreshing={favCountQuery.isRefetching}
            onRefresh={() => favCountQuery.refetch()}
          />
        }
      >
        <Text style={{ fontSize: 24, fontWeight: "900", color: theme.text, marginBottom: 4 }}>
          Favourites Count
        </Text>
        <Text style={{ fontSize: 14, color: theme.textSecondary, marginBottom: 22 }}>
          See how many users have saved your PG hostels.
        </Text>

        <Card style={{ alignItems: "center", paddingVertical: 32, marginBottom: 20 }}>
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 36,
              backgroundColor: theme.primarySoft,
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 12,
            }}
          >
            <LordiconIcon name="heart" size={42} color={theme.primary} />
          </View>
          <Text style={{ fontSize: 48, fontWeight: "900", color: theme.primary }}>
            {total_favourites}
          </Text>
          <Text style={{ fontSize: 14, fontWeight: "600", color: theme.textSecondary, marginTop: 4 }}>
            Total Users Favourited Your PG(s)
          </Text>
        </Card>

        {listings.map((item) => (
          <Card key={item.pg_id} style={{ marginBottom: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text style={{ fontSize: 16, fontWeight: "700", color: theme.text, flex: 1, marginRight: 12 }}>
              {item.pg_name}
            </Text>
            <View style={{ backgroundColor: theme.primarySoft, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999 }}>
              <Text style={{ fontSize: 14, fontWeight: "800", color: theme.primary }}>
                {item.favourite_count}
              </Text>
            </View>
          </Card>
        ))}

        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-start",
            backgroundColor: theme.surfaceMuted,
            padding: 16,
            borderRadius: 16,
            marginTop: 14,
            borderWidth: 1,
            borderColor: theme.borderSubtle,
          }}
        >
          <Lock size={16} color={theme.primary} style={{ marginTop: 2 }} />
          <Text style={{ fontSize: 12, color: theme.textSecondary, marginLeft: 10, flex: 1, lineHeight: 18 }}>
            Privacy Protection: To protect user privacy, PG Finder only displays the aggregate favourite count. Personal details of users are never shared.
          </Text>
        </View>
      </ScrollView>
    </SafeScreen>
  );
}
