import React from "react";
import { RefreshControl, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { Heart, Lock } from "lucide-react-native";

import { Card } from "@/components/ui/Card";
import { ErrorState, PGCardSkeleton } from "@/components/ui/StateViews";
import { getApiErrorMessage } from "@/services/api";
import { ownerService } from "@/services/owner";

export default function OwnerFavouritesScreen() {
  const favCountQuery = useQuery({
    queryKey: ["owner-favourites-count"],
    queryFn: ownerService.getFavouritesCount,
  });

  if (favCountQuery.isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950 p-5">
        <PGCardSkeleton />
      </SafeAreaView>
    );
  }

  if (favCountQuery.isError || !favCountQuery.data) {
    return (
      <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950 justify-center">
        <ErrorState
          message={getApiErrorMessage(favCountQuery.error)}
          onRetry={() => favCountQuery.refetch()}
        />
      </SafeAreaView>
    );
  }

  const { total_favourites, listings } = favCountQuery.data;

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950">
      <ScrollView
        contentContainerClassName="p-5"
        refreshControl={
          <RefreshControl
            refreshing={favCountQuery.isRefetching}
            onRefresh={() => favCountQuery.refetch()}
          />
        }
      >
        <Text className="text-2xl font-extrabold text-slate-900 dark:text-white mb-1">
          Favourites Count
        </Text>
        <Text className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          See how many users have saved your PG hostels.
        </Text>

        <Card className="items-center py-8 mb-5">
          <View className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-950 items-center justify-center mb-3">
            <Heart size={30} color="#E11D48" fill="#E11D48" />
          </View>
          <Text className="text-5xl font-extrabold text-slate-900 dark:text-white">
            {total_favourites}
          </Text>
          <Text className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">
            Total Users Favourited Your PG(s)
          </Text>
        </Card>

        {listings.map((item) => (
          <Card key={item.pg_id} className="mb-3 flex-row items-center justify-between">
            <Text className="text-base font-bold text-slate-900 dark:text-white flex-1 mr-3">
              {item.pg_name}
            </Text>
            <View className="bg-emerald-50 dark:bg-emerald-950 px-3 py-1.5 rounded-full">
              <Text className="text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
                {item.favourite_count}
              </Text>
            </View>
          </Card>
        ))}

        <View className="flex-row items-start bg-slate-100 dark:bg-slate-900 p-4 rounded-2xl mt-4">
          <Lock size={16} color="#64748B" style={{ marginTop: 2 }} />
          <Text className="text-xs text-slate-500 dark:text-slate-400 ml-2 flex-1 leading-5">
            Privacy Protection: To protect user privacy, PG Finder only displays the aggregate favourite count. Personal details of users are never shared.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
