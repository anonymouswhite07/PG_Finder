import React, { useEffect, useState } from "react";
import { Alert, Image, Pressable, ScrollView, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, Camera, MapPin } from "lucide-react-native";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { getApiErrorMessage } from "@/services/api";
import { ownerService } from "@/services/owner";
import { pgService } from "@/services/pg";
import { useAuthStore } from "@/store/authStore";

export default function EditPGScreen() {
  const { pgId } = useLocalSearchParams<{ pgId?: string }>();
  const router = useRouter();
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
    setName(pg.name);
    setContactPhone(pg.contact_phone);
    setContactEmail(pg.contact_email);
    setAddress(pg.address);
    setCity(pg.city);
    setLocality(pg.locality);
    setRentMin(String(pg.rent_min));
    setRentMax(String(pg.rent_max));
    setGenderCategory(pg.gender_category);
    setRoomType(pg.room_type);
    setFoodAvailable(pg.food_available);
    setSharingOptions(pg.sharing_options);
    setWifi(Boolean(pg.facilities?.wifi));
    setWashingMachine(Boolean(pg.facilities?.washing_machine));
    setParking(Boolean(pg.facilities?.parking));
    setDescription(pg.description || "");
    if (pg.latitude && pg.longitude) {
      setCoords({ lat: pg.latitude, lng: pg.longitude });
    }
  }, [existingQuery.data]);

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
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status === "granted") {
      const pos = await Location.getCurrentPositionAsync({});
      setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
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
    <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
      <ScrollView contentContainerClassName="p-6">
        <Pressable
          onPress={() => router.back()}
          className="mb-4 w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-900 items-center justify-center"
        >
          <ArrowLeft size={20} color="#475569" />
        </Pressable>

        <Text className="text-2xl font-extrabold text-slate-900 dark:text-white mb-6">
          {isEditing ? "Edit PG Listing" : "Add New PG Listing"}
        </Text>

        <Input label="PG Name" value={name} onChangeText={setName} placeholder="Sri Sai Residency" />
        <Input label="Contact Phone (10 digits)" value={contactPhone} onChangeText={setContactPhone} keyboardType="phone-pad" maxLength={10} />
        <Input label="Contact Email" value={contactEmail} onChangeText={setContactEmail} keyboardType="email-address" autoCapitalize="none" />
        <Input label="City" value={city} onChangeText={setCity} />
        <Input label="Locality" value={locality} onChangeText={setLocality} />
        <Input label="Full Address" value={address} onChangeText={setAddress} multiline />

        <Pressable
          onPress={detectCoords}
          className="flex-row items-center justify-center py-3 rounded-xl bg-indigo-50 dark:bg-indigo-950 border border-indigo-200 dark:border-indigo-800 mb-4"
        >
          <MapPin size={18} color="#4F46E5" />
          <Text className="text-indigo-600 dark:text-indigo-300 font-semibold ml-2 text-sm">
            {coords ? `Pinned (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})` : "Pin Current GPS Location"}
          </Text>
        </Pressable>

        <View className="flex-row gap-3">
          <View className="flex-1">
            <Input label="Min Rent (INR)" value={rentMin} onChangeText={setRentMin} keyboardType="numeric" />
          </View>
          <View className="flex-1">
            <Input label="Max Rent (INR)" value={rentMax} onChangeText={setRentMax} keyboardType="numeric" />
          </View>
        </View>

        <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Gender</Text>
        <View className="flex-row gap-2 mb-4">
          {(["boys", "girls", "unisex"] as const).map((g) => (
            <Pressable
              key={g}
              onPress={() => setGenderCategory(g)}
              className={`flex-1 py-2.5 rounded-xl border items-center ${
                genderCategory === g ? "bg-emerald-600 border-emerald-600" : "border-slate-200 dark:border-slate-700"
              }`}
            >
              <Text className={`text-sm font-semibold capitalize ${genderCategory === g ? "text-white" : "text-slate-700 dark:text-slate-300"}`}>
                {g}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Room Type</Text>
        <View className="flex-row gap-2 mb-4">
          {(
            [
              { label: "AC", val: "ac" },
              { label: "Non-AC", val: "non_ac" },
              { label: "Both", val: "both" },
            ] as const
          ).map((r) => (
            <Pressable
              key={r.val}
              onPress={() => setRoomType(r.val)}
              className={`flex-1 py-2.5 rounded-xl border items-center ${
                roomType === r.val ? "bg-indigo-600 border-indigo-600" : "border-slate-200 dark:border-slate-700"
              }`}
            >
              <Text className={`text-sm font-semibold ${roomType === r.val ? "text-white" : "text-slate-700 dark:text-slate-300"}`}>
                {r.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Sharing</Text>
        <View className="flex-row gap-2 mb-4">
          {[1, 2, 3, 4].map((num) => (
            <Pressable
              key={num}
              onPress={() => toggleSharing(num)}
              className={`flex-1 py-2.5 rounded-xl border items-center ${
                sharingOptions.includes(num) ? "bg-indigo-600 border-indigo-600" : "border-slate-200 dark:border-slate-700"
              }`}
            >
              <Text className={`text-sm font-semibold ${sharingOptions.includes(num) ? "text-white" : "text-slate-700 dark:text-slate-300"}`}>
                {num} Share
              </Text>
            </Pressable>
          ))}
        </View>

        <View className="flex-row items-center justify-between py-2.5">
          <Text className="text-sm font-medium text-slate-700 dark:text-slate-300">Food Available</Text>
          <Switch value={foodAvailable} onValueChange={setFoodAvailable} />
        </View>
        <View className="flex-row items-center justify-between py-2.5">
          <Text className="text-sm font-medium text-slate-700 dark:text-slate-300">WiFi</Text>
          <Switch value={wifi} onValueChange={setWifi} />
        </View>
        <View className="flex-row items-center justify-between py-2.5">
          <Text className="text-sm font-medium text-slate-700 dark:text-slate-300">Washing Machine</Text>
          <Switch value={washingMachine} onValueChange={setWashingMachine} />
        </View>
        <View className="flex-row items-center justify-between py-2.5 mb-4">
          <Text className="text-sm font-medium text-slate-700 dark:text-slate-300">Parking</Text>
          <Switch value={parking} onValueChange={setParking} />
        </View>

        <Input label="Description" value={description} onChangeText={setDescription} multiline />

        <Pressable
          onPress={pickPhotos}
          className="h-14 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 flex-row items-center justify-center mb-3"
        >
          <Camera size={18} color="#4F46E5" />
          <Text className="text-indigo-600 font-semibold ml-2">Upload New Photos ({newPhotos.length})</Text>
        </Pressable>
        {newPhotos.length > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
            {newPhotos.map((uri, idx) => (
              <Image key={idx} source={{ uri }} className="w-20 h-20 rounded-xl mr-2" />
            ))}
          </ScrollView>
        ) : null}

        <Button
          title={isEditing ? "Save PG Changes" : "Publish PG"}
          variant="secondary"
          onPress={() => saveMutation.mutate()}
          loading={saveMutation.isPending}
          className="mb-10"
        />
      </ScrollView>
    </SafeAreaView>
  );
}
