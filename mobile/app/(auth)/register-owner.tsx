import React, { useState } from "react";
import { Image, ScrollView, Switch, Text, TouchableOpacity, View } from "react-native";
import { zodResolver } from "@hookform/resolvers/zod";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { ArrowLeft, Camera } from "lucide-react-native";
import { z } from "zod";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { LordiconIcon } from "@/components/ui/LordiconIcon";
import { SafeScreen, useAppTheme } from "@/components/ui/SafeScreen";
import { getApiErrorMessage } from "@/services/api";
import { authService } from "@/services/auth";
import { ownerService } from "@/services/owner";
import { useAuthStore } from "@/store/authStore";
import { ownerRegisterSchema } from "@/utils/validation";

type OwnerRegisterForm = z.infer<typeof ownerRegisterSchema>;

export default function RegisterOwnerScreen() {
  const router = useRouter();
  const theme = useAppTheme();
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
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === "granted") {
        const loc = await Location.getCurrentPositionAsync({});
        setCoords({ lat: loc.coords.latitude, lng: loc.coords.longitude });
      }
    } catch {
      // Fallback coordinates will be used
    }
  };

  const toggleSharing = (num: number) => {
    if (sharingOpts.includes(num)) {
      if (sharingOpts.length > 1) {
        setValue("sharing_options", sharingOpts.filter((x) => x !== num));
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
    <SafeScreen>
      <ScrollView contentContainerStyle={{ padding: 24 }}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={{
            marginBottom: 18,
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

        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }}>
          <LordiconIcon name="building" size={32} color={theme.primary} />
          <Text style={{ fontSize: 24, fontWeight: "900", color: theme.text, marginLeft: 8 }}>
            Register as PG Owner
          </Text>
        </View>
        <Text style={{ fontSize: 14, color: theme.textSecondary, marginBottom: 22 }}>
          Create your owner account and publish your PG hostel listing.
        </Text>

        {serverError ? (
          <View style={{ backgroundColor: theme.dangerSoft, borderWidth: 1, borderColor: theme.danger, padding: 12, borderRadius: 14, marginBottom: 16 }}>
            <Text style={{ color: theme.danger, fontSize: 13 }}>{serverError}</Text>
          </View>
        ) : null}

        <Controller control={control} name="full_name" render={({ field: { onChange, value } }) => (
          <Input label="Owner Full Name" placeholder="Karthik Sundaram" value={value} onChangeText={onChange} error={errors.full_name?.message} />
        )} />
        <Controller control={control} name="pg_name" render={({ field: { onChange, value } }) => (
          <Input label="PG Hostel Name" placeholder="Sri Sai Residency PG" value={value} onChangeText={onChange} error={errors.pg_name?.message} />
        )} />
        <Controller control={control} name="pg_contact" render={({ field: { onChange, value } }) => (
          <Input label="PG Contact Number" placeholder="9840123456" keyboardType="phone-pad" maxLength={10} value={value} onChangeText={onChange} error={errors.pg_contact?.message} />
        )} />
        <Controller control={control} name="email" render={({ field: { onChange, value } }) => (
          <Input label="Owner Email" placeholder="owner@example.com" keyboardType="email-address" autoCapitalize="none" value={value} onChangeText={onChange} error={errors.email?.message} />
        )} />
        <Controller control={control} name="city" render={({ field: { onChange, value } }) => (
          <Input label="City" placeholder="Chennai" value={value} onChangeText={onChange} error={errors.city?.message} />
        )} />
        <Controller control={control} name="locality" render={({ field: { onChange, value } }) => (
          <Input label="Locality / Area" placeholder="Pallavaram" value={value} onChangeText={onChange} error={errors.locality?.message} />
        )} />
        <Controller control={control} name="address" render={({ field: { onChange, value } }) => (
          <Input label="Full Street Address" placeholder="24 GST Road, Near Bus Stand" multiline value={value} onChangeText={onChange} error={errors.address?.message} />
        )} />

        <TouchableOpacity
          onPress={detectLocation}
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            paddingVertical: 12,
            borderRadius: 14,
            backgroundColor: theme.primarySoft,
            borderWidth: 1,
            borderColor: theme.border,
            marginBottom: 14,
          }}
        >
          <LordiconIcon name="location" size={20} color={theme.primary} />
          <Text style={{ color: theme.primary, fontWeight: "700", marginLeft: 8, fontSize: 13 }}>
            {coords ? `Pinned (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})` : "Pin Current GPS Location"}
          </Text>
        </TouchableOpacity>

        <View style={{ flexDirection: "row", gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Controller control={control} name="rent_min" render={({ field: { onChange, value } }) => (
              <Input label="Min Rent (INR)" keyboardType="numeric" value={String(value)} onChangeText={onChange} error={errors.rent_min?.message} />
            )} />
          </View>
          <View style={{ flex: 1 }}>
            <Controller control={control} name="rent_max" render={({ field: { onChange, value } }) => (
              <Input label="Max Rent (INR)" keyboardType="numeric" value={String(value)} onChangeText={onChange} error={errors.rent_max?.message} />
            )} />
          </View>
        </View>

        <Text style={{ fontSize: 13, fontWeight: "600", color: theme.text, marginBottom: 6 }}>Gender Category</Text>
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
          {(["boys", "girls", "unisex"] as const).map((g) => {
            const active = genderCat === g;
            return (
              <TouchableOpacity
                key={g}
                onPress={() => setValue("gender_category", g)}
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
                onPress={() => setValue("room_type", r.val)}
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

        <Text style={{ fontSize: 13, fontWeight: "600", color: theme.text, marginBottom: 6 }}>Sharing Options</Text>
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
          {[1, 2, 3, 4].map((num) => {
            const active = sharingOpts.includes(num);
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
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: theme.borderSubtle }}>
                <Text style={{ fontSize: 14, fontWeight: "600", color: theme.text }}>{item.label}</Text>
                <Switch value={value} onValueChange={onChange} trackColor={{ true: theme.primary }} />
              </View>
            )}
          />
        ))}

        <View style={{ marginVertical: 16 }}>
          <Text style={{ fontSize: 13, fontWeight: "600", color: theme.text, marginBottom: 8 }}>
            PG Photographs ({photos.length}/6)
          </Text>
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
            }}
          >
            <Camera size={18} color={theme.primary} />
            <Text style={{ color: theme.primary, fontWeight: "700", marginLeft: 8 }}>
              Select Multiple Photos
            </Text>
          </TouchableOpacity>
          {photos.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }}>
              {photos.map((uri, i) => (
                <Image key={i} source={{ uri }} style={{ width: 80, height: 80, borderRadius: 12, marginRight: 8 }} />
              ))}
            </ScrollView>
          ) : null}
        </View>

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, value } }) => (
            <Input label="Password" placeholder="Min 8 chars, 1 letter & 1 number" secureTextEntry value={value} onChangeText={onChange} error={errors.password?.message} />
          )}
        />

        <Button
          title="Register & Publish PG"
          onPress={handleSubmit(onSubmit)}
          loading={loading}
          style={{ marginTop: 8, marginBottom: 32 }}
        />
      </ScrollView>
    </SafeScreen>
  );
}
