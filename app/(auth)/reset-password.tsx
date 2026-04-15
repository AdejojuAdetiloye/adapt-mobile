import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { MotiView } from "moti";
import { Ionicons } from "@expo/vector-icons";

import { useTheme } from "../../src/theme/theme";
import { resetPassword } from "../../src/services/authService";

export default function ResetPasswordScreen() {
  const { colors, isDark } = useTheme();
  const { token, userId } = useLocalSearchParams<{
    token?: string;
    userId?: string;
  }>();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const bg = isDark ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.92)";

  const onSubmit = async () => {
    if (!token || !userId) {
      setError("Invalid reset link. Please request a new one.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await resetPassword(token, userId, password);
      setDone(true);
    } catch (e: any) {
      setError(
        e?.response?.data?.error?.message ||
          "Could not reset password. The link may have expired."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={[styles.wrap, { backgroundColor: colors.bg }]}>
      <MotiView
        from={{ opacity: 0, translateY: 18 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 480 }}
        style={[styles.card, { backgroundColor: bg, borderColor: colors.border }]}
      >
        <View style={{ gap: 4, marginBottom: 8 }}>
          <Text style={[styles.title, { color: colors.text }]}>
            New password
          </Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Choose a strong password for your account.
          </Text>
        </View>

        {done ? (
          <MotiView
            from={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            style={[
              styles.successBox,
              {
                backgroundColor: `${colors.success}18`,
                borderColor: `${colors.success}44`,
              },
            ]}
          >
            <Ionicons name="checkmark-circle" size={22} color={colors.success} />
            <Text style={[styles.successText, { color: colors.success }]}>
              Password reset! You can now sign in.
            </Text>
          </MotiView>
        ) : (
          <>
            <PasswordField
              value={password}
              onChangeText={setPassword}
              placeholder="New password"
              visible={visible}
              onToggle={() => setVisible((v) => !v)}
              colors={colors}
              isDark={isDark}
            />
            <PasswordField
              value={confirm}
              onChangeText={setConfirm}
              placeholder="Confirm new password"
              visible={visible}
              onToggle={() => setVisible((v) => !v)}
              colors={colors}
              isDark={isDark}
            />

            {error ? (
              <View
                style={[
                  styles.errorBox,
                  {
                    backgroundColor: `${colors.danger}18`,
                    borderColor: `${colors.danger}44`,
                  },
                ]}
              >
                <Ionicons name="alert-circle" size={16} color={colors.danger} />
                <Text style={[styles.errorText, { color: colors.text }]}>
                  {error}
                </Text>
              </View>
            ) : null}

            <Pressable
              disabled={busy}
              onPress={onSubmit}
              style={({ pressed }) => [styles.btn, pressed && { opacity: 0.9 }]}
            >
              <View
                style={[styles.btnInner, { backgroundColor: colors.primary }]}
              >
                {busy ? (
                  <ActivityIndicator color="#151515" />
                ) : (
                  <Text style={styles.btnText}>Reset password</Text>
                )}
              </View>
            </Pressable>
          </>
        )}

        {done && (
          <Pressable
            onPress={() => router.replace("/(auth)/login")}
            style={[styles.btnInner, { backgroundColor: colors.primary }]}
          >
            <Text style={styles.btnText}>Sign in</Text>
          </Pressable>
        )}
      </MotiView>
    </View>
  );
}

function PasswordField({
  value,
  onChangeText,
  placeholder,
  visible,
  onToggle,
  colors,
  isDark,
}: {
  value: string;
  onChangeText: (s: string) => void;
  placeholder: string;
  visible: boolean;
  onToggle: () => void;
  colors: any;
  isDark: boolean;
}) {
  return (
    <View
      style={[
        styles.field,
        {
          backgroundColor: isDark
            ? "rgba(14,15,20,0.65)"
            : "rgba(17,24,39,0.05)",
          borderColor: colors.border,
        },
      ]}
    >
      <Ionicons name="lock-closed" size={16} color={colors.muted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        secureTextEntry={!visible}
        autoCapitalize="none"
        autoCorrect={false}
        style={[styles.input, { color: colors.text }]}
      />
      <Pressable onPress={onToggle} hitSlop={10}>
        <Ionicons
          name={visible ? "eye-off" : "eye"}
          size={18}
          color={colors.muted}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 18,
  },
  card: {
    width: "100%",
    maxWidth: 440,
    borderRadius: 26,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
    gap: 12,
  },
  title: { fontSize: 22, fontWeight: "900", letterSpacing: -0.2 },
  subtitle: { fontSize: 13, fontWeight: "600" },
  field: {
    height: 50,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  input: { flex: 1, fontSize: 14.5, fontWeight: "700" },
  errorBox: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    padding: 10,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  errorText: { flex: 1, fontSize: 12.5, fontWeight: "700" },
  successBox: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    padding: 14,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
  },
  successText: { flex: 1, fontSize: 14, fontWeight: "700", lineHeight: 20 },
  btn: { marginTop: 2 },
  btnInner: {
    height: 50,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  btnText: {
    fontSize: 14.5,
    fontWeight: "900",
    letterSpacing: -0.1,
    color: "#151515",
  },
});
