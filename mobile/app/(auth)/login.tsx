import React, { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { ArrowLeft } from "lucide-react-native";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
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
    <SafeAreaView className="flex-1 bg-white dark:bg-slate-950">
      <ScrollView contentContainerClassName="p-6 flex-grow">
        <Pressable
          onPress={() => router.back()}
          className="mb-6 w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-900 items-center justify-center"
        >
          <ArrowLeft size={20} color="#475569" />
        </Pressable>

        <Text className="text-2xl font-extrabold text-slate-900 dark:text-white mb-1">
          Welcome Back
        </Text>
        <Text className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          Choose your role and sign in to continue.
        </Text>

        {/* Role Selector */}
        <View className="flex-row bg-slate-100 dark:bg-slate-900 p-1 rounded-xl mb-6">
          {(["user", "owner"] as UserRole[]).map((r) => (
            <Pressable
              key={r}
              onPress={() => setValue("role", r)}
              className={`flex-1 py-2.5 rounded-lg items-center ${
                selectedRole === r ? "bg-white dark:bg-slate-800 shadow-sm" : ""
              }`}
            >
              <Text
                className={`text-sm font-bold ${
                  selectedRole === r
                    ? "text-indigo-600 dark:text-indigo-400"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {r === "user" ? "User (Seeker)" : "PG Owner"}
              </Text>
            </Pressable>
          ))}
        </View>

        {serverError ? (
          <View className="bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 p-3 rounded-xl mb-4">
            <Text className="text-rose-600 dark:text-rose-300 text-sm font-medium">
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

        <Pressable
          onPress={() => router.push("/(auth)/forgot-password")}
          className="self-end mb-6"
        >
          <Text className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
            Forgot Password?
          </Text>
        </Pressable>

        <Button title="Sign In" onPress={handleSubmit(onSubmit)} loading={loading} />

        <Pressable
          onPress={() => router.push("/(auth)/role-select")}
          className="mt-6 items-center"
        >
          <Text className="text-sm text-slate-600 dark:text-slate-400">
            Don't have an account? <Text className="text-indigo-600 font-bold">Sign Up</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
