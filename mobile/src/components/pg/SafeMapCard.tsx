import React from "react";
import { Linking, Platform, Text, TouchableOpacity, View } from "react-native";
import MapView, { Marker } from "react-native-maps";

import { LordiconIcon } from "@/components/ui/LordiconIcon";
import { useAppTheme } from "@/components/ui/SafeScreen";

const HAS_REAL_MAPS_KEY =
  Boolean(process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY) &&
  process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY !== "your-google-maps-api-key";

class MapRenderBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { failed: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

export function SafePGMap({
  latitude,
  longitude,
  title,
  address,
  locality,
  city,
}: {
  latitude?: number | null;
  longitude?: number | null;
  title: string;
  address: string;
  locality: string;
  city: string;
}) {
  const theme = useAppTheme();

  const openInMaps = () => {
    if (latitude && longitude) {
      const url = Platform.select({
        ios: `maps:0,0?q=${encodeURIComponent(title)}@${latitude},${longitude}`,
        android: `geo:${latitude},${longitude}?q=${latitude},${longitude}(${encodeURIComponent(title)})`,
      });
      if (url) Linking.openURL(url);
    } else {
      Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`);
    }
  };

  const fallbackView = (
    <View
      style={{
        height: 150,
        backgroundColor: theme.primarySoft,
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <LordiconIcon name="location" size={38} color={theme.primary} />
      <Text style={{ fontSize: 13, fontWeight: "700", color: theme.text, marginTop: 6, textAlign: "center" }}>
        {locality}, {city}
      </Text>
      {latitude && longitude ? (
        <Text style={{ fontSize: 11, color: theme.textSecondary, marginTop: 2 }}>
          GPS: {latitude.toFixed(4)}, {longitude.toFixed(4)}
        </Text>
      ) : null}
    </View>
  );

  return (
    <View
      style={{
        backgroundColor: theme.surface,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: theme.borderSubtle,
        overflow: "hidden",
        marginBottom: 16,
      }}
    >
      {latitude && longitude && (Platform.OS === "ios" || HAS_REAL_MAPS_KEY) ? (
        <MapRenderBoundary fallback={fallbackView}>
          <MapView
            style={{ height: 170, width: "100%" }}
            initialRegion={{
              latitude,
              longitude,
              latitudeDelta: 0.015,
              longitudeDelta: 0.015,
            }}
            scrollEnabled={false}
          >
            <Marker coordinate={{ latitude, longitude }} title={title} />
          </MapView>
        </MapRenderBoundary>
      ) : (
        fallbackView
      )}
      <View style={{ padding: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text style={{ fontSize: 12, color: theme.textSecondary }}>
          {locality}, {city}
        </Text>
        <TouchableOpacity onPress={openInMaps}>
          <Text style={{ fontSize: 12, fontWeight: "800", color: theme.primary }}>Open in Maps</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
