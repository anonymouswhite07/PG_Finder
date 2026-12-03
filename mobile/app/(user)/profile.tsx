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
import { useAuthStore } from "@/store/authStore";
import { useThemeStore } from "@/store/themeStore";

export default function UserProfileScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const queryClient = useQueryClient();
  const { refreshToken, clearSession } = useAuthStore();
  const { isDark, toggleTheme } = useThemeStore();

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [collegeName, setCollegeName] = useState("");
  const [courseDegree, setCourseDegree] = useState("");
  const [yearOfStudy, setYearOfStudy] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [yearsExp, setYearsExp] = useState("");

  const profileQuery = useQuery({
    queryKey: ["user-profile"],
    queryFn: authService.getMyProfile,
  });

  useEffect(() => {
    const p = profileQuery.data;
    if (!p) return;
    setFullName(p.full_name);
    setPhone(p.phone);
    setAddress(p.address);
    setCollegeName(p.college_name || "");
    setCourseDegree(p.course_degree || "");
    setYearOfStudy(p.year_of_study || "");
    setCompanyName(p.company_name || "");
    setYearsExp(
      p.years_of_experience !== null && p.years_of_experience !== undefined
        ? String(p.years_of_experience)
        : ""
    );
  }, [profileQuery.data]);

  const updateMutation = useMutation({
    mutationFn: () =>
      authService.updateMyProfile({
        full_name: fullName,
        phone,
        address,
        college_name: profileQuery.data?.occupation === "student" ? collegeName : undefined,
        course_degree: profileQuery.data?.occupation === "student" ? courseDegree : undefined,
        year_of_study: profileQuery.data?.occupation === "student" ? yearOfStudy : undefined,
        company_name: profileQuery.data?.occupation === "employee" ? companyName : undefined,
        years_of_experience:
          profileQuery.data?.occupation === "employee" && yearsExp ? Number(yearsExp) : undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-profile"] });
      setEditing(false);
      Alert.alert("Saved", "Your profile has been updated.");
    },
    onError: (err) => {
      Alert.alert("Error", getApiErrorMessage(err));
    },
  });

  const handleLogout = async () => {
    await authService.logout(refreshToken).catch(() => {});
    await clearSession();
    router.replace("/(auth)/login");
  };

  if (profileQuery.isError) {
    return (
      <SafeScreen style={{ justifyContent: "center" }}>
        <ErrorState
          message={getApiErrorMessage(profileQuery.error)}
          onRetry={() => profileQuery.refetch()}
        />
      </SafeScreen>
    );
  }

  const p = profileQuery.data;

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
            <LordiconIcon name="user" size={34} color="#FFFFFF" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 20, fontWeight: "900", color: theme.text }}>
              {p?.full_name || "Loading..."}
            </Text>
            <Text style={{ fontSize: 13, color: theme.textSecondary }}>{p?.email}</Text>
          </View>
        </View>

        <Card style={{ marginBottom: 16 }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <Text style={{ fontSize: 16, fontWeight: "800", color: theme.text }}>
              Personal Details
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
              <Input label="Address" value={address} onChangeText={setAddress} multiline />
              {p?.occupation === "student" ? (
                <>
                  <Input label="College / School" value={collegeName} onChangeText={setCollegeName} />
                  <Input label="Course / Degree" value={courseDegree} onChangeText={setCourseDegree} />
                  <Input label="Year of Study" value={yearOfStudy} onChangeText={setYearOfStudy} />
                </>
              ) : (
                <>
                  <Input label="Company Name" value={companyName} onChangeText={setCompanyName} />
                  <Input label="Years of Experience" value={yearsExp} onChangeText={setYearsExp} keyboardType="numeric" />
                </>
              )}
              <Button
                title="Save Changes"
                onPress={() => updateMutation.mutate()}
                loading={updateMutation.isPending}
              />
            </>
          ) : (
            <View style={{ gap: 8 }}>
              <Text style={{ fontSize: 14, color: theme.textSecondary }}>
                <Text style={{ fontWeight: "700", color: theme.text }}>DOB:</Text> {p?.dob}
              </Text>
              <Text style={{ fontSize: 14, color: theme.textSecondary }}>
                <Text style={{ fontWeight: "700", color: theme.text }}>Phone:</Text> {p?.phone}
              </Text>
              <Text style={{ fontSize: 14, color: theme.textSecondary }}>
                <Text style={{ fontWeight: "700", color: theme.text }}>Gender:</Text> {p?.gender}
              </Text>
              <Text style={{ fontSize: 14, color: theme.textSecondary }}>
                <Text style={{ fontWeight: "700", color: theme.text }}>Address:</Text> {p?.address}
              </Text>
              <Text style={{ fontSize: 14, color: theme.textSecondary, textTransform: "capitalize" }}>
                <Text style={{ fontWeight: "700", color: theme.text }}>Occupation:</Text> {p?.occupation}
              </Text>
              {p?.occupation === "student" ? (
                <>
                  <Text style={{ fontSize: 14, color: theme.textSecondary }}>
                    <Text style={{ fontWeight: "700", color: theme.text }}>College:</Text> {p?.college_name}
                  </Text>
                  <Text style={{ fontSize: 14, color: theme.textSecondary }}>
                    <Text style={{ fontWeight: "700", color: theme.text }}>Course:</Text> {p?.course_degree} ({p?.year_of_study})
                  </Text>
                </>
              ) : (
                <>
                  <Text style={{ fontSize: 14, color: theme.textSecondary }}>
                    <Text style={{ fontWeight: "700", color: theme.text }}>Company:</Text> {p?.company_name}
                  </Text>
                  <Text style={{ fontSize: 14, color: theme.textSecondary }}>
                    <Text style={{ fontWeight: "700", color: theme.text }}>Experience:</Text> {p?.years_of_experience} years
                  </Text>
                </>
              )}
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
