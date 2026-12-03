import React, { useState } from "react";
import { ScrollView, Text, TouchableOpacity, View } from "react-native";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { ArrowLeft } from "lucide-react-native";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { LordiconIcon } from "@/components/ui/LordiconIcon";
import { SafeScreen, useAppTheme } from "@/components/ui/SafeScreen";
import { getApiErrorMessage } from "@/services/api";
import { authService } from "@/services/auth";
import { useAuthStore } from "@/store/authStore";
import { UserRole } from "@/types";
import { loginSchema } from "@/utils/validation";

type LoginForm = {
  email: string;
  password: string;
  role: UserRole;
};

export default function LoginScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const setSession = useAuthStore((s) => s.setSession);
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", role: "user" },
  });

  const selectedRole = watch("role");

  const onSubmit = async (values: LoginForm) => {
    setServerError("");
    setLoading(true);
    try {
      const res = await authService.login(values);
      await setSession({
        accessToken: res.access_token,
        refreshToken: res.refresh_token,
        role: res.role,
        userId: res.user_id,
        email: res.email,
      });
      if (res.role === "owner") {
        router.replace("/(owner)/dashboard");
      } else {
        router.replace("/(user)/home");
      }
    } catch (err) {
      setServerError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeScreen>
      <ScrollView contentContainerStyle={{ padding: 24, flexGrow: 1 }}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={{
            marginBottom: 20,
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

        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 6 }}>
          <LordiconIcon name="user" size={34} color={theme.primary} />
          <Text style={{ fontSize: 26, fontWeight: "900", color: theme.text, marginLeft: 8 }}>
            Welcome Back
          </Text>
        </View>
        <Text style={{ fontSize: 14, color: theme.textSecondary, marginBottom: 22 }}>
          Choose your role and sign in to continue.
        </Text>

        {/* Role Selector (TouchableOpacity + explicit style prevents CssInterop.Pressable navigation context crash) */}
        <View
          style={{
            flexDirection: "row",
            backgroundColor: theme.primarySoft,
            padding: 5,
            borderRadius: 16,
            marginBottom: 22,
          }}
        >
          {(["user", "owner"] as UserRole[]).map((r) => {
            const active = selectedRole === r;
            return (
              <TouchableOpacity
                key={r}
                activeOpacity={0.85}
                onPress={() => setValue("role", r)}
                style={{
                  flex: 1,
                  paddingVertical: 11,
                  borderRadius: 12,
                  alignItems: "center",
                  backgroundColor: active ? theme.primary : "transparent",
                }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "700",
                    color: active ? "#FFFFFF" : theme.primary,
                  }}
                >
                  {r === "user" ? "User (Seeker)" : "PG Owner"}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {serverError ? (
          <View
            style={{
              backgroundColor: theme.dangerSoft,
              borderWidth: 1,
              borderColor: theme.danger,
              padding: 12,
              borderRadius: 14,
              marginBottom: 16,
            }}
          >
            <Text style={{ color: theme.danger, fontSize: 13, fontWeight: "600" }}>
              {serverError}
            </Text>
          </View>
        ) : null}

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
          name="password"
          render={({ field: { onChange, value } }) => (
            <Input
              label="Password"
              placeholder="Enter your password"
              secureTextEntry
              value={value}
              onChangeText={onChange}
              error={errors.password?.message}
            />
          )}
        />

        <TouchableOpacity
          onPress={() => router.push("/(auth)/forgot-password")}
          style={{ alignSelf: "flex-end", marginBottom: 22 }}
        >
          <Text style={{ fontSize: 14, fontWeight: "700", color: theme.primary }}>
            Forgot Password?
          </Text>
        </TouchableOpacity>

        <Button title="Sign In" onPress={handleSubmit(onSubmit)} loading={loading} />

        <TouchableOpacity
          onPress={() => router.push("/(auth)/role-select")}
          style={{ marginTop: 24, alignItems: "center" }}
        >
          <Text style={{ fontSize: 14, color: theme.textSecondary }}>
            Don't have an account?{" "}
            <Text style={{ color: theme.primary, fontWeight: "700" }}>Sign Up</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeScreen>
  );
}
