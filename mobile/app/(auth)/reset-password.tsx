import React, { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { SafeScreen, useAppTheme } from "@/components/ui/SafeScreen";
import { getApiErrorMessage } from "@/services/api";
import { authService } from "@/services/auth";

export default function ResetPasswordScreen() {
  const router = useRouter();
  const theme = useAppTheme();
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
    <SafeScreen style={{ padding: 24 }}>
      <TouchableOpacity
        onPress={() => router.back()}
        style={{
          marginBottom: 24,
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

      <Text style={{ fontSize: 26, fontWeight: "900", color: theme.text, marginBottom: 6 }}>
        Reset Password
      </Text>
      <Text style={{ fontSize: 14, color: theme.textSecondary, marginBottom: 24 }}>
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

      {error ? <Text style={{ color: theme.danger, fontSize: 13, marginBottom: 12 }}>{error}</Text> : null}
      {success ? (
        <View style={{ backgroundColor: theme.successSoft, padding: 12, borderRadius: 12, marginBottom: 16 }}>
          <Text style={{ color: theme.success, fontSize: 13, fontWeight: "600" }}>{success}</Text>
        </View>
      ) : null}

      <Button title="Update Password" onPress={handleReset} loading={loading} />
    </SafeScreen>
  );
}
