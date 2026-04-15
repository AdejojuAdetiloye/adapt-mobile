import { router } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { MotiView } from "moti";

import { useTheme } from "../../src/theme/theme";
import { getAdminOverview } from "../../src/services/adminService";

const MENU_ITEMS = [
  { label: "Users", icon: "people", route: "/(admin)/users" },
  { label: "Subjects", icon: "library", route: "/(admin)/subjects" },
  { label: "Subscriptions", icon: "card", route: "/(admin)/subscriptions" },
  { label: "Transactions", icon: "swap-horizontal", route: "/(admin)/transactions" },
  { label: "Courses", icon: "albums", route: "/(admin)/courses" },
  { label: "Uploads", icon: "cloud-upload", route: "/(admin)/uploads" },
] as const;

export default function AdminOverviewScreen() {
  const { colors, isDark } = useTheme();
  const { data, isLoading } = useQuery({
    queryKey: ["admin-overview"],
    queryFn: getAdminOverview,
  });

  const cardBg = isDark ? "rgba(255,255,255,0.06)" : "#fff";

  const stats = [
    { label: "Total Users", value: data?.totalUsers, icon: "people", color: "#6366f1" },
    { label: "Active Subs", value: data?.activeSubscriptions, icon: "card", color: "#10b981" },
    { label: "Questions", value: data?.totalQuestions, icon: "help-circle", color: "#f59e0b" },
    { label: "AI Chats", value: data?.aiChats, icon: "chatbubbles", color: "#8b5cf6" },
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 16, gap: 20, paddingBottom: 60 }}
    >
      <Stack.Screen options={{ title: "Admin Dashboard" }} />

      {/* Stats cards */}
      <View style={styles.statsGrid}>
        {stats.map((s, i) => (
          <MotiView
            key={s.label}
            from={{ opacity: 0, translateY: 10 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 380, delay: i * 60 }}
            style={[styles.statCard, { backgroundColor: cardBg, borderColor: colors.border }]}
          >
            <View style={[styles.statIcon, { backgroundColor: `${s.color}18` }]}>
              <Ionicons name={s.icon as any} size={20} color={s.color} />
            </View>
            {isLoading ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Text style={[styles.statValue, { color: colors.text }]}>
                {(s.value ?? 0).toLocaleString()}
              </Text>
            )}
            <Text style={[styles.statLabel, { color: colors.muted }]}>{s.label}</Text>
          </MotiView>
        ))}
      </View>

      {/* Quick nav */}
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Manage</Text>
      <View style={styles.menuGrid}>
        {MENU_ITEMS.map((item, i) => (
          <MotiView
            key={item.label}
            from={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "timing", duration: 340, delay: i * 50 + 200 }}
          >
            <Pressable
              onPress={() => router.push(item.route as any)}
              style={({ pressed }) => [
                styles.menuCard,
                {
                  backgroundColor: cardBg,
                  borderColor: colors.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <View
                style={[
                  styles.menuIcon,
                  { backgroundColor: `${colors.primary}18` },
                ]}
              >
                <Ionicons name={item.icon as any} size={22} color={colors.primary} />
              </View>
              <Text style={[styles.menuLabel, { color: colors.text }]}>
                {item.label}
              </Text>
              <Ionicons name="chevron-forward" size={14} color={colors.muted} />
            </Pressable>
          </MotiView>
        ))}
      </View>

      {/* Top subjects */}
      {data?.subjectsStats?.length ? (
        <>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Top subjects by questions
          </Text>
          <View style={{ gap: 8 }}>
            {data.subjectsStats.slice(0, 8).map((s, i) => (
              <View
                key={i}
                style={[
                  styles.subjectRow,
                  { backgroundColor: cardBg, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.subjectName, { color: colors.text }]} numberOfLines={1}>
                  {s.name}
                </Text>
                <View
                  style={[
                    styles.badge,
                    { backgroundColor: `${colors.primary}18` },
                  ]}
                >
                  <Text style={[styles.badgeText, { color: colors.primary }]}>
                    {s.questions.toLocaleString()} Qs
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  statCard: {
    width: "47%",
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
    gap: 6,
    alignItems: "flex-start",
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  statValue: { fontSize: 22, fontWeight: "900" },
  statLabel: { fontSize: 12, fontWeight: "700" },
  sectionTitle: { fontSize: 16, fontWeight: "900", marginTop: 4 },
  menuGrid: { gap: 8 },
  menuCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: { flex: 1, fontSize: 14.5, fontWeight: "800" },
  subjectRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  subjectName: { flex: 1, fontSize: 13.5, fontWeight: "700" },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeText: { fontSize: 12, fontWeight: "800" },
});
