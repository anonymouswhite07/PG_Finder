import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

import { Badge } from "@/components/ui/Badge";
import { LordiconIcon } from "@/components/ui/LordiconIcon";
import { useAppTheme } from "@/components/ui/SafeScreen";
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
  const theme = useAppTheme();
  const coverUrl = pg.images?.[0]?.image_url;

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      style={{
        backgroundColor: theme.surface,
        borderRadius: 22,
        borderWidth: 1,
        borderColor: theme.borderSubtle,
        overflow: "hidden",
        marginBottom: 16,
        shadowColor: "#EA580C",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
        elevation: 3,
      }}
    >
      <View style={{ height: 190, backgroundColor: theme.surfaceMuted, position: "relative" }}>
        {coverUrl ? (
          <Image source={{ uri: coverUrl }} style={{ width: "100%", height: "100%" }} resizeMode="cover" />
        ) : (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
            <LordiconIcon name="building" size={48} color={theme.primary} />
            <Text style={{ color: theme.textSecondary, fontSize: 13, marginTop: 4 }}>
              No Photo Available
            </Text>
          </View>
        )}

        <View style={{ position: "absolute", top: 12, left: 12, flexDirection: "row", gap: 8 }}>
          <View
            style={{
              backgroundColor: "rgba(234,88,12,0.92)",
              paddingHorizontal: 10,
              paddingVertical: 5,
              borderRadius: 999,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <LordiconIcon name="shield" size={16} color="#FFFFFF" />
            <Text style={{ color: "#FFFFFF", fontSize: 11, fontWeight: "700", marginLeft: 4 }}>
              Trust {pg.trust_score}%
            </Text>
          </View>
          {pg.distance_km !== null && pg.distance_km !== undefined ? (
            <View
              style={{
                backgroundColor: "rgba(28,25,23,0.78)",
                paddingHorizontal: 10,
                paddingVertical: 5,
                borderRadius: 999,
              }}
            >
              <Text style={{ color: "#FFFFFF", fontSize: 11, fontWeight: "700" }}>
                {pg.distance_km} km
              </Text>
            </View>
          ) : null}
        </View>

        {onToggleFavourite ? (
          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation?.();
              onToggleFavourite();
            }}
            hitSlop={10}
            style={{
              position: "absolute",
              top: 12,
              right: 12,
              width: 38,
              height: 38,
              borderRadius: 19,
              backgroundColor: "rgba(255,255,255,0.95)",
              alignItems: "center",
              justifyContent: "center",
              shadowColor: "#000",
              shadowOpacity: 0.12,
              shadowRadius: 4,
              elevation: 2,
            }}
          >
            <LordiconIcon
              name="heart"
              size={22}
              color={pg.is_favourite ? "#EA580C" : "#A8A29E"}
              loop={pg.is_favourite}
            />
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={{ padding: 16 }}>
        <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 4 }}>
          <Text style={{ fontSize: 17, fontWeight: "800", color: theme.text, flex: 1, marginRight: 8 }} numberOfLines={1}>
            {pg.name}
          </Text>
          <Text style={{ fontSize: 14, fontWeight: "800", color: theme.primary }}>
            {formatRentRange(pg.rent_min, pg.rent_max)}
          </Text>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
          <LordiconIcon name="location" size={18} color={theme.primary} />
          <Text style={{ fontSize: 12, color: theme.textSecondary, marginLeft: 4, flex: 1 }} numberOfLines={1}>
            {pg.locality}, {pg.city}
          </Text>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
          <Badge label={formatGenderLabel(pg.gender_category)} tone="orange" />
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
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={(e) => {
              e.stopPropagation?.();
              onToggleCompare();
            }}
            style={{
              marginTop: 12,
              paddingVertical: 9,
              paddingHorizontal: 12,
              borderRadius: 12,
              borderWidth: 1.5,
              borderColor: isCompared ? theme.primary : theme.borderSubtle,
              backgroundColor: isCompared ? theme.primarySoft : theme.surface,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <LordiconIcon name="shield" size={18} color={isCompared ? theme.primary : theme.textMuted} />
            <Text
              style={{
                marginLeft: 6,
                fontSize: 12,
                fontWeight: "700",
                color: isCompared ? theme.primary : theme.textSecondary,
              }}
            >
              {isCompared ? "Selected for Comparison" : "Select to Compare"}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}
