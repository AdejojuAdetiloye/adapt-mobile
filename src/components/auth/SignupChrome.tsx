import { Link, type Href } from "expo-router";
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
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme, cardShadow } from "../../theme/theme";

type Props = {
  children: React.ReactNode;
  /** Main heading inside the card */
  formTitle: string;
  formSub: string;
  /** Optional link above the title (e.g. back to account type) */
  backHref?: Href;
  backLabel?: string;
};

export function SignupChrome({ children, formTitle, formSub, backHref, backLabel }: Props) {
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
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
              cardShadow(colors.shadow, isDark),
            ]}
          >
            {backHref && backLabel ? (
              <Link href={backHref} asChild>
                <Pressable style={styles.backRow}>
                  <Text style={[styles.backText, { color: colors.primary }]}>{backLabel}</Text>
                </Pressable>
              </Link>
            ) : null}
            <View style={{ gap: 4, marginBottom: 4 }}>
              <Text style={[styles.formTitle, { color: colors.text }]}>{formTitle}</Text>
              <Text style={[styles.formSub, { color: colors.muted }]}>{formSub}</Text>
            </View>
            {children}
          </MotiView>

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
  appName: { fontSize: 32, fontWeight: "900", letterSpacing: -0.8 },
  tagline: { fontSize: 14, fontWeight: "500" },
  card: {
    borderRadius: 28,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 24,
    paddingVertical: 24,
    gap: 14,
  },
  backRow: { marginBottom: -4 },
  backText: { fontSize: 13, fontWeight: "700" },
  formTitle: { fontSize: 22, fontWeight: "900", letterSpacing: -0.3 },
  formSub: { fontSize: 13.5, fontWeight: "500" },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  footerText: { fontSize: 14, fontWeight: "500" },
  footerLink: { fontSize: 14, fontWeight: "800" },
});
