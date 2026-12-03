import React, { useEffect, useState } from "react";
import { Alert, ScrollView, Switch, Text, TouchableOpacity, View } from "react-native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Moon } from "lucide-react-native";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { LordiconIcon } from "@/components/ui/LordiconIcon";
import { SafeScreen, useAppTheme } from "@/components/ui/SafeScreen";
import { ErrorState } from "@/components/ui/StateViews";
import { getApiErrorMessage } from "@/services/api";
import { authService } from "@/services/auth";
import { ownerService } from "@/services/owner";
import { useAuthStore } from "@/store/authStore";
import { useThemeStore } from "@/store/themeStore";

export default function OwnerProfileScreen() {
  const router = useRouter();
  const theme = useAppTheme();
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
      setFullName(dashQuery.data.owner.full_name || "");
      setPhone(dashQuery.data.owner.phone || "");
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
      <SafeScreen style={{ justifyContent: "center" }}>
        <ErrorState
          message={getApiErrorMessage(dashQuery.error)}
          onRetry={() => dashQuery.refetch()}
        />
      </SafeScreen>
    );
  }

  const owner = dashQuery.data?.owner;
  const listings = dashQuery.data?.listings ?? [];

  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 48 }}>
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 22 }}>
          <View
            style={{
              width: 58,
              height: 58,
              borderRadius: 18,
              backgroundColor: theme.primary,
              alignItems: "center",
              justifyContent: "center",
              marginRight: 14,
            }}
          >
            <LordiconIcon name="building" size={34} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 20, fontWeight: "900", color: theme.text }}>
              {owner?.full_name || "Loading..."}
            </Text>
            <Text style={{ fontSize: 13, color: theme.textSecondary }}>{owner?.email}</Text>
          </View>
        </View>

        <Card style={{ marginBottom: 16 }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <Text style={{ fontSize: 16, fontWeight: "800", color: theme.text }}>
              Owner Information
            </Text>
            <TouchableOpacity onPress={() => setEditing((e) => !e)}>
              <Text style={{ fontSize: 13, fontWeight: "700", color: theme.primary }}>
                {editing ? "Cancel" : "Edit Profile"}
              </Text>
            </TouchableOpacity>
          </View>

          {editing ? (
            <>
              <Input label="Full Name" value={fullName} onChangeText={setFullName} />
              <Input label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={10} />
              <Button
                title="Save Changes"
                onPress={() => updateMutation.mutate()}
                loading={updateMutation.isPending}
              />
            </>
          ) : (
            <View style={{ gap: 8 }}>
              <Text style={{ fontSize: 14, color: theme.textSecondary }}>
                <Text style={{ fontWeight: "700", color: theme.text }}>Name:</Text> {owner?.full_name}
              </Text>
              <Text style={{ fontSize: 14, color: theme.textSecondary }}>
                <Text style={{ fontWeight: "700", color: theme.text }}>Email:</Text> {owner?.email}
              </Text>
              <Text style={{ fontSize: 14, color: theme.textSecondary }}>
                <Text style={{ fontWeight: "700", color: theme.text }}>Phone:</Text> {owner?.phone}
              </Text>
              <Text style={{ fontSize: 14, color: theme.textSecondary }}>
                <Text style={{ fontWeight: "700", color: theme.text }}>Listed PGs:</Text> {listings.length}
              </Text>
            </View>
          )}
        </Card>

        <Card style={{ marginBottom: 22, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Moon size={18} color={theme.primary} />
            <Text style={{ fontSize: 14, fontWeight: "700", color: theme.text, marginLeft: 10 }}>
              Dark Mode
            </Text>
          </View>
          <Switch value={isDark} onValueChange={toggleTheme} trackColor={{ true: theme.primary }} />
        </Card>

        <Button title="Logout" variant="danger" onPress={handleLogout} />
      </ScrollView>
    </SafeScreen>
  );
}
