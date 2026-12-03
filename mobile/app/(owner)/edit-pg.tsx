import React, { useEffect, useState } from "react";
import { Alert, Image, ScrollView, Switch, Text, TouchableOpacity, View } from "react-native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, Camera } from "lucide-react-native";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { LordiconIcon } from "@/components/ui/LordiconIcon";
import { SafeScreen, useAppTheme } from "@/components/ui/SafeScreen";
import { getApiErrorMessage } from "@/services/api";
import { ownerService } from "@/services/owner";
import { pgService } from "@/services/pg";
import { useAuthStore } from "@/store/authStore";

export default function EditPGScreen() {
  const { pgId } = useLocalSearchParams<{ pgId?: string }>();
  const router = useRouter();
  const theme = useAppTheme();
  const queryClient = useQueryClient();
  const ownerEmail = useAuthStore((s) => s.email) || "";

  const isEditing = Boolean(pgId);

  const [name, setName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactEmail, setContactEmail] = useState(ownerEmail);
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Chennai");
  const [locality, setLocality] = useState("");
  const [rentMin, setRentMin] = useState("8000");
  const [rentMax, setRentMax] = useState("12000");
  const [genderCategory, setGenderCategory] = useState<"boys" | "girls" | "unisex">("boys");
  const [roomType, setRoomType] = useState<"ac" | "non_ac" | "both">("both");
  const [foodAvailable, setFoodAvailable] = useState(true);
  const [sharingOptions, setSharingOptions] = useState<number[]>([2, 3]);
  const [wifi, setWifi] = useState(true);
  const [washingMachine, setWashingMachine] = useState(false);
  const [parking, setParking] = useState(false);
  const [description, setDescription] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [newPhotos, setNewPhotos] = useState<string[]>([]);

  const existingQuery = useQuery({
    queryKey: ["pg-detail", pgId],
    queryFn: () => pgService.getById(pgId!),
    enabled: isEditing,
  });

  useEffect(() => {
    const pg = existingQuery.data;
    if (!pg) return;
    setName(pg.name || "");
    setContactPhone(pg.contact_phone || "");
    setContactEmail(pg.contact_email || ownerEmail);
    setAddress(pg.address || "");
    setCity(pg.city || "Chennai");
    setLocality(pg.locality || "");
    setRentMin(String(pg.rent_min ?? 8000));
    setRentMax(String(pg.rent_max ?? 12000));
    setGenderCategory(pg.gender_category || "boys");
    setRoomType(pg.room_type || "both");
    setFoodAvailable(Boolean(pg.food_available));
    setSharingOptions(pg.sharing_options?.length ? pg.sharing_options : [2, 3]);
    setWifi(Boolean(pg.facilities?.wifi));
    setWashingMachine(Boolean(pg.facilities?.washing_machine));
    setParking(Boolean(pg.facilities?.parking));
    setDescription(pg.description || "");
    if (pg.latitude && pg.longitude) {
      setCoords({ lat: pg.latitude, lng: pg.longitude });
    }
  }, [existingQuery.data, ownerEmail]);

  const pickPhotos = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      quality: 0.8,
      selectionLimit: 6,
    });
    if (!res.canceled) {
      setNewPhotos((prev) => [...prev, ...res.assets.map((a) => a.uri)].slice(0, 6));
    }
  };

  const detectCoords = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === "granted") {
        const pos = await Location.getCurrentPositionAsync({});
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      }
    } catch {
      Alert.alert("Location", "Unable to fetch GPS location.");
    }
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        name,
        contact_phone: contactPhone,
        contact_email: contactEmail,
        address,
        city,
        locality,
        latitude: coords?.lat ?? null,
        longitude: coords?.lng ?? null,
        rent_min: Number(rentMin),
        rent_max: Number(rentMax),
        gender_category: genderCategory,
        room_type: roomType,
        food_available: foodAvailable,
        sharing_options: sharingOptions,
        description,
        facilities: {
          wifi,
          washing_machine: washingMachine,
          parking,
        },
      };
      const saved = isEditing
        ? await ownerService.updatePG(pgId!, payload)
        : await ownerService.createPG(payload);
      if (newPhotos.length > 0) {
        await ownerService.uploadPGImages(saved.id, newPhotos);
      }
      return saved;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["owner-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["pg-home"] });
      queryClient.invalidateQueries({ queryKey: ["pg-explore"] });
      Alert.alert(
        "Success",
        isEditing ? "PG details updated!" : "New PG published and users notified!"
      );
      router.replace("/(owner)/dashboard");
    },
    onError: (err) => {
      Alert.alert("Validation Error", getApiErrorMessage(err));
    },
  });

  const toggleSharing = (num: number) => {
    if (sharingOptions.includes(num)) {
      if (sharingOptions.length > 1) {
        setSharingOptions(sharingOptions.filter((x) => x !== num));
      }
    } else {
      setSharingOptions([...sharingOptions, num].sort());
    }
  };

  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={{ padding: 24 }}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={{
            marginBottom: 16,
            width: 42,
            height: 42,
            borderRadius: 21,
            backgroundColor: theme.surface,
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 1,
            borderColor: theme.borderSubtle,
          }}
        >
          <ArrowLeft size={20} color={theme.primary} />
        </TouchableOpacity>

        <Text style={{ fontSize: 24, fontWeight: "900", color: theme.text, marginBottom: 20 }}>
          {isEditing ? "Edit PG Listing" : "Add New PG Listing"}
        </Text>

        <Input label="PG Name" value={name} onChangeText={setName} placeholder="Sri Sai Residency" />
        <Input label="Contact Phone (10 digits)" value={contactPhone} onChangeText={setContactPhone} keyboardType="phone-pad" maxLength={10} />
        <Input label="Contact Email" value={contactEmail} onChangeText={setContactEmail} keyboardType="email-address" autoCapitalize="none" />
        <Input label="City" value={city} onChangeText={setCity} />
        <Input label="Locality" value={locality} onChangeText={setLocality} />
        <Input label="Full Address" value={address} onChangeText={setAddress} multiline />

        <TouchableOpacity
          onPress={detectCoords}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 12,
            borderRadius: 14,
            backgroundColor: theme.primarySoft,
            borderWidth: 1,
            borderColor: theme.border,
            marginBottom: 16,
          }}
        >
          <LordiconIcon name="location" size={20} color={theme.primary} />
          <Text style={{ color: theme.primary, fontWeight: "700", marginLeft: 8, fontSize: 13 }}>
            {coords ? `Pinned (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})` : "Pin Current GPS Location"}
          </Text>
        </TouchableOpacity>

        <View style={{ flexDirection: "row", gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Input label="Min Rent (INR)" value={rentMin} onChangeText={setRentMin} keyboardType="numeric" />
          </View>
          <View style={{ flex: 1 }}>
            <Input label="Max Rent (INR)" value={rentMax} onChangeText={setRentMax} keyboardType="numeric" />
          </View>
        </View>

        <Text style={{ fontSize: 13, fontWeight: "600", color: theme.text, marginBottom: 6 }}>Gender</Text>
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
          {(["boys", "girls", "unisex"] as const).map((g) => {
            const active = genderCategory === g;
            return (
              <TouchableOpacity
                key={g}
                onPress={() => setGenderCategory(g)}
                style={{
                  flex: 1,
                  paddingVertical: 10,
                  borderRadius: 12,
                  borderWidth: 1.5,
                  alignItems: "center",
                  backgroundColor: active ? theme.primary : theme.surface,
                  borderColor: active ? theme.primary : theme.borderSubtle,
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: "700", textTransform: "capitalize", color: active ? "#FFFFFF" : theme.text }}>
                  {g}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={{ fontSize: 13, fontWeight: "600", color: theme.text, marginBottom: 6 }}>Room Type</Text>
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
          {(
            [
              { label: "AC", val: "ac" },
              { label: "Non-AC", val: "non_ac" },
              { label: "Both", val: "both" },
            ] as const
          ).map((r) => {
            const active = roomType === r.val;
            return (
              <TouchableOpacity
                key={r.val}
                onPress={() => setRoomType(r.val)}
                style={{
                  flex: 1,
                  paddingVertical: 10,
                  borderRadius: 12,
                  borderWidth: 1.5,
                  alignItems: "center",
                  backgroundColor: active ? theme.primary : theme.surface,
                  borderColor: active ? theme.primary : theme.borderSubtle,
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: "700", color: active ? "#FFFFFF" : theme.text }}>
                  {r.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={{ fontSize: 13, fontWeight: "600", color: theme.text, marginBottom: 6 }}>Sharing</Text>
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
          {[1, 2, 3, 4].map((num) => {
            const active = sharingOptions.includes(num);
            return (
              <TouchableOpacity
                key={num}
                onPress={() => toggleSharing(num)}
                style={{
                  flex: 1,
                  paddingVertical: 10,
                  borderRadius: 12,
                  borderWidth: 1.5,
                  alignItems: "center",
                  backgroundColor: active ? theme.primary : theme.surface,
                  borderColor: active ? theme.primary : theme.borderSubtle,
                }}
              >
                <Text style={{ fontSize: 12, fontWeight: "700", color: active ? "#FFFFFF" : theme.text }}>
                  {num} Share
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {[
          { label: "Food Available", val: foodAvailable, set: setFoodAvailable },
          { label: "WiFi", val: wifi, set: setWifi },
          { label: "Washing Machine", val: washingMachine, set: setWashingMachine },
          { label: "Parking", val: parking, set: setParking },
        ].map((item) => (
          <View key={item.label} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: theme.borderSubtle }}>
            <Text style={{ fontSize: 14, fontWeight: "600", color: theme.text }}>{item.label}</Text>
            <Switch value={item.val} onValueChange={item.set} trackColor={{ true: theme.primary }} />
          </View>
        ))}

        <View style={{ marginTop: 14 }}>
          <Input label="Description" value={description} onChangeText={setDescription} multiline />
        </View>

        <TouchableOpacity
          onPress={pickPhotos}
          style={{
            height: 54,
            borderRadius: 14,
            borderWidth: 1.5,
            borderStyle: "dashed",
            borderColor: theme.primary,
            backgroundColor: theme.primarySoft,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 12,
          }}
        >
          <Camera size={18} color={theme.primary} />
          <Text style={{ color: theme.primary, fontWeight: "700", marginLeft: 8 }}>
            Upload New Photos ({newPhotos.length})
          </Text>
        </TouchableOpacity>

        {newPhotos.length > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
            {newPhotos.map((uri, idx) => (
              <Image key={idx} source={{ uri }} style={{ width: 80, height: 80, borderRadius: 12, marginRight: 8 }} />
            ))}
          </ScrollView>
        ) : null}

        <Button
          title={isEditing ? "Save PG Changes" : "Publish PG"}
          onPress={() => saveMutation.mutate()}
          loading={saveMutation.isPending}
          style={{ marginBottom: 40 }}
        />
      </ScrollView>
    </SafeScreen>
  );
}
