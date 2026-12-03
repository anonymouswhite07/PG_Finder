import React from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  Share,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MapView, { Marker } from "react-native-maps";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  CheckCircle2,
  GitCompare,
  Heart,
  MapPin,
  Phone,
  Share2,
} from "lucide-react-native";

import { TrustScoreCard } from "@/components/pg/TrustScoreCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/StateViews";
import { getApiErrorMessage } from "@/services/api";
import { pgService } from "@/services/pg";
import { useCompareStore } from "@/store/compareStore";
import { formatGenderLabel, formatRentRange, formatRoomTypeLabel } from "@/utils/format";

const { width } = Dimensions.get("window");

export default function PGDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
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
      <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950 items-center justify-center">
        <ActivityIndicator size="large" color="#4F46E5" />
      </SafeAreaView>
    );
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950 justify-center">
        <ErrorState
          message={getApiErrorMessage(detailQuery.error)}
          onRetry={() => detailQuery.refetch()}
        />
      </SafeAreaView>
    );
  }

  const pg = detailQuery.data;
  const compared = isSelected(pg.id);

  const openInMaps = () => {
    if (pg.latitude && pg.longitude) {
      const url = Platform.select({
        ios: `maps:0,0?q=${pg.name}@${pg.latitude},${pg.longitude}`,
        android: `geo:${pg.latitude},${pg.longitude}?q=${pg.latitude},${pg.longitude}(${encodeURIComponent(pg.name)})`,
      });
      if (url) Linking.openURL(url);
    } else {
      Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(pg.address)}`);
    }
  };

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
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950">
      <ScrollView contentContainerClassName="pb-28">
        {/* Photo Gallery */}
        <View className="relative h-72 bg-slate-200 dark:bg-slate-800">
          {pg.images.length > 0 ? (
            <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
              {pg.images.map((img) => (
                <Image
                  key={img.id}
                  source={{ uri: img.image_url }}
                  style={{ width, height: 288 }}
                  resizeMode="cover"
                />
              ))}
            </ScrollView>
          ) : (
            <View className="flex-1 items-center justify-center">
              <Text className="text-slate-500">No Photos Uploaded</Text>
            </View>
          )}

          <Pressable
            onPress={() => router.back()}
            className="absolute top-4 left-4 w-10 h-10 rounded-full bg-black/50 items-center justify-center"
          >
            <ArrowLeft size={20} color="#FFFFFF" />
          </Pressable>

          <View className="absolute top-4 right-4 flex-row gap-2">
            <Pressable
              onPress={handleShare}
              className="w-10 h-10 rounded-full bg-black/50 items-center justify-center"
            >
              <Share2 size={18} color="#FFFFFF" />
            </Pressable>
            <Pressable
              onPress={() => favMutation.mutate(pg.is_favourite)}
              className="w-10 h-10 rounded-full bg-white/90 items-center justify-center"
            >
              <Heart
                size={19}
                color={pg.is_favourite ? "#E11D48" : "#475569"}
                fill={pg.is_favourite ? "#E11D48" : "transparent"}
              />
            </Pressable>
          </View>
        </View>

        <View className="p-5">
          <Text className="text-2xl font-extrabold text-slate-900 dark:text-white mb-1">
            {pg.name}
          </Text>
          <Text className="text-lg font-bold text-indigo-600 dark:text-indigo-400 mb-2">
            {formatRentRange(pg.rent_min, pg.rent_max)}
          </Text>

          <View className="flex-row items-start mb-4">
            <MapPin size={16} color="#64748B" style={{ marginTop: 2 }} />
            <Text className="text-sm text-slate-600 dark:text-slate-300 ml-1.5 flex-1">
              {pg.address}
            </Text>
          </View>

          <View className="flex-row flex-wrap gap-2 mb-5">
            <Badge label={formatGenderLabel(pg.gender_category)} tone="indigo" />
            <Badge label={formatRoomTypeLabel(pg.room_type)} tone="slate" />
            <Badge
              label={pg.food_available ? "With Food" : "Without Food"}
              tone={pg.food_available ? "emerald" : "amber"}
            />
            <Badge label={`Sharing: ${pg.sharing_options.join(", ")}`} tone="slate" />
          </View>

          {pg.description ? (
            <Card className="mb-4">
              <Text className="text-base font-bold text-slate-900 dark:text-white mb-1.5">
                About this PG
              </Text>
              <Text className="text-sm text-slate-600 dark:text-slate-300 leading-5">
                {pg.description}
              </Text>
            </Card>
          ) : null}

          {/* PG Trust Score */}
          <TrustScoreCard score={pg.trust_score} breakdown={pg.trust_breakdown} />

          {/* Facilities */}
          <Card className="mb-4">
            <Text className="text-base font-bold text-slate-900 dark:text-white mb-3">
              Facilities & Amenities
            </Text>
            <View className="flex-row flex-wrap gap-y-2.5">
              {facilityItems.map((item) => (
                <View key={item.label} className="w-1/2 flex-row items-center">
                  <CheckCircle2
                    size={16}
                    color={item.enabled ? "#10B981" : "#CBD5E1"}
                  />
                  <Text
                    className={`ml-2 text-sm ${
                      item.enabled
                        ? "text-slate-800 dark:text-slate-200 font-medium"
                        : "text-slate-400 line-through"
                    }`}
                  >
                    {item.label}
                  </Text>
                </View>
              ))}
            </View>
            {pg.facilities?.other_facilities?.length ? (
              <View className="flex-row flex-wrap gap-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                {pg.facilities.other_facilities.map((extra, idx) => (
                  <Badge key={idx} label={extra} tone="slate" />
                ))}
              </View>
            ) : null}
          </Card>

          {/* Map Preview */}
          <Card className="mb-4 p-0 overflow-hidden">
            {pg.latitude && pg.longitude ? (
              <MapView
                style={{ height: 170, width: "100%" }}
                initialRegion={{
                  latitude: pg.latitude,
                  longitude: pg.longitude,
                  latitudeDelta: 0.015,
                  longitudeDelta: 0.015,
                }}
                scrollEnabled={false}
              >
                <Marker
                  coordinate={{ latitude: pg.latitude, longitude: pg.longitude }}
                  title={pg.name}
                />
              </MapView>
            ) : null}
            <View className="p-3 flex-row items-center justify-between">
              <Text className="text-xs text-slate-500">
                {pg.locality}, {pg.city}
              </Text>
              <Pressable onPress={openInMaps}>
                <Text className="text-xs font-bold text-indigo-600">Open in Maps</Text>
              </Pressable>
            </View>
          </Card>

          {/* Contact */}
          <Card>
            <Text className="text-base font-bold text-slate-900 dark:text-white mb-2">
              Contact Details
            </Text>
            <Text className="text-sm text-slate-600 dark:text-slate-300">
              Phone: {pg.contact_phone}
            </Text>
            <Text className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Email: {pg.contact_email}
            </Text>
          </Card>
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View className="absolute bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-4 flex-row gap-3">
        <Button
          title={compared ? "In Compare" : "Compare"}
          variant="outline"
          onPress={() => {
            togglePG(pg);
            if (!compared) router.push("/pg/compare");
          }}
          className="flex-1"
        />
        <Button
          title="Contact Owner"
          onPress={() => Linking.openURL(`tel:${pg.contact_phone}`)}
          className="flex-1"
        />
      </View>
    </SafeAreaView>
  );
}
