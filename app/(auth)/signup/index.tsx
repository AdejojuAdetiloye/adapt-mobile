import { Link } from "expo-router";
import React from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MotiView } from "moti";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme, cardShadow } from "../../../src/theme/theme";

export default function SignupChoiceScreen() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <LinearGradient
        colors={
          isDark
            ? ["rgba(247,201,72,0.12)", colors.bg, colors.bg]
            : ["rgba(245,158,11,0.07)", colors.bg, colors.bg]
        }
        style={StyleSheet.absoluteFill}
        start={{ x: 0.8, y: 0 }}
        end={{ x: 0.2, y: 0.5 }}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: insets.top + 28, paddingBottom: insets.bottom + 24 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <MotiView
            from={{ opacity: 0, translateY: -10 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "spring", stiffness: 180, damping: 22 }}
            style={styles.brand}
          >
            <View style={[styles.logoShell, cardShadow(colors.shadow, isDark)]}>
              <Image source={require("../../../assets/logo.png")} style={styles.logo} />
            </View>
            <Text style={[styles.appName, { color: colors.text }]}>Join Adapt</Text>
            <Text style={[styles.tagline, { color: colors.muted }]}>
              Personalised practice + AI tutoring
            </Text>
          </MotiView>

          <MotiView
            from={{ opacity: 0, translateY: 24 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "spring", stiffness: 160, damping: 22, delay: 80 }}
            style={[
              styles.introCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
              cardShadow(colors.shadow, isDark),
            ]}
          >
            <Text style={[styles.formTitle, { color: colors.text }]}>Create your account</Text>
            <Text style={[styles.formSub, { color: colors.muted }]}>
              Choose how you want to use Adapt. You can practice past questions, use the AI tutor, or
              upload materials as an educator.
            </Text>
          </MotiView>

          <Text style={[styles.choiceHeading, { color: colors.muted }]}>I want to register as…</Text>

          <View style={styles.optionsStack}>
            <MotiView
              from={{ opacity: 0, translateY: 16 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: "spring", stiffness: 170, damping: 20, delay: 120 }}
            >
              <View
                style={[
                  styles.optionShell,
                  {
                    backgroundColor: colors.surface,
                    borderColor: isDark ? "rgba(96,165,250,0.35)" : "rgba(59,130,246,0.22)",
                  },
                  cardShadow(colors.shadow, isDark),
                ]}
              >
                <View style={[styles.accentBar, { backgroundColor: "rgba(96,165,250,0.95)" }]} />
                <View style={styles.optionLinkWrap}>
                  <Link href="/(auth)/signup/user" asChild>
                    <Pressable
                      style={({ pressed }) => [
                        styles.optionPressable,
                        { opacity: pressed ? 0.92 : 1 },
                      ]}
                    >
                    <LinearGradient
                      colors={
                        isDark
                          ? ["rgba(96,165,250,0.22)", "rgba(96,165,250,0.06)"]
                          : ["rgba(59,130,246,0.14)", "rgba(59,130,246,0.04)"]
                      }
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.optionIconWrap}
                    >
                      <Ionicons name="person" size={26} color="rgba(147,197,253,0.98)" />
                    </LinearGradient>
                    <View style={styles.optionTextCol}>
                      <View style={styles.optionTitleRow}>
                        <Text style={[styles.choiceTitle, { color: colors.text }]}>User</Text>
                        <View
                          style={[
                            styles.pill,
                            {
                              backgroundColor: isDark ? "rgba(96,165,250,0.2)" : "rgba(59,130,246,0.12)",
                            },
                          ]}
                        >
                          <Text style={[styles.pillText, { color: "rgba(147,197,253,0.98)" }]}>
                            Simplest
                          </Text>
                        </View>
                      </View>
                      <Text style={[styles.choiceBody, { color: colors.muted }]}>
                        Full name, email, and password only — no school or department.
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.chevronCircle,
                        {
                          backgroundColor: isDark ? "rgba(255,255,255,0.06)" : "rgba(13,13,18,0.05)",
                        },
                      ]}
                    >
                      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
                    </View>
                  </Pressable>
                  </Link>
                </View>
              </View>
            </MotiView>

            <MotiView
              from={{ opacity: 0, translateY: 16 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: "spring", stiffness: 170, damping: 20, delay: 180 }}
            >
              <View
                style={[
                  styles.optionShell,
                  {
                    backgroundColor: colors.surface,
                    borderColor: isDark ? "rgba(247,201,72,0.38)" : "rgba(245,158,11,0.28)",
                  },
                  cardShadow(colors.shadow, isDark),
                ]}
              >
                <View style={[styles.accentBar, { backgroundColor: colors.primary }]} />
                <View style={styles.optionLinkWrap}>
                  <Link href="/(auth)/signup/student" asChild>
                    <Pressable
                      style={({ pressed }) => [
                        styles.optionPressable,
                        { opacity: pressed ? 0.92 : 1 },
                      ]}
                    >
                    <LinearGradient
                      colors={
                        isDark
                          ? ["rgba(247,201,72,0.28)", "rgba(247,201,72,0.08)"]
                          : ["rgba(245,158,11,0.2)", "rgba(245,158,11,0.06)"]
                      }
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.optionIconWrap}
                    >
                      <Ionicons name="school" size={26} color={colors.primary} />
                    </LinearGradient>
                    <View style={styles.optionTextCol}>
                      <Text style={[styles.choiceTitle, { color: colors.text }]}>Student</Text>
                      <Text style={[styles.choiceBody, { color: colors.muted }]}>
                        Type your school and department — tailored practice for your programme.
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.chevronCircle,
                        {
                          backgroundColor: isDark ? "rgba(255,255,255,0.06)" : "rgba(13,13,18,0.05)",
                        },
                      ]}
                    >
                      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
                    </View>
                  </Pressable>
                  </Link>
                </View>
              </View>
            </MotiView>

            <MotiView
              from={{ opacity: 0, translateY: 16 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: "spring", stiffness: 170, damping: 20, delay: 240 }}
            >
              <View
                style={[
                  styles.optionShell,
                  {
                    backgroundColor: colors.surface,
                    borderColor: isDark ? "rgba(74,222,128,0.35)" : "rgba(34,197,94,0.28)",
                  },
                  cardShadow(colors.shadow, isDark),
                ]}
              >
                <View style={[styles.accentBar, { backgroundColor: "rgba(74,222,128,0.95)" }]} />
                <View style={styles.optionLinkWrap}>
                  <Link href="/(auth)/signup/lecturer" asChild>
                    <Pressable
                      style={({ pressed }) => [
                        styles.optionPressable,
                        { opacity: pressed ? 0.92 : 1 },
                      ]}
                    >
                    <LinearGradient
                      colors={
                        isDark
                          ? ["rgba(74,222,128,0.22)", "rgba(74,222,128,0.06)"]
                          : ["rgba(34,197,94,0.16)", "rgba(34,197,94,0.05)"]
                      }
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.optionIconWrap}
                    >
                      <Ionicons name="book" size={26} color="rgba(134,239,172,0.98)" />
                    </LinearGradient>
                    <View style={styles.optionTextCol}>
                      <Text style={[styles.choiceTitle, { color: colors.text }]}>Lecturer</Text>
                      <Text style={[styles.choiceBody, { color: colors.muted }]}>
                        For educators — add your institution so you can share materials with students.
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.chevronCircle,
                        {
                          backgroundColor: isDark ? "rgba(255,255,255,0.06)" : "rgba(13,13,18,0.05)",
                        },
                      ]}
                    >
                      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
                    </View>
                  </Pressable>
                  </Link>
                </View>
              </View>
            </MotiView>
          </View>

          <MotiView
            from={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ type: "timing", duration: 500, delay: 300 }}
            style={styles.footer}
          >
            <Text style={[styles.footerText, { color: colors.muted }]}>Already have an account?</Text>
            <Link href="/(auth)/login" asChild>
              <Pressable>
                <Text style={[styles.footerLink, { color: colors.primary }]}>Sign in</Text>
              </Pressable>
            </Link>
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
    gap: 18,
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
  appName: { fontSize: 32, fontWeight: "900", letterSpacing: -0.8 },
  tagline: { fontSize: 14, fontWeight: "500" },
  introCard: {
    borderRadius: 24,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 22,
    paddingVertical: 22,
    gap: 10,
  },
  formTitle: { fontSize: 22, fontWeight: "900", letterSpacing: -0.3 },
  formSub: { fontSize: 13.5, fontWeight: "500", lineHeight: 20 },
  choiceHeading: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    marginTop: 2,
    paddingHorizontal: 2,
  },
  optionsStack: {
    gap: 16,
  },
  optionShell: {
    flexDirection: "row",
    alignItems: "stretch",
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth * 2,
    overflow: "hidden",
  },
  /** Left stripe — in layout flow (not absolute) so text never sits under the accent. */
  accentBar: {
    width: 4,
    flexShrink: 0,
  },
  optionLinkWrap: {
    flex: 1,
    minWidth: 0,
    /** Insets all card content away from the outer border and past the accent stripe. */
    paddingVertical: 18,
    paddingHorizontal: 18,
    justifyContent: "center",
  },
  optionPressable: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    width: "100%",
    minHeight: 96,
    paddingVertical: 2,
  },
  optionIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  optionTextCol: {
    flex: 1,
    gap: 8,
    paddingRight: 10,
    justifyContent: "center",
    minWidth: 0,
  },
  optionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  pillText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  chevronCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    flexShrink: 0,
  },
  choiceTitle: { fontSize: 17, fontWeight: "900", letterSpacing: -0.2 },
  choiceBody: { fontSize: 13, fontWeight: "500", lineHeight: 19 },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  footerText: { fontSize: 14, fontWeight: "500" },
  footerLink: { fontSize: 14, fontWeight: "800" },
});
