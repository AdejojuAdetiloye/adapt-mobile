import { Stack, router } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "../../src/theme/theme";
import { useAuthStore } from "../../src/state/auth/authStore";

const ADMIN_ROLES = ["admin", "school_admin"];

export default function AdminLayout() {
  const user = useAuthStore((s) => s.user);
  const { colors } = useTheme();

  if (!user || !ADMIN_ROLES.includes(user.role ?? "")) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.bg,
          gap: 12,
        }}
      >
        <Ionicons name="lock-closed" size={44} color={colors.muted} />
        <Text style={{ color: colors.muted, fontSize: 15, fontWeight: "700" }}>
          Admin access only
        </Text>
        <Pressable
          onPress={() => router.back()}
          style={{
            paddingHorizontal: 20,
            paddingVertical: 10,
            backgroundColor: colors.primary,
            borderRadius: 14,
          }}
        >
          <Text style={{ color: "#151515", fontWeight: "900" }}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: "900", fontSize: 17 },
        headerShadowVisible: false,
        headerLeft: () => (
          <Pressable onPress={() => router.back()} hitSlop={10}>
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </Pressable>
        ),
      }}
    />
  );
}
