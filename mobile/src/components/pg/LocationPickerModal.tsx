import React, { useState } from "react";
import { Modal, Pressable, Text, TextInput, View } from "react-native";
import { MapPin, X } from "lucide-react-native";

import { Button } from "@/components/ui/Button";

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
  const [city, setCity] = useState("Chennai");
  const [locality, setLocality] = useState("");

  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View className="flex-1 bg-black/50 justify-center p-5">
        <View className="bg-white dark:bg-slate-900 rounded-2xl p-5">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-bold text-slate-900 dark:text-white">Change Location</Text>
            <Pressable onPress={onClose}>
              <X size={20} color="#64748B" />
            </Pressable>
          </View>

          <TextInput
            placeholder="City (e.g. Chennai)"
            placeholderTextColor="#94A3B8"
            value={city}
            onChangeText={setCity}
            className="h-11 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white mb-3"
          />
          <TextInput
            placeholder="Locality / Area (optional)"
            placeholderTextColor="#94A3B8"
            value={locality}
            onChangeText={setLocality}
            className="h-11 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white mb-4"
          />

          <Text className="text-xs font-semibold uppercase text-slate-500 mb-2">Popular Areas</Text>
          <View className="flex-row flex-wrap gap-2 mb-5">
            {POPULAR_AREAS.map((area) => (
              <Pressable
                key={`${area.city}-${area.locality}`}
                onPress={() => {
                  onSelect(area.city, area.locality);
                  onClose();
                }}
                className="flex-row items-center px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800"
              >
                <MapPin size={12} color="#4F46E5" />
                <Text className="text-xs font-medium text-slate-700 dark:text-slate-200 ml-1">
                  {area.locality}, {area.city}
                </Text>
              </Pressable>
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
