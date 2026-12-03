import React from "react";
import { ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";

import { Button } from "@/components/ui/Button";
import { LordiconIcon, LordiconName } from "@/components/ui/LordiconIcon";
import { SafeScreen, useAppTheme } from "@/components/ui/SafeScreen";

export default function OnboardingScreen() {
  const router = useRouter();
  const theme = useAppTheme();

  const features: { icon: LordiconName; title: string; desc: string }[] = [
    {
      icon: "location",
      title: "Location-First Discovery",
      desc: "Automatically find nearby PG hostels or search any locality across India.",
    },
    {
      icon: "shield",
      title: "PG Trust Score",
      desc: "Transparent 0-100 listing completeness score so you know what details are provided.",
    },
    {
      icon: "sparkles",
      title: "Compare & Daily Motivation",
      desc: "Side-by-side PG comparison, instant alerts, and daily 8 AM inspiration.",
    },
  ];

  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "space-between", padding: 24 }}>
        <View style={{ paddingTop: 16 }}>
          <View
            style={{
              width: 68,
              height: 68,
              borderRadius: 22,
              backgroundColor: theme.primary,
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 22,
              shadowColor: theme.primary,
              shadowOpacity: 0.25,
              shadowRadius: 12,
              elevation: 5,
            }}
          >
            <LordiconIcon name="building" size={40} color="#FFFFFF" />
          </View>
          <Text style={{ fontSize: 30, fontWeight: "900", color: theme.text, lineHeight: 36, marginBottom: 10 }}>
            Your Next Home Away From Home
          </Text>
          <Text style={{ fontSize: 15, color: theme.textSecondary, lineHeight: 22, marginBottom: 28 }}>
            Discover comfortable Paying Guest hostels or list your property with complete privacy and control.
          </Text>

          {features.map((f, i) => (
            <View
              key={i}
              style={{
                flexDirection: "row",
                alignItems: "flex-start",
                backgroundColor: theme.surface,
                padding: 16,
                borderRadius: 20,
                marginBottom: 14,
                borderWidth: 1,
                borderColor: theme.borderSubtle,
                shadowColor: theme.primary,
                shadowOpacity: 0.05,
                shadowRadius: 8,
                elevation: 2,
              }}
            >
              <View
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  backgroundColor: theme.primarySoft,
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: 14,
                }}
              >
                <LordiconIcon name={f.icon} size={30} color={theme.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, fontWeight: "700", color: theme.text, marginBottom: 3 }}>
                  {f.title}
                </Text>
                <Text style={{ fontSize: 13, color: theme.textSecondary, lineHeight: 19 }}>
                  {f.desc}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View style={{ paddingTop: 20, gap: 12 }}>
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
    </SafeScreen>
  );
}
