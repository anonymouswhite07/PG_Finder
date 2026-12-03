import React from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ArrowLeft, Building, Search } from "lucide-react-native";

export default function RoleSelectScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950 p-6">
      <Pressable onPress={() => router.back()} className="mb-6 w-10 h-10 rounded-full bg-white dark:bg-slate-900 items-center justify-center border border-slate-200 dark:border-slate-800">
        <ArrowLeft size={20} color="#475569" />
      </Pressable>

      <Text className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">
        Choose Your Role
      </Text>
      <Text className="text-sm text-slate-500 dark:text-slate-400 mb-8">
        Select how you want to use PG Finder. Each role has a dedicated experience.
      </Text>

      <Pressable
        onPress={() => router.push("/(auth)/register-user")}
        className="bg-white dark:bg-slate-900 rounded-2xl p-5 border-2 border-indigo-500 mb-5 shadow-sm active:opacity-90"
      >
        <View className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950 items-center justify-center mb-3">
          <Search size={24} color="#4F46E5" />
        </View>
        <Text className="text-xl font-bold text-slate-900 dark:text-white mb-1">
          I am Looking for a PG
        </Text>
        <Text className="text-sm text-slate-500 dark:text-slate-400">
          Student or Working Professional — discover nearby PGs, filter by budget & amenities, save favourites, and compare.
        </Text>
      </Pressable>

      <Pressable
        onPress={() => router.push("/(auth)/register-owner")}
        className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm active:opacity-90"
      >
        <View className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950 items-center justify-center mb-3">
          <Building size={24} color="#10B981" />
        </View>
        <Text className="text-xl font-bold text-slate-900 dark:text-white mb-1">
          I am a PG Owner
        </Text>
        <Text className="text-sm text-slate-500 dark:text-slate-400">
          List your PG hostel with photos, rent range, facilities, and track interest securely.
        </Text>
      </Pressable>

      <Pressable onPress={() => router.push("/(auth)/login")} className="mt-8 items-center">
        <Text className="text-sm text-slate-600 dark:text-slate-400">
          Already registered? <Text className="text-indigo-600 font-bold">Sign In</Text>
        </Text>
      </Pressable>
    </SafeAreaView>
  );
}
