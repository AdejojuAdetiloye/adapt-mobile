import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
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
import { forgotPassword } from "../../src/services/authService";

export default function ForgotPasswordScreen() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState("");
  const [focused, setFocused] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async () => {
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await forgotPassword(email.trim());
      setSent(true);
    } catch (e: any) {
      setError(
        e?.response?.data?.error?.message ||
          "Could not send reset email. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <LinearGradient
        colors={
          isDark
            ? ["rgba(34,197,94,0.12)", colors.bg, colors.bg]
            : ["rgba(22,163,74,0.06)", colors.bg, colors.bg]
        }
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 0.5 }}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 32 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back button */}
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.backBtn,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity: pressed ? 0.75 : 1,
              },
              cardShadow(colors.shadow, isDark),
            ]}
          >
            <Ionicons name="chevron-back" size={20} color={colors.text} />
          </Pressable>

          {/* Top icon */}
          <MotiView
            from={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 180, damping: 22 }}
            style={styles.iconWrap}
          >
            <View
              style={[
                styles.iconCircle,
                { backgroundColor: `${colors.primary}18` },
              ]}
            >
              <Ionicons name="key" size={30} color={colors.primary} />
            </View>
          </MotiView>

          {/* Card */}
          <MotiView
            from={{ opacity: 0, translateY: 20 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{
              type: "spring",
              stiffness: 160,
              damping: 22,
              delay: 80,
            }}
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
              cardShadow(colors.shadow, isDark),
            ]}
          >
            <View style={{ gap: 4 }}>
              <Text style={[styles.title, { color: colors.text }]}>
                Forgot password?
              </Text>
              <Text style={[styles.subtitle, { color: colors.muted }]}>
                Enter your email and we'll send you a reset link.
              </Text>
            </View>

            {sent ? (
              <MotiView
                from={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 220, damping: 22 }}
                style={[
                  styles.successBox,
                  {
                    backgroundColor: `${colors.success}14`,
                    borderColor: `${colors.success}44`,
                  },
                ]}
              >
                <View
                  style={[
                    styles.successIcon,
                    { backgroundColor: `${colors.success}22` },
                  ]}
                >
                  <Ionicons
                    name="checkmark-circle"
                    size={22}
                    color={colors.success}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.successTitle, { color: colors.success }]}>
                    Email sent!
                  </Text>
                  <Text style={[styles.successSub, { color: colors.muted }]}>
                    Check your inbox for the password reset link.
                  </Text>
                </View>
              </MotiView>
            ) : (
              <>
                {/* Email field */}
                <View
                  style={[
                    styles.field,
                    {
                      backgroundColor: isDark
                        ? "rgba(255,255,255,0.05)"
                        : "rgba(13,13,18,0.04)",
                      borderColor: focused
                        ? `${colors.primary}88`
                        : colors.border,
                      borderWidth: focused ? 1.5 : StyleSheet.hairlineWidth,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.fieldIcon,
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
                      name="mail-outline"
                      size={16}
                      color={focused ? colors.primary : colors.muted}
                    />
                  </View>
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    placeholder="Email address"
                    placeholderTextColor={colors.muted}
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                    style={[styles.input, { color: colors.text }]}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                  />
                </View>

                {error ? (
                  <MotiView
                    from={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    style={[
                      styles.errorBox,
                      {
                        backgroundColor: `${colors.danger}14`,
                        borderColor: `${colors.danger}44`,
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
                      <Text style={styles.submitText}>Send reset link</Text>
                    )}
                  </LinearGradient>
                </Pressable>
              </>
            )}
          </MotiView>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 22,
    gap: 24,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
  },
  iconWrap: { alignItems: "center" },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    borderRadius: 28,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 22,
    gap: 16,
  },
  title: { fontSize: 22, fontWeight: "900", letterSpacing: -0.3 },
  subtitle: { fontSize: 14, fontWeight: "500", lineHeight: 20 },
  field: {
    height: 54,
    borderRadius: 18,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  fieldIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  input: { flex: 1, fontSize: 15, fontWeight: "500" },
  errorBox: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    padding: 12,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  errorText: { flex: 1, fontSize: 13, fontWeight: "600", lineHeight: 18 },
  successBox: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    padding: 16,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
  },
  successIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  successTitle: { fontSize: 15, fontWeight: "900" },
  successSub: { fontSize: 13, fontWeight: "500", marginTop: 3 },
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
