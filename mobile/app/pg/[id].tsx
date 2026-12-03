import React from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Linking,
  ScrollView,
  Share,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, CheckCircle2, Share2 } from "lucide-react-native";

import { SafePGMap } from "@/components/pg/SafeMapCard";
import { TrustScoreCard } from "@/components/pg/TrustScoreCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { LordiconIcon } from "@/components/ui/LordiconIcon";
import { SafeScreen, useAppTheme } from "@/components/ui/SafeScreen";
import { ErrorState } from "@/components/ui/StateViews";
import { getApiErrorMessage } from "@/services/api";
import { pgService } from "@/services/pg";
import { useCompareStore } from "@/store/compareStore";
import { formatGenderLabel, formatRentRange, formatRoomTypeLabel } from "@/utils/format";

const { width } = Dimensions.get("window");

export default function PGDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useAppTheme();
  const queryClient = useQueryClient();
  const { togglePG, isSelected } = useCompareStore();

  const detailQuery = useQuery({
    queryKey: ["pg-detail", id],
    queryFn: () => pgService.getById(id),
    enabled: Boolean(id),
  });

  const favMutation = useMutation({
    mutationFn: async (isFav: boolean) => {
      if (isFav) await pgService.removeFavourite(id);
      else await pgService.addFavourite(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pg-detail", id] });
      queryClient.invalidateQueries({ queryKey: ["favourites"] });
      queryClient.invalidateQueries({ queryKey: ["pg-home"] });
      queryClient.invalidateQueries({ queryKey: ["pg-explore"] });
    },
  });

  if (detailQuery.isLoading) {
    return (
      <SafeScreen style={{ alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" color={theme.primary} />
      </SafeScreen>
    );
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <SafeScreen style={{ justifyContent: "center" }}>
        <ErrorState
          message={getApiErrorMessage(detailQuery.error)}
          onRetry={() => detailQuery.refetch()}
        />
      </SafeScreen>
    );
  }

  const pg = detailQuery.data;
  const compared = isSelected(pg.id);

  const handleShare = async () => {
    await Share.share({
      message: `Check out ${pg.name} in ${pg.locality}, ${pg.city} (${formatRentRange(pg.rent_min, pg.rent_max)}) on PG Finder: pgfinder://pg/${pg.id}`,
    });
  };

  const facilityItems = [
    { label: "WiFi", enabled: pg.facilities?.wifi },
    { label: "Washing Machine", enabled: pg.facilities?.washing_machine },
    { label: "Parking", enabled: pg.facilities?.parking },
    { label: "Power Backup", enabled: pg.facilities?.power_backup },
    { label: "CCTV Security", enabled: pg.facilities?.cctv },
    { label: "Housekeeping", enabled: pg.facilities?.housekeeping },
    { label: pg.food_available ? "Food Included" : "No Food", enabled: pg.food_available },
  ];

  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={{ paddingBottom: 110 }}>
        {/* Photo Gallery */}
        <View style={{ position: "relative", height: 280, backgroundColor: theme.surfaceMuted }}>
          {pg.images.length > 0 ? (
            <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
              {pg.images.map((img) => (
                <Image
                  key={img.id}
                  source={{ uri: img.image_url }}
                  style={{ width, height: 280 }}
                  resizeMode="cover"
                />
              ))}
            </ScrollView>
          ) : (
            <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
              <LordiconIcon name="building" size={56} color={theme.primary} />
              <Text style={{ color: theme.textSecondary, marginTop: 6 }}>No Photos Uploaded</Text>
            </View>
          )}

          <TouchableOpacity
            onPress={() => router.back()}
            style={{
              position: "absolute",
              top: 16,
              left: 16,
              width: 42,
              height: 42,
              borderRadius: 21,
              backgroundColor: "rgba(28,25,23,0.55)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ArrowLeft size={20} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={{ position: "absolute", top: 16, right: 16, flexDirection: "row", gap: 8 }}>
            <TouchableOpacity
              onPress={handleShare}
              style={{
                width: 42,
                height: 42,
                borderRadius: 21,
                backgroundColor: "rgba(28,25,23,0.55)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Share2 size={18} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => favMutation.mutate(pg.is_favourite)}
              style={{
                width: 42,
                height: 42,
                borderRadius: 21,
                backgroundColor: "rgba(255,255,255,0.95)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <LordiconIcon
                name="heart"
                size={24}
                color={pg.is_favourite ? theme.primary : theme.textMuted}
                loop={pg.is_favourite}
              />
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ padding: 20 }}>
          <Text style={{ fontSize: 24, fontWeight: "900", color: theme.text, marginBottom: 4 }}>
            {pg.name}
          </Text>
          <Text style={{ fontSize: 18, fontWeight: "800", color: theme.primary, marginBottom: 10 }}>
            {formatRentRange(pg.rent_min, pg.rent_max)}
          </Text>

          <View style={{ flexDirection: "row", alignItems: "flex-start", marginBottom: 14 }}>
            <LordiconIcon name="location" size={20} color={theme.primary} />
            <Text style={{ fontSize: 14, color: theme.textSecondary, marginLeft: 6, flex: 1, lineHeight: 20 }}>
              {pg.address}
            </Text>
          </View>

          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 18 }}>
            <Badge label={formatGenderLabel(pg.gender_category)} tone="orange" />
            <Badge label={formatRoomTypeLabel(pg.room_type)} tone="slate" />
            <Badge
              label={pg.food_available ? "With Food" : "Without Food"}
              tone={pg.food_available ? "emerald" : "amber"}
            />
            <Badge label={`Sharing: ${pg.sharing_options.join(", ")}`} tone="slate" />
          </View>

          {pg.description ? (
            <Card style={{ marginBottom: 16 }}>
              <Text style={{ fontSize: 16, fontWeight: "800", color: theme.text, marginBottom: 6 }}>
                About this PG
              </Text>
              <Text style={{ fontSize: 14, color: theme.textSecondary, lineHeight: 21 }}>
                {pg.description}
              </Text>
            </Card>
          ) : null}

          <TrustScoreCard score={pg.trust_score} breakdown={pg.trust_breakdown} />

          <Card style={{ marginBottom: 16 }}>
            <Text style={{ fontSize: 16, fontWeight: "800", color: theme.text, marginBottom: 12 }}>
              Facilities & Amenities
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", rowGap: 10 }}>
              {facilityItems.map((item) => (
                <View key={item.label} style={{ width: "50%", flexDirection: "row", alignItems: "center" }}>
                  <CheckCircle2
                    size={16}
                    color={item.enabled ? theme.success : theme.textMuted}
                  />
                  <Text
                    style={{
                      marginLeft: 8,
                      fontSize: 13,
                      fontWeight: item.enabled ? "600" : "400",
                      color: item.enabled ? theme.text : theme.textMuted,
                      textDecorationLine: item.enabled ? "none" : "line-through",
                    }}
                  >
                    {item.label}
                  </Text>
                </View>
              ))}
            </View>
            {pg.facilities?.other_facilities?.length ? (
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: theme.borderSubtle }}>
                {pg.facilities.other_facilities.map((extra, idx) => (
                  <Badge key={idx} label={extra} tone="slate" />
                ))}
              </View>
            ) : null}
          </Card>

          <SafePGMap
            latitude={pg.latitude}
            longitude={pg.longitude}
            title={pg.name}
            address={pg.address}
            locality={pg.locality}
            city={pg.city}
          />

          <Card>
            <Text style={{ fontSize: 16, fontWeight: "800", color: theme.text, marginBottom: 8 }}>
              Contact Details
            </Text>
            <Text style={{ fontSize: 14, color: theme.textSecondary }}>
              Phone: {pg.contact_phone}
            </Text>
            <Text style={{ fontSize: 14, color: theme.textSecondary, marginTop: 4 }}>
              Email: {pg.contact_email}
            </Text>
          </Card>
        </View>
      </ScrollView>

      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: theme.surface,
          borderTopWidth: 1,
          borderTopColor: theme.borderSubtle,
          padding: 16,
          flexDirection: "row",
          gap: 12,
        }}
      >
        <Button
          title={compared ? "In Compare" : "Compare"}
          variant="outline"
          onPress={() => {
            togglePG(pg);
            if (!compared) router.push("/pg/compare");
          }}
          style={{ flex: 1 }}
        />
        <Button
          title="Contact Owner"
          onPress={() => Linking.openURL(`tel:${pg.contact_phone}`)}
          style={{ flex: 1 }}
        />
      </View>
    </SafeScreen>
  );
}
