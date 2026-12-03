import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { getApiErrorMessage } from "@/services/api";
import { authService } from "@/services/auth";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRequest = async () => {
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await authService.forgotPassword(email.trim());
      setMessage(res.message);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-slate-950 p-6">
      <Pressable
        onPress={() => router.back()}
        className="mb-6 w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-900 items-center justify-center"
      >
        <ArrowLeft size={20} color="#475569" />
      </Pressable>

      <Text className="text-2xl font-extrabold text-slate-900 dark:text-white mb-2">
        Forgot Password
      </Text>
      <Text className="text-sm text-slate-500 dark:text-slate-400 mb-6">
        Enter your registered email to receive a password reset token.
      </Text>

      <Input
        label="Email Address"
        placeholder="you@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      {error ? <Text className="text-rose-500 text-sm mb-3">{error}</Text> : null}
      {message ? (
        <View className="bg-emerald-50 dark:bg-emerald-950 p-3 rounded-xl mb-4">
          <Text className="text-emerald-700 dark:text-emerald-300 text-sm">{message}</Text>
        </View>
      ) : null}

      <Button title="Send Reset Instructions" onPress={handleRequest} loading={loading} />

      <Pressable
        onPress={() => router.push("/(auth)/reset-password")}
        className="mt-5 items-center"
      >
        <Text className="text-sm font-semibold text-indigo-600">
          Already have a reset token? Reset Password
        </Text>
      </Pressable>
    </SafeAreaView>
  );
}
