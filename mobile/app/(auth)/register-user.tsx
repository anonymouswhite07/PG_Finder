import React, { useState } from "react";
import { Platform, ScrollView, Text, TouchableOpacity, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { ArrowLeft, Calendar } from "lucide-react-native";
import { z } from "zod";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { LordiconIcon } from "@/components/ui/LordiconIcon";
import { SafeScreen, useAppTheme } from "@/components/ui/SafeScreen";
import { getApiErrorMessage } from "@/services/api";
import { authService } from "@/services/auth";
import { useAuthStore } from "@/store/authStore";
import { userRegisterSchema } from "@/utils/validation";

type UserRegisterForm = z.infer<typeof userRegisterSchema>;

export default function RegisterUserScreen() {
  const router = useRouter();
  const theme = useAppTheme();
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
    <SafeScreen>
      <ScrollView contentContainerStyle={{ padding: 24 }}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={{
            marginBottom: 18,
            width: 42,
            height: 42,
            borderRadius: 21,
            backgroundColor: theme.surface,
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 1,
            borderColor: theme.borderSubtle,
          }}
        >
          <ArrowLeft size={20} color={theme.primary} />
        </TouchableOpacity>

        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }}>
          <LordiconIcon name="user" size={32} color={theme.primary} />
          <Text style={{ fontSize: 24, fontWeight: "900", color: theme.text, marginLeft: 8 }}>
            Create User Account
          </Text>
        </View>
        <Text style={{ fontSize: 14, color: theme.textSecondary, marginBottom: 22 }}>
          Register to discover, save, and compare PG hostels.
        </Text>

        {serverError ? (
          <View style={{ backgroundColor: theme.dangerSoft, borderWidth: 1, borderColor: theme.danger, padding: 12, borderRadius: 14, marginBottom: 16 }}>
            <Text style={{ color: theme.danger, fontSize: 13 }}>{serverError}</Text>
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
        <View style={{ marginBottom: 14 }}>
          <Text style={{ fontSize: 13, fontWeight: "600", color: theme.text, marginBottom: 6 }}>
            Date of Birth
          </Text>
          <TouchableOpacity
            onPress={() => setShowDobPicker(true)}
            style={{
              height: 48,
              paddingHorizontal: 14,
              borderRadius: 14,
              backgroundColor: theme.surface,
              borderWidth: 1.5,
              borderColor: theme.borderSubtle,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text style={{ fontSize: 15, color: theme.text }}>{dobValue}</Text>
            <Calendar size={18} color={theme.primary} />
          </TouchableOpacity>
          {errors.dob ? (
            <Text style={{ fontSize: 12, color: theme.danger, marginTop: 4 }}>{errors.dob.message}</Text>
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

        <Text style={{ fontSize: 13, fontWeight: "600", color: theme.text, marginBottom: 6 }}>
          Gender
        </Text>
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
          {(["Male", "Female", "Other"] as const).map((g) => {
            const active = gender === g;
            return (
              <TouchableOpacity
                key={g}
                onPress={() => setValue("gender", g)}
                style={{
                  flex: 1,
                  paddingVertical: 11,
                  borderRadius: 12,
                  borderWidth: 1.5,
                  alignItems: "center",
                  backgroundColor: active ? theme.primary : theme.surface,
                  borderColor: active ? theme.primary : theme.borderSubtle,
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: "700", color: active ? "#FFFFFF" : theme.text }}>
                  {g}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={{ fontSize: 13, fontWeight: "600", color: theme.text, marginBottom: 6 }}>
          Occupation
        </Text>
        <View style={{ flexDirection: "row", gap: 10, marginBottom: 14 }}>
          {(
            [
              { label: "Studying", value: "student" },
              { label: "Employee", value: "employee" },
            ] as const
          ).map((o) => {
            const active = occupation === o.value;
            return (
              <TouchableOpacity
                key={o.value}
                onPress={() => setValue("occupation", o.value)}
                style={{
                  flex: 1,
                  paddingVertical: 11,
                  borderRadius: 12,
                  borderWidth: 1.5,
                  alignItems: "center",
                  backgroundColor: active ? theme.primary : theme.surface,
                  borderColor: active ? theme.primary : theme.borderSubtle,
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: "700", color: active ? "#FFFFFF" : theme.text }}>
                  {o.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {occupation === "student" ? (
          <>
            <Controller
              control={control}
              name="college_name"
              render={({ field: { onChange, value } }) => (
                <Input label="College / School Name" placeholder="Anna University" value={value} onChangeText={onChange} error={errors.college_name?.message} />
              )}
            />
            <Controller
              control={control}
              name="course_degree"
              render={({ field: { onChange, value } }) => (
                <Input label="Course / Degree" placeholder="B.E. Computer Science" value={value} onChangeText={onChange} error={errors.course_degree?.message} />
              )}
            />
            <Controller
              control={control}
              name="year_of_study"
              render={({ field: { onChange, value } }) => (
                <Input label="Year of Study" placeholder="3rd Year" value={value} onChangeText={onChange} error={errors.year_of_study?.message} />
              )}
            />
          </>
        ) : (
          <>
            <Controller
              control={control}
              name="company_name"
              render={({ field: { onChange, value } }) => (
                <Input label="Company Name" placeholder="Infosys / TCS" value={value} onChangeText={onChange} error={errors.company_name?.message} />
              )}
            />
            <Controller
              control={control}
              name="years_of_experience"
              render={({ field: { onChange, value } }) => (
                <Input label="Years of Experience" placeholder="2" keyboardType="numeric" value={value} onChangeText={onChange} error={errors.years_of_experience?.message} />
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
          style={{ marginTop: 8, marginBottom: 32 }}
        />
      </ScrollView>
    </SafeScreen>
  );
}
