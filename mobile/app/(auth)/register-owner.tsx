import React, { useState } from "react";
import { Image, Pressable, ScrollView, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { zodResolver } from "@hookform/resolvers/zod";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { ArrowLeft, Camera, MapPin } from "lucide-react-native";
import { z } from "zod";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { getApiErrorMessage } from "@/services/api";
import { authService } from "@/services/auth";
import { ownerService } from "@/services/owner";
import { useAuthStore } from "@/store/authStore";
import { ownerRegisterSchema } from "@/utils/validation";

type OwnerRegisterForm = z.infer<typeof ownerRegisterSchema>;

export default function RegisterOwnerScreen() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);
  const [photos, setPhotos] = useState<string[]>([]);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<OwnerRegisterForm>({
    resolver: zodResolver(ownerRegisterSchema),
    defaultValues: {
      full_name: "",
      pg_name: "",
      pg_contact: "",
      email: "",
      address: "",
      city: "Chennai",
      locality: "",
      rent_min: 8000,
      rent_max: 12000,
      gender_category: "boys",
      room_type: "both",
      food_available: true,
      sharing_options: [2, 3],
      washing_machine: true,
      wifi: true,
      parking: false,
      password: "",
    },
  });

  const genderCat = watch("gender_category");
  const roomType = watch("room_type");
  const sharingOpts = watch("sharing_options");

  const pickPhotos = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      quality: 0.8,
      selectionLimit: 6,
    });
    if (!res.canceled) {
      setPhotos((prev) => [...prev, ...res.assets.map((a) => a.uri)].slice(0, 6));
    }
  };

  const detectLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status === "granted") {
      const loc = await Location.getCurrentPositionAsync({});
      setCoords({ lat: loc.coords.latitude, lng: loc.coords.longitude });
    }
  };

  const toggleSharing = (num: number) => {
    if (sharingOpts.includes(num)) {
      if (sharingOpts.length > 1) {
        setValue(
          "sharing_options",
          sharingOpts.filter((x) => x !== num)
        );
      }
    } else {
      setValue("sharing_options", [...sharingOpts, num].sort());
    }
  };

  const onSubmit = async (values: OwnerRegisterForm) => {
    setServerError("");
    setLoading(true);
    try {
      const res = await authService.registerOwner({
        ...values,
        latitude: coords?.lat ?? 12.9716,
        longitude: coords?.lng ?? 80.2206,
      });
      await setSession({
        accessToken: res.access_token,
        refreshToken: res.refresh_token,
        role: res.role,
        userId: res.user_id,
        email: res.email,
      });

      if (photos.length > 0) {
        const dash = await ownerService.getDashboard();
        const pgId = dash.listings[0]?.id;
        if (pgId) {
          await ownerService.uploadPGImages(pgId, photos).catch(() => {});
        }
      }
      router.replace("/(owner)/dashboard");
    } catch (err) {
      setServerError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
      <ScrollView contentContainerClassName="p-6">
        <Pressable
          onPress={() => router.back()}
          className="mb-5 w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-900 items-center justify-center"
        >
          <ArrowLeft size={20} color="#475569" />
        </Pressable>

        <Text className="text-2xl font-extrabold text-slate-900 dark:text-white mb-1">
          Register as PG Owner
        </Text>
        <Text className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          Create your owner account and publish your PG hostel listing.
        </Text>

        {serverError ? (
          <View className="bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-800 p-3 rounded-xl mb-4">
            <Text className="text-rose-600 dark:text-rose-300 text-sm">{serverError}</Text>
          </View>
        ) : null}

        <Controller
          control={control}
          name="full_name"
          render={({ field: { onChange, value } }) => (
            <Input label="Owner Full Name" placeholder="Karthik Sundaram" value={value} onChangeText={onChange} error={errors.full_name?.message} />
          )}
        />
        <Controller
          control={control}
          name="pg_name"
          render={({ field: { onChange, value } }) => (
            <Input label="PG Hostel Name" placeholder="Sri Sai Residency PG" value={value} onChangeText={onChange} error={errors.pg_name?.message} />
          )}
        />
        <Controller
          control={control}
          name="pg_contact"
          render={({ field: { onChange, value } }) => (
            <Input label="PG Contact Number" placeholder="9840123456" keyboardType="phone-pad" maxLength={10} value={value} onChangeText={onChange} error={errors.pg_contact?.message} />
          )}
        />
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, value } }) => (
            <Input label="Owner Email" placeholder="owner@example.com" keyboardType="email-address" autoCapitalize="none" value={value} onChangeText={onChange} error={errors.email?.message} />
          )}
        />
        <Controller
          control={control}
          name="city"
          render={({ field: { onChange, value } }) => (
            <Input label="City" placeholder="Chennai" value={value} onChangeText={onChange} error={errors.city?.message} />
          )}
        />
        <Controller
          control={control}
          name="locality"
          render={({ field: { onChange, value } }) => (
            <Input label="Locality / Area" placeholder="Pallavaram" value={value} onChangeText={onChange} error={errors.locality?.message} />
          )}
        />
        <Controller
          control={control}
          name="address"
          render={({ field: { onChange, value } }) => (
            <Input label="Full Street Address" placeholder="24 GST Road, Near Bus Stand" multiline value={value} onChangeText={onChange} error={errors.address?.message} />
          )}
        />

        <Pressable
          onPress={detectLocation}
          className="flex-row items-center justify-center py-3 rounded-xl bg-indigo-50 dark:bg-indigo-950 border border-indigo-200 dark:border-indigo-800 mb-4"
        >
          <MapPin size={18} color="#4F46E5" />
          <Text className="text-indigo-600 dark:text-indigo-300 font-semibold ml-2 text-sm">
            {coords ? `Pinned (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})` : "Pin Current GPS Location"}
          </Text>
        </Pressable>

        <View className="flex-row gap-3">
          <View className="flex-1">
            <Controller
              control={control}
              name="rent_min"
              render={({ field: { onChange, value } }) => (
                <Input label="Min Rent (INR)" keyboardType="numeric" value={String(value)} onChangeText={onChange} error={errors.rent_min?.message} />
              )}
            />
          </View>
          <View className="flex-1">
            <Controller
              control={control}
              name="rent_max"
              render={({ field: { onChange, value } }) => (
                <Input label="Max Rent (INR)" keyboardType="numeric" value={String(value)} onChangeText={onChange} error={errors.rent_max?.message} />
              )}
            />
          </View>
        </View>

        <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Gender Category</Text>
        <View className="flex-row gap-2 mb-4">
          {(["boys", "girls", "unisex"] as const).map((g) => (
            <Pressable
              key={g}
              onPress={() => setValue("gender_category", g)}
              className={`flex-1 py-2.5 rounded-xl border items-center ${
                genderCat === g ? "bg-emerald-600 border-emerald-600" : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700"
              }`}
            >
              <Text className={`text-sm font-semibold capitalize ${genderCat === g ? "text-white" : "text-slate-700 dark:text-slate-300"}`}>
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
              onPress={() => setValue("room_type", r.val)}
              className={`flex-1 py-2.5 rounded-xl border items-center ${
                roomType === r.val ? "bg-indigo-600 border-indigo-600" : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700"
              }`}
            >
              <Text className={`text-sm font-semibold ${roomType === r.val ? "text-white" : "text-slate-700 dark:text-slate-300"}`}>
                {r.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Sharing Options</Text>
        <View className="flex-row gap-2 mb-4">
          {[1, 2, 3, 4].map((num) => {
            const active = sharingOpts.includes(num);
            return (
              <Pressable
                key={num}
                onPress={() => toggleSharing(num)}
                className={`flex-1 py-2.5 rounded-xl border items-center ${
                  active ? "bg-indigo-600 border-indigo-600" : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700"
                }`}
              >
                <Text className={`text-sm font-semibold ${active ? "text-white" : "text-slate-700 dark:text-slate-300"}`}>
                  {num} Share
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Toggles */}
        {(
          [
            { name: "food_available", label: "Food Available" },
            { name: "wifi", label: "WiFi Included" },
            { name: "washing_machine", label: "Washing Machine" },
            { name: "parking", label: "Parking Available" },
          ] as const
        ).map((item) => (
          <Controller
            key={item.name}
            control={control}
            name={item.name}
            render={({ field: { onChange, value } }) => (
              <View className="flex-row items-center justify-between py-2.5 border-b border-slate-100 dark:border-slate-800">
                <Text className="text-sm font-medium text-slate-700 dark:text-slate-300">{item.label}</Text>
                <Switch value={value} onValueChange={onChange} />
              </View>
            )}
          />
        ))}

        {/* Photos */}
        <View className="my-4">
          <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            PG Photographs ({photos.length}/6)
          </Text>
          <Pressable
            onPress={pickPhotos}
            className="h-14 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 flex-row items-center justify-center"
          >
            <Camera size={18} color="#4F46E5" />
            <Text className="text-indigo-600 font-semibold ml-2">Select Multiple Photos</Text>
          </Pressable>
          {photos.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-3">
              {photos.map((uri, i) => (
                <Image key={i} source={{ uri }} className="w-20 h-20 rounded-xl mr-2" />
              ))}
            </ScrollView>
          ) : null}
        </View>

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Password"
              placeholder="Min 8 chars, 1 letter & 1 number"
              secureTextEntry
              value={value}
              onChangeText={onChange}
              error={errors.password?.message}
            />
          )}
        />

        <Button
          title="Register & Publish PG"
          variant="secondary"
          onPress={handleSubmit(onSubmit)}
          loading={loading}
          className="mt-2 mb-8"
        />
      </ScrollView>
    </SafeAreaView>
  );
}
