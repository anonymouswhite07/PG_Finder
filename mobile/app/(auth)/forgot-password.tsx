import React, { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { SafeScreen, useAppTheme } from "@/components/ui/SafeScreen";
import { getApiErrorMessage } from "@/services/api";
import { authService } from "@/services/auth";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const theme = useAppTheme();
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
        Forgot Password
      </Text>
      <Text style={{ fontSize: 14, color: theme.textSecondary, marginBottom: 24 }}>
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

      {error ? <Text style={{ color: theme.danger, fontSize: 13, marginBottom: 12 }}>{error}</Text> : null}
      {message ? (
        <View style={{ backgroundColor: theme.successSoft, padding: 12, borderRadius: 12, marginBottom: 16 }}>
          <Text style={{ color: theme.success, fontSize: 13, fontWeight: "600" }}>{message}</Text>
        </View>
      ) : null}

      <Button title="Send Reset Instructions" onPress={handleRequest} loading={loading} />

      <TouchableOpacity
        onPress={() => router.push("/(auth)/reset-password")}
        style={{ marginTop: 20, alignItems: "center" }}
      >
        <Text style={{ fontSize: 14, fontWeight: "700", color: theme.primary }}>
          Already have a reset token? Reset Password
        </Text>
      </TouchableOpacity>
    </SafeScreen>
  );
}
