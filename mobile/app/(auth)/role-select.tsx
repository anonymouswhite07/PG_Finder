import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";

import { LordiconIcon } from "@/components/ui/LordiconIcon";
import { SafeScreen, useAppTheme } from "@/components/ui/SafeScreen";

export default function RoleSelectScreen() {
  const router = useRouter();
  const theme = useAppTheme();

  return (
    <SafeScreen style={{ padding: 24 }}>
      <TouchableOpacity
        onPress={() => router.back()}
        style={{
          marginBottom: 24,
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

      <Text style={{ fontSize: 26, fontWeight: "900", color: theme.text, marginBottom: 6 }}>
        Choose Your Role
      </Text>
      <Text style={{ fontSize: 14, color: theme.textSecondary, marginBottom: 28, lineHeight: 20 }}>
        Select how you want to use PG Finder. Each role has a dedicated experience.
      </Text>

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => router.push("/(auth)/register-user")}
        style={{
          backgroundColor: theme.surface,
          borderRadius: 22,
          padding: 20,
          borderWidth: 2,
          borderColor: theme.primary,
          marginBottom: 16,
          shadowColor: theme.primary,
          shadowOpacity: 0.1,
          shadowRadius: 10,
          elevation: 3,
        }}
      >
        <View
          style={{
            width: 52,
            height: 52,
            borderRadius: 16,
            backgroundColor: theme.primarySoft,
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 12,
          }}
        >
          <LordiconIcon name="search" size={32} color={theme.primary} />
        </View>
        <Text style={{ fontSize: 20, fontWeight: "800", color: theme.text, marginBottom: 4 }}>
          I am Looking for a PG
        </Text>
        <Text style={{ fontSize: 14, color: theme.textSecondary, lineHeight: 20 }}>
          Student or Working Professional — discover nearby PGs, filter by budget & amenities, save favourites, and compare.
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => router.push("/(auth)/register-owner")}
        style={{
          backgroundColor: theme.surface,
          borderRadius: 22,
          padding: 20,
          borderWidth: 1.5,
          borderColor: theme.border,
          shadowColor: theme.primary,
          shadowOpacity: 0.06,
          shadowRadius: 8,
          elevation: 2,
        }}
      >
        <View
          style={{
            width: 52,
            height: 52,
            borderRadius: 16,
            backgroundColor: theme.primarySoft,
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 12,
          }}
        >
          <LordiconIcon name="building" size={32} color={theme.primary} />
        </View>
        <Text style={{ fontSize: 20, fontWeight: "800", color: theme.text, marginBottom: 4 }}>
          I am a PG Owner
        </Text>
        <Text style={{ fontSize: 14, color: theme.textSecondary, lineHeight: 20 }}>
          List your PG hostel with photos, rent range, facilities, and track interest securely.
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => router.push("/(auth)/login")}
        style={{ marginTop: 28, alignItems: "center" }}
      >
        <Text style={{ fontSize: 14, color: theme.textSecondary }}>
          Already registered?{" "}
          <Text style={{ color: theme.primary, fontWeight: "700" }}>Sign In</Text>
        </Text>
      </TouchableOpacity>
    </SafeScreen>
  );
}
