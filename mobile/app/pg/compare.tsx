import React from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";

import { SafeScreen, useAppTheme } from "@/components/ui/SafeScreen";
import { EmptyState } from "@/components/ui/StateViews";
import { useCompareStore } from "@/store/compareStore";
import { formatGenderLabel, formatRentRange, formatRoomTypeLabel } from "@/utils/format";

export default function ComparePGsScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const { selected, clear } = useCompareStore();

  return (
    <SafeScreen>
      <View
        style={{
          paddingHorizontal: 20,
          paddingVertical: 14,
          backgroundColor: theme.surface,
          borderBottomWidth: 1,
          borderBottomColor: theme.borderSubtle,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <TouchableOpacity onPress={() => router.back()} style={{ marginRight: 12 }}>
            <ArrowLeft size={22} color={theme.primary} />
          </TouchableOpacity>
          <Text style={{ fontSize: 18, fontWeight: "900", color: theme.text }}>
            Compare PGs ({selected.length})
          </Text>
        </View>
        {selected.length > 0 ? (
          <TouchableOpacity onPress={clear}>
            <Text style={{ fontSize: 12, fontWeight: "700", color: theme.danger }}>Clear All</Text>
          </TouchableOpacity>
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
        <ScrollView horizontal style={{ padding: 16 }}>
          <View>
            <View style={{ flexDirection: "row", marginBottom: 12 }}>
              <View style={{ width: 120, padding: 10, justifyContent: "center" }}>
                <Text style={{ fontSize: 11, fontWeight: "800", textTransform: "uppercase", color: theme.textMuted }}>
                  Attribute
                </Text>
              </View>
              {selected.map((pg) => (
                <View
                  key={pg.id}
                  style={{
                    width: 170,
                    backgroundColor: theme.primary,
                    borderRadius: 16,
                    padding: 12,
                    marginRight: 12,
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ color: "#FFFFFF", fontWeight: "800", fontSize: 14 }} numberOfLines={2}>
                    {pg.name}
                  </Text>
                  <Text style={{ color: "#FFEDD5", fontSize: 12, marginTop: 2 }}>
                    {pg.locality}
                  </Text>
                </View>
              ))}
            </View>

            {[
              { label: "Rent Range", render: (pg: (typeof selected)[0]) => formatRentRange(pg.rent_min, pg.rent_max) },
              { label: "Gender", render: (pg: (typeof selected)[0]) => formatGenderLabel(pg.gender_category) },
              { label: "Room Type", render: (pg: (typeof selected)[0]) => formatRoomTypeLabel(pg.room_type) },
              { label: "Food", render: (pg: (typeof selected)[0]) => (pg.food_available ? "Included" : "Not Included") },
              { label: "Sharing", render: (pg: (typeof selected)[0]) => pg.sharing_options.join(", ") + " Sharing" },
              { label: "WiFi", render: (pg: (typeof selected)[0]) => (pg.facilities?.wifi ? "Yes" : "No") },
              { label: "Washing Machine", render: (pg: (typeof selected)[0]) => (pg.facilities?.washing_machine ? "Yes" : "No") },
              { label: "Parking", render: (pg: (typeof selected)[0]) => (pg.facilities?.parking ? "Yes" : "No") },
              { label: "Trust Score", render: (pg: (typeof selected)[0]) => `${pg.trust_score}/100` },
              { label: "Location", render: (pg: (typeof selected)[0]) => `${pg.locality}, ${pg.city}` },
            ].map((row) => (
              <View
                key={row.label}
                style={{
                  flexDirection: "row",
                  borderBottomWidth: 1,
                  borderBottomColor: theme.borderSubtle,
                  paddingVertical: 10,
                }}
              >
                <View style={{ width: 120, paddingHorizontal: 10, justifyContent: "center" }}>
                  <Text style={{ fontSize: 12, fontWeight: "700", color: theme.textSecondary }}>
                    {row.label}
                  </Text>
                </View>
                {selected.map((pg) => (
                  <View
                    key={`${row.label}-${pg.id}`}
                    style={{
                      width: 170,
                      backgroundColor: theme.surface,
                      borderRadius: 12,
                      padding: 12,
                      marginRight: 12,
                      borderWidth: 1,
                      borderColor: theme.borderSubtle,
                    }}
                  >
                    <Text style={{ fontSize: 12, fontWeight: "600", color: theme.text }}>
                      {row.render(pg)}
                    </Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </SafeScreen>
  );
}
