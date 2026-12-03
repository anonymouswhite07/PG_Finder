import React, { useState } from "react";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import DateTimePicker from "@react-native-community/datetimepicker";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { ArrowLeft, Calendar } from "lucide-react-native";
import { z } from "zod";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { getApiErrorMessage } from "@/services/api";
import { authService } from "@/services/auth";
import { useAuthStore } from "@/store/authStore";
import { userRegisterSchema } from "@/utils/validation";

type UserRegisterForm = z.infer<typeof userRegisterSchema>;

export default function RegisterUserScreen() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);
  const [showDobPicker, setShowDobPicker] = useState(false);
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<UserRegisterForm>({
    resolver: zodResolver(userRegisterSchema),
    defaultValues: {
      full_name: "",
      dob: "2002-01-01",
      email: "",
      address: "",
      phone: "",
      gender: "Male",
      occupation: "student",
      college_name: "",
      course_degree: "",
      year_of_study: "",
      years_of_experience: "",
      company_name: "",
      password: "",
    },
  });

  const occupation = watch("occupation");
  const gender = watch("gender");
  const dobValue = watch("dob");

  const onSubmit = async (values: UserRegisterForm) => {
    setServerError("");
    setLoading(true);
    try {
      const payload: Record<string, unknown> = {
        ...values,
        years_of_experience:
          values.occupation === "employee" ? Number(values.years_of_experience) : undefined,
      };
      const res = await authService.registerUser(payload);
      await setSession({
        accessToken: res.access_token,
        refreshToken: res.refresh_token,
        role: res.role,
        userId: res.user_id,
        email: res.email,
      });
      router.replace("/(user)/home");
    } catch (err) {
      setServerError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
      <ScrollView contentContainerClassName="p-6">
        <Pressable
          onPress={() => router.back()}
          className="mb-5 w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-900 items-center justify-center"
        >
          <ArrowLeft size={20} color="#475569" />
        </Pressable>

        <Text className="text-2xl font-extrabold text-slate-900 dark:text-white mb-1">
          Create User Account
        </Text>
        <Text className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          Register to discover, save, and compare PG hostels.
        </Text>

        {serverError ? (
          <View className="bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-800 p-3 rounded-xl mb-4">
            <Text className="text-rose-600 dark:text-rose-300 text-sm">{serverError}</Text>
          </View>
        ) : null}

        <Controller
          control={control}
          name="full_name"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Full Name"
              placeholder="Aarav Krishnan"
              value={value}
              onChangeText={onChange}
              error={errors.full_name?.message}
            />
          )}
        />

        {/* Date of Birth */}
        <View className="mb-4">
          <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Date of Birth
          </Text>
          <Pressable
            onPress={() => setShowDobPicker(true)}
            className="h-12 px-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex-row items-center justify-between"
          >
            <Text className="text-base text-slate-900 dark:text-white">{dobValue}</Text>
            <Calendar size={18} color="#64748B" />
          </Pressable>
          {errors.dob ? (
            <Text className="text-xs text-rose-500 mt-1">{errors.dob.message}</Text>
          ) : null}
          {showDobPicker ? (
            <DateTimePicker
              value={new Date(dobValue || "2002-01-01")}
              mode="date"
              maximumDate={new Date()}
              onChange={(_, date) => {
                setShowDobPicker(Platform.OS === "ios");
                if (date) {
                  setValue("dob", date.toISOString().split("T")[0]);
                }
              }}
            />
          ) : null}
        </View>

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Email Address"
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={value}
              onChangeText={onChange}
              error={errors.email?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="phone"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Phone Number (10 digits)"
              placeholder="9876543210"
              keyboardType="phone-pad"
              maxLength={10}
              value={value}
              onChangeText={onChange}
              error={errors.phone?.message}
            />
          )}
        />

        <Controller
          control={control}
          name="address"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Current Address"
              placeholder="Street, Locality, City"
              multiline
              value={value}
              onChangeText={onChange}
              error={errors.address?.message}
            />
          )}
        />

        {/* Gender */}
        <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
          Gender
        </Text>
        <View className="flex-row gap-2 mb-4">
          {(["Male", "Female", "Other"] as const).map((g) => (
            <Pressable
              key={g}
              onPress={() => setValue("gender", g)}
              className={`flex-1 py-2.5 rounded-xl border items-center ${
                gender === g
                  ? "bg-indigo-600 border-indigo-600"
                  : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700"
              }`}
            >
              <Text
                className={`text-sm font-semibold ${
                  gender === g ? "text-white" : "text-slate-700 dark:text-slate-300"
                }`}
              >
                {g}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Occupation */}
        <Text className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
          Occupation
        </Text>
        <View className="flex-row gap-3 mb-4">
          {(
            [
              { label: "Studying", value: "student" },
              { label: "Employee", value: "employee" },
            ] as const
          ).map((o) => (
            <Pressable
              key={o.value}
              onPress={() => setValue("occupation", o.value)}
              className={`flex-1 py-2.5 rounded-xl border items-center ${
                occupation === o.value
                  ? "bg-indigo-600 border-indigo-600"
                  : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700"
              }`}
            >
              <Text
                className={`text-sm font-semibold ${
                  occupation === o.value ? "text-white" : "text-slate-700 dark:text-slate-300"
                }`}
              >
                {o.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {occupation === "student" ? (
          <>
            <Controller
              control={control}
              name="college_name"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="College / School Name"
                  placeholder="Anna University"
                  value={value}
                  onChangeText={onChange}
                  error={errors.college_name?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="course_degree"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="Course / Degree"
                  placeholder="B.E. Computer Science"
                  value={value}
                  onChangeText={onChange}
                  error={errors.course_degree?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="year_of_study"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="Year of Study"
                  placeholder="3rd Year"
                  value={value}
                  onChangeText={onChange}
                  error={errors.year_of_study?.message}
                />
              )}
            />
          </>
        ) : (
          <>
            <Controller
              control={control}
              name="company_name"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="Company Name"
                  placeholder="Infosys / TCS"
                  value={value}
                  onChangeText={onChange}
                  error={errors.company_name?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="years_of_experience"
              render={({ field: { onChange, value } }) => (
                <Input
                  label="Years of Experience"
                  placeholder="2"
                  keyboardType="numeric"
                  value={value}
                  onChangeText={onChange}
                  error={errors.years_of_experience?.message}
                />
              )}
            />
          </>
        )}

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Password"
              placeholder="Min 8 chars, 1 letter & 1 number"
              secureTextEntry
              value={value}
              onChangeText={onChange}
              error={errors.password?.message}
            />
          )}
        />

        <Button
          title="Register as User"
          onPress={handleSubmit(onSubmit)}
          loading={loading}
          className="mt-2 mb-8"
        />
      </ScrollView>
    </SafeAreaView>
  );
}
