import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";

import { EmptyState } from "@/components/ui/StateViews";
import { useCompareStore } from "@/store/compareStore";
import { formatGenderLabel, formatRentRange, formatRoomTypeLabel } from "@/utils/format";

export default function ComparePGsScreen() {
  const router = useRouter();
  const { selected, clear } = useCompareStore();

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950">
      <View className="px-5 py-4 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex-row items-center justify-between">
        <View className="flex-row items-center">
          <Pressable onPress={() => router.back()} className="mr-3">
            <ArrowLeft size={22} color="#475569" />
          </Pressable>
          <Text className="text-lg font-extrabold text-slate-900 dark:text-white">
            Compare PGs ({selected.length})
          </Text>
        </View>
        {selected.length > 0 ? (
          <Text onPress={clear} className="text-xs font-bold text-rose-500">
            Clear All
          </Text>
        ) : null}
      </View>

      {selected.length < 2 ? (
        <EmptyState
          title="Select at least 2 PGs to compare"
          subtitle="Go to Favourites or any PG Details page to select PGs for side-by-side comparison."
          actionLabel="Back to Favourites"
          onAction={() => router.replace("/(user)/favourites")}
        />
      ) : (
        <ScrollView horizontal className="p-4">
          <View>
            {/* Header Row */}
            <View className="flex-row mb-3">
              <View className="w-32 p-3 justify-center">
                <Text className="text-xs font-bold uppercase text-slate-400">Attribute</Text>
              </View>
              {selected.map((pg) => (
                <View
                  key={pg.id}
                  className="w-44 bg-indigo-600 rounded-xl p-3 mr-3 justify-center"
                >
                  <Text className="text-white font-bold text-sm" numberOfLines={2}>
                    {pg.name}
                  </Text>
                  <Text className="text-indigo-200 text-xs mt-0.5">
                    {pg.locality}
                  </Text>
                </View>
              ))}
            </View>

            {[
              {
                label: "Rent Range",
                render: (pg: (typeof selected)[0]) => formatRentRange(pg.rent_min, pg.rent_max),
              },
              {
                label: "Gender",
                render: (pg: (typeof selected)[0]) => formatGenderLabel(pg.gender_category),
              },
              {
                label: "Room Type",
                render: (pg: (typeof selected)[0]) => formatRoomTypeLabel(pg.room_type),
              },
              {
                label: "Food",
                render: (pg: (typeof selected)[0]) => (pg.food_available ? "Included" : "Not Included"),
              },
              {
                label: "Sharing",
                render: (pg: (typeof selected)[0]) => pg.sharing_options.join(", ") + " Sharing",
              },
              {
                label: "WiFi",
                render: (pg: (typeof selected)[0]) => (pg.facilities?.wifi ? "Yes" : "No"),
              },
              {
                label: "Washing Machine",
                render: (pg: (typeof selected)[0]) => (pg.facilities?.washing_machine ? "Yes" : "No"),
              },
              {
                label: "Parking",
                render: (pg: (typeof selected)[0]) => (pg.facilities?.parking ? "Yes" : "No"),
              },
              {
                label: "Trust Score",
                render: (pg: (typeof selected)[0]) => `${pg.trust_score}/100`,
              },
              {
                label: "Location",
                render: (pg: (typeof selected)[0]) => `${pg.locality}, ${pg.city}`,
              },
            ].map((row) => (
              <View
                key={row.label}
                className="flex-row border-b border-slate-200 dark:border-slate-800 py-3"
              >
                <View className="w-32 px-3 justify-center">
                  <Text className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    {row.label}
                  </Text>
                </View>
                {selected.map((pg) => (
                  <View
                    key={`${row.label}-${pg.id}`}
                    className="w-44 bg-white dark:bg-slate-900 rounded-xl p-3 mr-3 border border-slate-100 dark:border-slate-800"
                  >
                    <Text className="text-xs font-medium text-slate-800 dark:text-slate-200">
                      {row.render(pg)}
                    </Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
