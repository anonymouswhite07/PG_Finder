import React, { useEffect, useState } from "react";
import { Alert, ScrollView, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Building, Moon } from "lucide-react-native";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { ErrorState } from "@/components/ui/StateViews";
import { getApiErrorMessage } from "@/services/api";
import { authService } from "@/services/auth";
import { ownerService } from "@/services/owner";
import { useAuthStore } from "@/store/authStore";
import { useThemeStore } from "@/store/themeStore";

export default function OwnerProfileScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { refreshToken, clearSession } = useAuthStore();
  const { isDark, toggleTheme } = useThemeStore();

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");

  const dashQuery = useQuery({
    queryKey: ["owner-dashboard"],
    queryFn: ownerService.getDashboard,
  });

  useEffect(() => {
    if (dashQuery.data?.owner) {
      setFullName(dashQuery.data.owner.full_name);
      setPhone(dashQuery.data.owner.phone);
    }
  }, [dashQuery.data]);

  const updateMutation = useMutation({
    mutationFn: () => ownerService.updateProfile({ full_name: fullName, phone }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["owner-dashboard"] });
      setEditing(false);
      Alert.alert("Saved", "Owner profile updated.");
    },
    onError: (err) => Alert.alert("Error", getApiErrorMessage(err)),
  });

  const handleLogout = async () => {
    await authService.logout(refreshToken).catch(() => {});
    await clearSession();
    router.replace("/(auth)/login");
  };

  if (dashQuery.isError) {
    return (
      <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950 justify-center">
        <ErrorState
          message={getApiErrorMessage(dashQuery.error)}
          onRetry={() => dashQuery.refetch()}
        />
      </SafeAreaView>
    );
  }

  const owner = dashQuery.data?.owner;
  const listings = dashQuery.data?.listings ?? [];

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950">
      <ScrollView contentContainerClassName="p-5 pb-12">
        <View className="flex-row items-center mb-6">
          <View className="w-14 h-14 rounded-2xl bg-emerald-600 items-center justify-center mr-4">
            <Building size={28} color="#FFFFFF" />
          </View>
          <View className="flex-1">
            <Text className="text-xl font-extrabold text-slate-900 dark:text-white">
              {owner?.full_name || "Loading..."}
            </Text>
            <Text className="text-sm text-slate-500 dark:text-slate-400">{owner?.email}</Text>
          </View>
        </View>

        <Card className="mb-4">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-base font-bold text-slate-900 dark:text-white">
              Owner Information
            </Text>
            <Text
              onPress={() => setEditing((e) => !e)}
              className="text-sm font-semibold text-emerald-600"
            >
              {editing ? "Cancel" : "Edit Profile"}
            </Text>
          </View>

          {editing ? (
            <>
              <Input label="Full Name" value={fullName} onChangeText={setFullName} />
              <Input label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={10} />
              <Button
                title="Save Changes"
                variant="secondary"
                onPress={() => updateMutation.mutate()}
                loading={updateMutation.isPending}
              />
            </>
          ) : (
            <View className="gap-2">
              <Text className="text-sm text-slate-600 dark:text-slate-300">
                <Text className="font-semibold">Name:</Text> {owner?.full_name}
              </Text>
              <Text className="text-sm text-slate-600 dark:text-slate-300">
                <Text className="font-semibold">Email:</Text> {owner?.email}
              </Text>
              <Text className="text-sm text-slate-600 dark:text-slate-300">
                <Text className="font-semibold">Phone:</Text> {owner?.phone}
              </Text>
              <Text className="text-sm text-slate-600 dark:text-slate-300">
                <Text className="font-semibold">Listed PGs:</Text> {listings.length}
              </Text>
            </View>
          )}
        </Card>

        <Card className="mb-6 flex-row items-center justify-between">
          <View className="flex-row items-center">
            <Moon size={18} color="#10B981" />
            <Text className="text-sm font-semibold text-slate-800 dark:text-slate-200 ml-2.5">
              Dark Mode
            </Text>
          </View>
          <Switch value={isDark} onValueChange={toggleTheme} />
        </Card>

        <Button title="Logout" variant="danger" onPress={handleLogout} />
      </ScrollView>
    </SafeAreaView>
  );
}
