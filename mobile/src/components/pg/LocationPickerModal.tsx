import React, { useState } from "react";
import { Modal, Text, TextInput, TouchableOpacity, View } from "react-native";
import { X } from "lucide-react-native";

import { Button } from "@/components/ui/Button";
import { LordiconIcon } from "@/components/ui/LordiconIcon";
import { useAppTheme } from "@/components/ui/SafeScreen";

const POPULAR_AREAS = [
  { city: "Chennai", locality: "Pallavaram" },
  { city: "Chennai", locality: "Velachery" },
  { city: "Chennai", locality: "Thoraipakkam" },
  { city: "Chennai", locality: "Adyar" },
  { city: "Chennai", locality: "Guindy" },
  { city: "Bengaluru", locality: "Koramangala" },
];

export function LocationPickerModal({
  visible,
  onClose,
  onSelect,
}: {
  visible: boolean;
  onClose: () => void;
  onSelect: (city: string, locality: string) => void;
}) {
  const theme = useAppTheme();
  const [city, setCity] = useState("Chennai");
  const [locality, setLocality] = useState("");

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "center", padding: 20 }}>
        <View style={{ backgroundColor: theme.surface, borderRadius: 24, padding: 20 }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <Text style={{ fontSize: 18, fontWeight: "800", color: theme.text }}>Change Location</Text>
            <TouchableOpacity onPress={onClose}>
              <X size={20} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>

          <TextInput
            placeholder="City (e.g. Chennai)"
            placeholderTextColor={theme.textMuted}
            value={city}
            onChangeText={setCity}
            style={{
              height: 46,
              paddingHorizontal: 12,
              borderRadius: 12,
              backgroundColor: theme.bg,
              borderWidth: 1,
              borderColor: theme.borderSubtle,
              color: theme.text,
              marginBottom: 12,
            }}
          />
          <TextInput
            placeholder="Locality / Area (optional)"
            placeholderTextColor={theme.textMuted}
            value={locality}
            onChangeText={setLocality}
            style={{
              height: 46,
              paddingHorizontal: 12,
              borderRadius: 12,
              backgroundColor: theme.bg,
              borderWidth: 1,
              borderColor: theme.borderSubtle,
              color: theme.text,
              marginBottom: 16,
            }}
          />

          <Text style={{ fontSize: 11, fontWeight: "700", textTransform: "uppercase", color: theme.textSecondary, marginBottom: 8 }}>
            Popular Areas
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
            {POPULAR_AREAS.map((area) => (
              <TouchableOpacity
                key={`${area.city}-${area.locality}`}
                onPress={() => {
                  onSelect(area.city, area.locality);
                  onClose();
                }}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingHorizontal: 12,
                  paddingVertical: 7,
                  borderRadius: 999,
                  backgroundColor: theme.primarySoft,
                }}
              >
                <LordiconIcon name="location" size={16} color={theme.primary} />
                <Text style={{ fontSize: 12, fontWeight: "600", color: theme.primary, marginLeft: 4 }}>
                  {area.locality}, {area.city}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Button
            title="Search This Location"
            onPress={() => {
              onSelect(city.trim() || "Chennai", locality.trim());
              onClose();
            }}
          />
        </View>
      </View>
    </Modal>
  );
}
