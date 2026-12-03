import React, { useEffect, useState } from "react";
import { Alert, ScrollView, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Moon, User as UserIcon } from "lucide-react-native";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { ErrorState } from "@/components/ui/StateViews";
import { getApiErrorMessage } from "@/services/api";
import { authService } from "@/services/auth";
import { useAuthStore } from "@/store/authStore";
import { useThemeStore } from "@/store/themeStore";

export default function UserProfileScreen() {
  const router = useRouter();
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
    setYearsExp(p.years_of_experience !== null && p.years_of_experience !== undefined ? String(p.years_of_experience) : "");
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
      <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950 justify-center">
        <ErrorState
          message={getApiErrorMessage(profileQuery.error)}
          onRetry={() => profileQuery.refetch()}
        />
      </SafeAreaView>
    );
  }

  const p = profileQuery.data;

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-950">
      <ScrollView contentContainerClassName="p-5 pb-12">
        <View className="flex-row items-center mb-6">
          <View className="w-14 h-14 rounded-2xl bg-indigo-600 items-center justify-center mr-4">
            <UserIcon size={28} color="#FFFFFF" />
          </View>
          <View className="flex-1">
            <Text className="text-xl font-extrabold text-slate-900 dark:text-white">
              {p?.full_name || "Loading..."}
            </Text>
            <Text className="text-sm text-slate-500 dark:text-slate-400">{p?.email}</Text>
          </View>
        </View>

        <Card className="mb-4">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-base font-bold text-slate-900 dark:text-white">
              Personal Details
            </Text>
            <Text
              onPress={() => setEditing((e) => !e)}
              className="text-sm font-semibold text-indigo-600"
            >
              {editing ? "Cancel" : "Edit Profile"}
            </Text>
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
            <View className="gap-2">
              <Text className="text-sm text-slate-600 dark:text-slate-300">
                <Text className="font-semibold">DOB:</Text> {p?.dob}
              </Text>
              <Text className="text-sm text-slate-600 dark:text-slate-300">
                <Text className="font-semibold">Phone:</Text> {p?.phone}
              </Text>
              <Text className="text-sm text-slate-600 dark:text-slate-300">
                <Text className="font-semibold">Gender:</Text> {p?.gender}
              </Text>
              <Text className="text-sm text-slate-600 dark:text-slate-300">
                <Text className="font-semibold">Address:</Text> {p?.address}
              </Text>
              <Text className="text-sm text-slate-600 dark:text-slate-300 capitalize">
                <Text className="font-semibold">Occupation:</Text> {p?.occupation}
              </Text>
              {p?.occupation === "student" ? (
                <>
                  <Text className="text-sm text-slate-600 dark:text-slate-300">
                    <Text className="font-semibold">College:</Text> {p?.college_name}
                  </Text>
                  <Text className="text-sm text-slate-600 dark:text-slate-300">
                    <Text className="font-semibold">Course:</Text> {p?.course_degree} ({p?.year_of_study})
                  </Text>
                </>
              ) : (
                <>
                  <Text className="text-sm text-slate-600 dark:text-slate-300">
                    <Text className="font-semibold">Company:</Text> {p?.company_name}
                  </Text>
                  <Text className="text-sm text-slate-600 dark:text-slate-300">
                    <Text className="font-semibold">Experience:</Text> {p?.years_of_experience} years
                  </Text>
                </>
              )}
            </View>
          )}
        </Card>

        <Card className="mb-6 flex-row items-center justify-between">
          <View className="flex-row items-center">
            <Moon size={18} color="#4F46E5" />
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
