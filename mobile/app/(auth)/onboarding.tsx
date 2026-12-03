import React from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Building2, MapPin, ShieldCheck, Sparkles } from "lucide-react-native";

import { Button } from "@/components/ui/Button";

export default function OnboardingScreen() {
  const router = useRouter();

  const features = [
    {
      icon: <MapPin size={22} color="#4F46E5" />,
      title: "Location-First Discovery",
      desc: "Automatically find nearby PG hostels or search any locality across India.",
    },
    {
      icon: <ShieldCheck size={22} color="#10B981" />,
      title: "PG Trust Score",
      desc: "Transparent 0-100 listing completeness score so you know what details are provided.",
    },
    {
      icon: <Sparkles size={22} color="#F59E0B" />,
      title: "Compare & Daily Motivation",
      desc: "Side-by-side PG comparison, instant alerts, and daily 8 AM inspiration.",
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
      <ScrollView contentContainerClassName="flex-grow justify-between p-6">
        <View className="pt-8">
          <View className="w-16 h-16 rounded-2xl bg-indigo-600 items-center justify-center mb-6">
            <Building2 size={32} color="#FFFFFF" />
          </View>
          <Text className="text-3xl font-extrabold text-slate-900 dark:text-white leading-tight mb-3">
            Your Next Home Away From Home
          </Text>
          <Text className="text-base text-slate-500 dark:text-slate-400 mb-8">
            Discover comfortable Paying Guest hostels or list your property with complete privacy and control.
          </Text>

          {features.map((f, i) => (
            <View
              key={i}
              className="flex-row items-start bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl mb-4 border border-slate-100 dark:border-slate-800"
            >
              <View className="w-11 h-11 rounded-xl bg-white dark:bg-slate-800 items-center justify-center mr-3.5 shadow-sm">
                {f.icon}
              </View>
              <View className="flex-1">
                <Text className="text-base font-bold text-slate-900 dark:text-white mb-0.5">
                  {f.title}
                </Text>
                <Text className="text-sm text-slate-500 dark:text-slate-400 leading-5">
                  {f.desc}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View className="pt-6 gap-3">
          <Button
            title="Get Started"
            onPress={() => router.push("/(auth)/role-select")}
          />
          <Button
            title="I already have an account"
            variant="outline"
            onPress={() => router.push("/(auth)/login")}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
