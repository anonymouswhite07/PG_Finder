import React, { useState } from "react";
import { Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { X } from "lucide-react-native";

import { Button } from "@/components/ui/Button";
import { PGFilterParams } from "@/services/pg";

interface FilterSheetProps {
  visible: boolean;
  initialFilters: PGFilterParams;
  onClose: () => void;
  onApply: (filters: PGFilterParams) => void;
}

export function FilterSheet({ visible, initialFilters, onClose, onApply }: FilterSheetProps) {
  const [gender, setGender] = useState(initialFilters.gender || "");
  const [roomType, setRoomType] = useState(initialFilters.room_type || "");
  const [food, setFood] = useState<boolean | undefined>(initialFilters.food);
  const [sharing, setSharing] = useState<number | undefined>(initialFilters.sharing);
  const [minRent, setMinRent] = useState(initialFilters.min_rent ? String(initialFilters.min_rent) : "");
  const [maxRent, setMaxRent] = useState(initialFilters.max_rent ? String(initialFilters.max_rent) : "");
  const [locality, setLocality] = useState(initialFilters.locality || "");
  const [sortBy, setSortBy] = useState(initialFilters.sort_by || "newest");

  const Chip = ({
    label,
    active,
    onPress,
  }: {
    label: string;
    active: boolean;
    onPress: () => void;
  }) => (
    <Pressable
      onPress={onPress}
      className={`px-3.5 py-2 rounded-xl border mr-2 mb-2 ${
        active
          ? "bg-indigo-600 border-indigo-600"
          : "bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
      }`}
    >
      <Text className={`text-xs font-semibold ${active ? "text-white" : "text-slate-700 dark:text-slate-300"}`}>
        {label}
      </Text>
    </Pressable>
  );

  const handleReset = () => {
    setGender("");
    setRoomType("");
    setFood(undefined);
    setSharing(undefined);
    setMinRent("");
    setMaxRent("");
    setLocality("");
    setSortBy("newest");
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 bg-black/50 justify-end">
        <View className="bg-white dark:bg-slate-900 rounded-t-3xl max-h-[85%] p-5">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-bold text-slate-900 dark:text-white">Filter & Sort PGs</Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <X size={22} color="#64748B" />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text className="text-xs font-semibold uppercase text-slate-500 mb-2">Gender</Text>
            <View className="flex-row flex-wrap mb-3">
              {[
                { label: "All", val: "" },
                { label: "Boys", val: "boys" },
                { label: "Girls", val: "girls" },
                { label: "Unisex", val: "unisex" },
              ].map((g) => (
                <Chip key={g.label} label={g.label} active={gender === g.val} onPress={() => setGender(g.val)} />
              ))}
            </View>

            <Text className="text-xs font-semibold uppercase text-slate-500 mb-2">Room Type</Text>
            <View className="flex-row flex-wrap mb-3">
              {[
                { label: "All", val: "" },
                { label: "AC", val: "ac" },
                { label: "Non-AC", val: "non_ac" },
              ].map((r) => (
                <Chip key={r.label} label={r.label} active={roomType === r.val} onPress={() => setRoomType(r.val)} />
              ))}
            </View>

            <Text className="text-xs font-semibold uppercase text-slate-500 mb-2">Food Availability</Text>
            <View className="flex-row flex-wrap mb-3">
              <Chip label="Any" active={food === undefined} onPress={() => setFood(undefined)} />
              <Chip label="With Food" active={food === true} onPress={() => setFood(true)} />
              <Chip label="Without Food" active={food === false} onPress={() => setFood(false)} />
            </View>

            <Text className="text-xs font-semibold uppercase text-slate-500 mb-2">Sharing Type</Text>
            <View className="flex-row flex-wrap mb-3">
              <Chip label="Any" active={sharing === undefined} onPress={() => setSharing(undefined)} />
              {[1, 2, 3, 4].map((s) => (
                <Chip key={s} label={`${s} Sharing`} active={sharing === s} onPress={() => setSharing(s)} />
              ))}
            </View>

            <Text className="text-xs font-semibold uppercase text-slate-500 mb-2">Monthly Rent Range (INR)</Text>
            <View className="flex-row gap-3 mb-4">
              <TextInput
                placeholder="Min (e.g. 5000)"
                placeholderTextColor="#94A3B8"
                keyboardType="numeric"
                value={minRent}
                onChangeText={setMinRent}
                className="flex-1 h-11 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
              <TextInput
                placeholder="Max (e.g. 15000)"
                placeholderTextColor="#94A3B8"
                keyboardType="numeric"
                value={maxRent}
                onChangeText={setMaxRent}
                className="flex-1 h-11 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </View>

            <Text className="text-xs font-semibold uppercase text-slate-500 mb-2">Location / Area</Text>
            <TextInput
              placeholder="e.g. Pallavaram, Velachery, Adyar"
              placeholderTextColor="#94A3B8"
              value={locality}
              onChangeText={setLocality}
              className="h-11 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white mb-4"
            />

            <Text className="text-xs font-semibold uppercase text-slate-500 mb-2">Sort By</Text>
            <View className="flex-row flex-wrap mb-5">
              {[
                { label: "Newest", val: "newest" },
                { label: "Rent: Low to High", val: "rent_asc" },
                { label: "Rent: High to Low", val: "rent_desc" },
                { label: "Trust Score", val: "trust_desc" },
              ].map((s) => (
                <Chip key={s.val} label={s.label} active={sortBy === s.val} onPress={() => setSortBy(s.val)} />
              ))}
            </View>
          </ScrollView>

          <View className="flex-row gap-3 pt-2">
            <Button title="Reset" variant="outline" onPress={handleReset} className="flex-1" />
            <Button
              title="Apply Filters"
              onPress={() => {
                onApply({
                  gender: gender || undefined,
                  room_type: roomType || undefined,
                  food,
                  sharing,
                  min_rent: minRent ? Number(minRent) : undefined,
                  max_rent: maxRent ? Number(maxRent) : undefined,
                  locality: locality.trim() || undefined,
                  sort_by: sortBy,
                });
                onClose();
              }}
              className="flex-1"
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}
