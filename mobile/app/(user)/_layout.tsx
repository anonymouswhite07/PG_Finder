import React from "react";
import { Tabs } from "expo-router";

import { LordiconIcon } from "@/components/ui/LordiconIcon";
import { useAppTheme } from "@/components/ui/SafeScreen";

export default function UserTabsLayout() {
  const theme = useAppTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopColor: theme.borderSubtle,
          height: 66,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "700",
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color, focused }) => (
            <LordiconIcon name="home" size={24} color={color} loop={focused} autoPlay={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: "All PG",
          tabBarIcon: ({ color, focused }) => (
            <LordiconIcon name="compass" size={24} color={color} loop={focused} autoPlay={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="favourites"
        options={{
          title: "Favourites",
          tabBarIcon: ({ color, focused }) => (
            <LordiconIcon name="heart" size={24} color={color} loop={focused} autoPlay={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, focused }) => (
            <LordiconIcon name="user" size={24} color={color} loop={focused} autoPlay={focused} />
          ),
        }}
      />
    </Tabs>
  );
}
