import React, { useState } from "react";
import { Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { X } from "lucide-react-native";

import { Button } from "@/components/ui/Button";
import { useAppTheme } from "@/components/ui/SafeScreen";
import { PGFilterParams } from "@/services/pg";

interface FilterSheetProps {
  visible: boolean;
  initialFilters: PGFilterParams;
  onClose: () => void;
  onApply: (filters: PGFilterParams) => void;
}

export function FilterSheet({ visible, initialFilters, onClose, onApply }: FilterSheetProps) {
  const theme = useAppTheme();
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
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 12,
        borderWidth: 1.5,
        marginRight: 8,
        marginBottom: 8,
        backgroundColor: active ? theme.primary : theme.surfaceMuted,
        borderColor: active ? theme.primary : theme.borderSubtle,
      }}
    >
      <Text style={{ fontSize: 12, fontWeight: "700", color: active ? "#FFFFFF" : theme.text }}>
        {label}
      </Text>
    </TouchableOpacity>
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
      <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "flex-end" }}>
        <View
          style={{
            backgroundColor: theme.surface,
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            maxHeight: "85%",
            padding: 20,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <Text style={{ fontSize: 18, fontWeight: "800", color: theme.text }}>Filter & Sort PGs</Text>
            <TouchableOpacity onPress={onClose} hitSlop={10}>
              <X size={22} color={theme.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={{ fontSize: 11, fontWeight: "700", textTransform: "uppercase", color: theme.textSecondary, marginBottom: 8 }}>
              Gender
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: 12 }}>
              {[
                { label: "All", val: "" },
                { label: "Boys", val: "boys" },
                { label: "Girls", val: "girls" },
                { label: "Unisex", val: "unisex" },
              ].map((g) => (
                <Chip key={g.label} label={g.label} active={gender === g.val} onPress={() => setGender(g.val)} />
              ))}
            </View>

            <Text style={{ fontSize: 11, fontWeight: "700", textTransform: "uppercase", color: theme.textSecondary, marginBottom: 8 }}>
              Room Type
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: 12 }}>
              {[
                { label: "All", val: "" },
                { label: "AC", val: "ac" },
                { label: "Non-AC", val: "non_ac" },
              ].map((r) => (
                <Chip key={r.label} label={r.label} active={roomType === r.val} onPress={() => setRoomType(r.val)} />
              ))}
            </View>

            <Text style={{ fontSize: 11, fontWeight: "700", textTransform: "uppercase", color: theme.textSecondary, marginBottom: 8 }}>
              Food Availability
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: 12 }}>
              <Chip label="Any" active={food === undefined} onPress={() => setFood(undefined)} />
              <Chip label="With Food" active={food === true} onPress={() => setFood(true)} />
              <Chip label="Without Food" active={food === false} onPress={() => setFood(false)} />
            </View>

            <Text style={{ fontSize: 11, fontWeight: "700", textTransform: "uppercase", color: theme.textSecondary, marginBottom: 8 }}>
              Sharing Type
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: 12 }}>
              <Chip label="Any" active={sharing === undefined} onPress={() => setSharing(undefined)} />
              {[1, 2, 3, 4].map((s) => (
                <Chip key={s} label={`${s} Sharing`} active={sharing === s} onPress={() => setSharing(s)} />
              ))}
            </View>

            <Text style={{ fontSize: 11, fontWeight: "700", textTransform: "uppercase", color: theme.textSecondary, marginBottom: 8 }}>
              Monthly Rent Range (INR)
            </Text>
            <View style={{ flexDirection: "row", gap: 10, marginBottom: 14 }}>
              <TextInput
                placeholder="Min (e.g. 5000)"
                placeholderTextColor={theme.textMuted}
                keyboardType="numeric"
                value={minRent}
                onChangeText={setMinRent}
                style={{
                  flex: 1,
                  height: 44,
                  paddingHorizontal: 12,
                  borderRadius: 12,
                  backgroundColor: theme.bg,
                  borderWidth: 1,
                  borderColor: theme.borderSubtle,
                  color: theme.text,
                }}
              />
              <TextInput
                placeholder="Max (e.g. 15000)"
                placeholderTextColor={theme.textMuted}
                keyboardType="numeric"
                value={maxRent}
                onChangeText={setMaxRent}
                style={{
                  flex: 1,
                  height: 44,
                  paddingHorizontal: 12,
                  borderRadius: 12,
                  backgroundColor: theme.bg,
                  borderWidth: 1,
                  borderColor: theme.borderSubtle,
                  color: theme.text,
                }}
              />
            </View>

            <Text style={{ fontSize: 11, fontWeight: "700", textTransform: "uppercase", color: theme.textSecondary, marginBottom: 8 }}>
              Location / Area
            </Text>
            <TextInput
              placeholder="e.g. Pallavaram, Velachery, Adyar"
              placeholderTextColor={theme.textMuted}
              value={locality}
              onChangeText={setLocality}
              style={{
                height: 44,
                paddingHorizontal: 12,
                borderRadius: 12,
                backgroundColor: theme.bg,
                borderWidth: 1,
                borderColor: theme.borderSubtle,
                color: theme.text,
                marginBottom: 14,
              }}
            />

            <Text style={{ fontSize: 11, fontWeight: "700", textTransform: "uppercase", color: theme.textSecondary, marginBottom: 8 }}>
              Sort By
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: 18 }}>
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

          <View style={{ flexDirection: "row", gap: 12, paddingTop: 8 }}>
            <Button title="Reset" variant="outline" onPress={handleReset} style={{ flex: 1 }} />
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
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}
