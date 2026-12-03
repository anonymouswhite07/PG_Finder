import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { getApiErrorMessage } from "@/services/api";
import { authService } from "@/services/auth";

export default function ResetPasswordScreen() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const res = await authService.resetPassword(token.trim(), password);
      setSuccess(res.message);
      setTimeout(() => router.replace("/(auth)/login"), 1000);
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
        Reset Password
      </Text>
      <Text className="text-sm text-slate-500 dark:text-slate-400 mb-6">
        Enter the reset token and your new password.
      </Text>

      <Input label="Reset Token" placeholder="Paste token" value={token} onChangeText={setToken} />
      <Input
        label="New Password"
        placeholder="Min 8 chars, 1 letter & 1 number"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {error ? <Text className="text-rose-500 text-sm mb-3">{error}</Text> : null}
      {success ? (
        <View className="bg-emerald-50 dark:bg-emerald-950 p-3 rounded-xl mb-4">
          <Text className="text-emerald-700 dark:text-emerald-300 text-sm">{success}</Text>
        </View>
      ) : null}

      <Button title="Update Password" onPress={handleReset} loading={loading} />
    </SafeAreaView>
  );
}
