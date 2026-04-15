import { router } from "expo-router";
import React, { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { MotiView } from "moti";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

import { SignupChrome } from "../../../src/components/auth/SignupChrome";
import { AuthField } from "../../../src/ui/auth/AuthField";
import { useTheme } from "../../../src/theme/theme";
import { me, register } from "../../../src/services/authService";
import { useAuthStore } from "../../../src/state/auth/authStore";
import { parseApiError } from "../../../src/utils/apiError";

export default function SignupUserScreen() {
  const { colors, isDark } = useTheme();
  const setToken = useAuthStore((s) => s.setToken);
  const setUser = useAuthStore((s) => s.setUser);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit() {
    setError(null);
    setBusy(true);
    try {
      const res = await register(name.trim(), email.trim(), password);
      setToken(res.accessToken ?? res.token ?? null);
      const user = await me().catch(() => res.user);
      setUser({
        id: user.id ?? (user as { _id?: string })._id,
        email: user.email,
        name: user.name,
        role: user.role,
      });
      router.replace("/(tabs)/home");
    } catch (e: unknown) {
      setError(parseApiError(e, "Sign up failed. Please try again."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SignupChrome
      formTitle="Create your account"
      formSub="Free to start, no card required."
      backHref="/(auth)/signup"
      backLabel="← Back to account type"
    >
      <AuthField
        icon="person-outline"
        value={name}
        onChangeText={setName}
        placeholder="Full name"
        autoCapitalize="words"
      />
      <AuthField
        icon="mail-outline"
        value={email}
        onChangeText={setEmail}
        placeholder="Email address"
        keyboardType="email-address"
      />
      <AuthField
        icon="lock-closed-outline"
        value={password}
        onChangeText={setPassword}
        placeholder="Password"
        secure
        secureVisible={passwordVisible}
        onToggleSecureVisible={() => setPasswordVisible((v) => !v)}
      />

      {error ? (
        <MotiView
          from={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          style={[
            styles.errorBox,
            {
              backgroundColor: `${colors.danger}18`,
              borderColor: `${colors.danger}40`,
            },
          ]}
        >
          <Ionicons name="alert-circle" size={16} color={colors.danger} />
          <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
        </MotiView>
      ) : null}

      <Pressable
        disabled={busy}
        onPress={onSubmit}
        style={({ pressed }) => [styles.submitBtn, { opacity: pressed ? 0.88 : 1 }]}
      >
        <LinearGradient
          colors={isDark ? [colors.primary, "#E8B432"] : [colors.primary, "#D97706"]}
          style={styles.submitGrad}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          {busy ? (
            <ActivityIndicator color="#1a1a1a" />
          ) : (
            <Text style={styles.submitText}>Create account</Text>
          )}
        </LinearGradient>
      </Pressable>
    </SignupChrome>
  );
}

const styles = StyleSheet.create({
  errorBox: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    padding: 12,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
    lineHeight: 18,
  },
  submitBtn: { marginTop: 2 },
  submitGrad: {
    height: 54,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  submitText: {
    fontSize: 16,
    fontWeight: "900",
    letterSpacing: -0.2,
    color: "#1a1a1a",
  },
});
