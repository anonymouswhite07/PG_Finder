import React, { useEffect } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Building2 } from "lucide-react-native";

import { useAuthStore } from "@/store/authStore";

export default function SplashScreen() {
  const router = useRouter();
  const { isHydrated, accessToken, role } = useAuthStore();

  useEffect(() => {
    if (!isHydrated) return;
    const timer = setTimeout(() => {
      if (accessToken && role === "user") {
        router.replace("/(user)/home");
      } else if (accessToken && role === "owner") {
        router.replace("/(owner)/dashboard");
      } else {
        router.replace("/(auth)/onboarding");
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [isHydrated, accessToken, role, router]);

  return (
    <View className="flex-1 bg-slate-950 items-center justify-center px-6">
      <View className="w-20 h-20 rounded-3xl bg-indigo-600 items-center justify-center mb-5 shadow-lg">
        <Building2 size={40} color="#FFFFFF" />
      </View>
      <Text className="text-3xl font-extrabold text-white tracking-tight">PG Finder</Text>
      <Text className="text-slate-400 text-sm mt-2 mb-8">
        Find verified-detail PG hostels near you
      </Text>
      <ActivityIndicator color="#818CF8" size="large" />
    </View>
  );
}
