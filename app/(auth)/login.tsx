import { Link, router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { MotiView } from "moti";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme, cardShadow } from "../../src/theme/theme";
import { login, me } from "../../src/services/authService";
import { useAuthStore } from "../../src/state/auth/authStore";

export default function LoginScreen() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const setToken = useAuthStore((s) => s.setToken);
  const setUser = useAuthStore((s) => s.setUser);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit() {
    setError(null);
    setBusy(true);
    try {
      const res = await login(email.trim(), password);
      setToken(res.accessToken ?? res.token ?? null);
      const user = await me().catch(() => res.user);
      setUser({
        id: user.id ?? (user as any)._id,
        email: user.email,
        name: user.name,
        role: user.role,
      });
      router.replace("/(tabs)/home");
    } catch (e: any) {
      setError(
        e?.response?.data?.message ||
          "Login failed. Check your details and try again."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      {/* Ambient gradient background */}
      <LinearGradient
        colors={
          isDark
            ? ["rgba(139,92,246,0.20)", colors.bg, colors.bg]
            : ["rgba(124,58,237,0.08)", colors.bg, colors.bg]
        }
        style={StyleSheet.absoluteFill}
        start={{ x: 0.3, y: 0 }}
        end={{ x: 0.7, y: 0.5 }}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Brand */}
          <MotiView
            from={{ opacity: 0, translateY: -12 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "spring", stiffness: 180, damping: 22 }}
            style={styles.brand}
          >
            <View
              style={[
                styles.logoShell,
                cardShadow(colors.shadow, isDark),
              ]}
            >
              <Image
                source={require("../../assets/logo.png")}
                style={styles.logo}
              />
            </View>
            <Text style={[styles.appName, { color: colors.text }]}>Adapt</Text>
            <Text style={[styles.tagline, { color: colors.muted }]}>
              Your AI-powered exam prep
            </Text>
          </MotiView>

          {/* Form card */}
          <MotiView
            from={{ opacity: 0, translateY: 24 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "spring", stiffness: 160, damping: 22, delay: 80 }}
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
              cardShadow(colors.shadow, isDark),
            ]}
          >
            <View style={{ gap: 4, marginBottom: 4 }}>
              <Text style={[styles.formTitle, { color: colors.text }]}>
                Welcome back
              </Text>
              <Text style={[styles.formSub, { color: colors.muted }]}>
                Sign in to continue your streak.
              </Text>
            </View>

            <Field
              icon="mail-outline"
              value={email}
              onChangeText={setEmail}
              placeholder="Email address"
              keyboardType="email-address"
            />
            <Field
              icon="lock-closed-outline"
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              secure
              secureVisible={passwordVisible}
              onToggleSecureVisible={() =>
                setPasswordVisible((v) => !v)
              }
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
                <Ionicons
                  name="alert-circle"
                  size={16}
                  color={colors.danger}
                />
                <Text style={[styles.errorText, { color: colors.danger }]}>
                  {error}
                </Text>
              </MotiView>
            ) : null}

            <Pressable
              disabled={busy}
              onPress={onSubmit}
              style={({ pressed }) => [
                styles.submitBtn,
                { opacity: pressed ? 0.88 : 1 },
              ]}
            >
              <LinearGradient
                colors={
                  isDark
                    ? [colors.primary, "#E8B432"]
                    : [colors.primary, "#D97706"]
                }
                style={styles.submitGrad}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                {busy ? (
                  <ActivityIndicator color="#1a1a1a" />
                ) : (
                  <Text style={styles.submitText}>Sign in</Text>
                )}
              </LinearGradient>
            </Pressable>

            <Link href="/(auth)/forgot-password" asChild>
              <Pressable style={styles.forgotWrap}>
                <Text style={[styles.forgotText, { color: colors.primary }]}>
                  Forgot password?
                </Text>
              </Pressable>
            </Link>
          </MotiView>

          {/* Sign up link */}
          <MotiView
            from={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ type: "timing", duration: 500, delay: 300 }}
            style={styles.footer}
          >
            <Text style={[styles.footerText, { color: colors.muted }]}>
              Don't have an account?
            </Text>
            <Link href="/(auth)/signup" asChild>
              <Pressable>
                <Text style={[styles.footerLink, { color: colors.primary }]}>
                  Sign up free
                </Text>
              </Pressable>
            </Link>
          </MotiView>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

// ── Field component ─────────────────────────────────────────────────────────

function Field({
  icon,
  value,
  onChangeText,
  placeholder,
  secure,
  secureVisible,
  onToggleSecureVisible,
  keyboardType,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  value: string;
  onChangeText: (s: string) => void;
  placeholder: string;
  secure?: boolean;
  secureVisible?: boolean;
  onToggleSecureVisible?: () => void;
  keyboardType?: "email-address" | "default";
}) {
  const { colors, isDark } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View
      style={[
        styles.field,
        {
          backgroundColor: isDark
            ? "rgba(255,255,255,0.05)"
            : "rgba(13,13,18,0.04)",
          borderColor: focused ? `${colors.primary}88` : colors.border,
          borderWidth: focused ? 1.5 : StyleSheet.hairlineWidth,
        },
      ]}
    >
      <View
        style={[
          styles.fieldIconBox,
          {
            backgroundColor: focused
              ? `${colors.primary}18`
              : isDark
              ? "rgba(255,255,255,0.07)"
              : "rgba(13,13,18,0.06)",
          },
        ]}
      >
        <Ionicons
          name={icon}
          size={16}
          color={focused ? colors.primary : colors.muted}
        />
      </View>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        secureTextEntry={secure ? !secureVisible : false}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType={keyboardType ?? "default"}
        style={[styles.fieldInput, { color: colors.text }]}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      {secure ? (
        <Pressable onPress={onToggleSecureVisible} hitSlop={12}>
          <Ionicons
            name={secureVisible ? "eye-off-outline" : "eye-outline"}
            size={19}
            color={colors.muted}
          />
        </Pressable>
      ) : null}
    </View>
  );
}

// ── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 22,
    gap: 24,
  },
  brand: {
    alignItems: "center",
    gap: 8,
  },
  logoShell: {
    width: 80,
    height: 80,
    borderRadius: 24,
    overflow: "hidden",
  },
  logo: { width: 80, height: 80, resizeMode: "contain" },
  appName: {
    fontSize: 32,
    fontWeight: "900",
    letterSpacing: -0.8,
  },
  tagline: { fontSize: 14, fontWeight: "500" },
  card: {
    borderRadius: 28,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 22,
    gap: 14,
  },
  formTitle: { fontSize: 22, fontWeight: "900", letterSpacing: -0.3 },
  formSub: { fontSize: 13.5, fontWeight: "500" },
  field: {
    height: 54,
    borderRadius: 18,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  fieldIconBox: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  fieldInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
  },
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
  forgotWrap: { alignItems: "center", paddingVertical: 2 },
  forgotText: { fontSize: 13.5, fontWeight: "700" },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  footerText: { fontSize: 14, fontWeight: "500" },
  footerLink: { fontSize: 14, fontWeight: "800" },
});
