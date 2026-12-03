import React from "react";
import { Image, Pressable, Text, View } from "react-native";
import { CheckCircle2, Heart, MapPin, ShieldCheck } from "lucide-react-native";

import { Badge } from "@/components/ui/Badge";
import { PGListing } from "@/types";
import { formatGenderLabel, formatRentRange, formatRoomTypeLabel } from "@/utils/format";

interface PGCardProps {
  pg: PGListing;
  onPress: () => void;
  onToggleFavourite?: () => void;
  showCompareToggle?: boolean;
  isCompared?: boolean;
  onToggleCompare?: () => void;
}

export function PGCard({
  pg,
  onPress,
  onToggleFavourite,
  showCompareToggle = false,
  isCompared = false,
  onToggleCompare,
}: PGCardProps) {
  const coverUrl = pg.images?.[0]?.image_url;

  return (
    <Pressable
      onPress={onPress}
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden mb-4 shadow-sm active:opacity-95"
    >
      <View className="relative h-48 bg-slate-200 dark:bg-slate-800">
        {coverUrl ? (
          <Image source={{ uri: coverUrl }} className="w-full h-full" resizeMode="cover" />
        ) : (
          <View className="w-full h-full items-center justify-center">
            <Text className="text-slate-500 dark:text-slate-400 text-sm">No Photo Available</Text>
          </View>
        )}

        <View className="absolute top-3 left-3 flex-row gap-2">
          <View className="bg-slate-900/80 px-2.5 py-1 rounded-full flex-row items-center">
            <ShieldCheck size={13} color="#34D399" />
            <Text className="text-white text-xs font-semibold ml-1">
              Trust {pg.trust_score}%
            </Text>
          </View>
          {pg.distance_km !== null && pg.distance_km !== undefined ? (
            <View className="bg-slate-900/80 px-2.5 py-1 rounded-full">
              <Text className="text-white text-xs font-semibold">{pg.distance_km} km</Text>
            </View>
          ) : null}
        </View>

        {onToggleFavourite ? (
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onToggleFavourite();
            }}
            hitSlop={10}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 dark:bg-slate-900/90 items-center justify-center"
          >
            <Heart
              size={18}
              color={pg.is_favourite ? "#E11D48" : "#64748B"}
              fill={pg.is_favourite ? "#E11D48" : "transparent"}
            />
          </Pressable>
        ) : null}
      </View>

      <View className="p-4">
        <View className="flex-row items-start justify-between mb-1">
          <Text className="text-lg font-bold text-slate-900 dark:text-white flex-1 mr-2" numberOfLines={1}>
            {pg.name}
          </Text>
          <Text className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
            {formatRentRange(pg.rent_min, pg.rent_max)}
          </Text>
        </View>

        <View className="flex-row items-center mb-3">
          <MapPin size={14} color="#64748B" />
          <Text className="text-xs text-slate-500 dark:text-slate-400 ml-1 flex-1" numberOfLines={1}>
            {pg.locality}, {pg.city}
          </Text>
        </View>

        <View className="flex-row flex-wrap gap-2 items-center">
          <Badge label={formatGenderLabel(pg.gender_category)} tone="indigo" />
          <Badge label={formatRoomTypeLabel(pg.room_type)} tone="slate" />
          <Badge
            label={pg.food_available ? "With Food" : "No Food"}
            tone={pg.food_available ? "emerald" : "amber"}
          />
          {pg.sharing_options?.length ? (
            <Badge label={`${pg.sharing_options.join("/")} Sharing`} tone="slate" />
          ) : null}
        </View>

        {showCompareToggle && onToggleCompare ? (
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              onToggleCompare();
            }}
            className={`mt-3 py-2 px-3 rounded-xl border flex-row items-center justify-center ${
              isCompared
                ? "bg-indigo-50 dark:bg-indigo-950 border-indigo-500"
                : "border-slate-200 dark:border-slate-700"
            }`}
          >
            <CheckCircle2 size={16} color={isCompared ? "#4F46E5" : "#94A3B8"} />
            <Text
              className={`ml-1.5 text-xs font-semibold ${
                isCompared ? "text-indigo-600 dark:text-indigo-300" : "text-slate-600 dark:text-slate-300"
              }`}
            >
              {isCompared ? "Selected for Comparison" : "Select to Compare"}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </Pressable>
  );
}
