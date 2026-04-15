import { router } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { MotiView } from "moti";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Screen } from "../../src/ui/Screen";
import { useTheme, cardShadow, shallowShadow } from "../../src/theme/theme";
import { useAuthStore } from "../../src/state/auth/authStore";
import { getUserStats } from "../../src/services/statsService";
import {
  getMySubscriptions,
  calcDaysLeft,
} from "../../src/services/subscriptionService";
import { getMyPurchases } from "../../src/services/courseService";
import { getCategoryLabel } from "../../src/config/practiceSections";

const ADMIN_ROLES = ["admin", "school_admin"];

const QUICK_ACTIONS = [
  {
    label: "Browse Resources",
    icon: "library" as const,
    color: "#3B82F6",
    route: "/(tabs)/resources",
  },
  {
    label: "Start Practice",
    icon: "school" as const,
    color: "#8B5CF6",
    route: "/(tabs)/practice",
  },
  {
    label: "Explore Courses",
    icon: "albums" as const,
    color: "#F59E0B",
    route: "/(tabs)/courses",
  },
  {
    label: "Open AI Tutor",
    icon: "sparkles" as const,
    color: "#22C55E",
    route: "/(tabs)/ai-tutor",
  },
];

export default function ProfileScreen() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);

  const handleSignOut = () => {
    signOut();
    router.replace("/(auth)/login");
  };
  const isAdmin = ADMIN_ROLES.includes(user?.role ?? "");

  const {
    data: stats,
    isLoading: statsLoading,
    refetch: refetchStats,
  } = useQuery({ queryKey: ["stats"], queryFn: getUserStats, retry: 1 });

  const {
    data: subscriptions = [],
    isLoading: subsLoading,
    refetch: refetchSubs,
  } = useQuery({ queryKey: ["subscriptions"], queryFn: getMySubscriptions, retry: 1 });

  const {
    data: coursePurchases = [],
    refetch: refetchPurchases,
  } = useQuery({ queryKey: ["my-purchases"], queryFn: getMyPurchases, retry: 1 });

  const activeSubs = subscriptions.filter((s) => s.status === "active");
  const activePurchases = coursePurchases.filter((p) => !p.isExpired);
  const isRefreshing = statsLoading || subsLoading;

  const handleRefresh = () => {
    refetchStats();
    refetchSubs();
    refetchPurchases();
  };

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {/* ── Avatar hero ── */}
        <MotiView
          from={{ opacity: 0, translateY: -10 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "spring", stiffness: 180, damping: 22 }}
          style={[
            styles.heroCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
            cardShadow(colors.shadow, isDark),
          ]}
        >
          <LinearGradient
            colors={
              isDark
                ? ["rgba(139,92,246,0.14)", "transparent"]
                : ["rgba(124,58,237,0.07)", "transparent"]
            }
            style={StyleSheet.absoluteFill}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />

          <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
            {/* Avatar circle */}
            <LinearGradient
              colors={[colors.primary2, "#6D28D9"]}
              style={styles.avatarCircle}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.avatarInitials}>{initials}</Text>
            </LinearGradient>

            <View style={{ flex: 1, gap: 3 }}>
              <Text style={[styles.userName, { color: colors.text }]}>
                {user?.name || "Student"}
              </Text>
              <Text style={[styles.userEmail, { color: colors.muted }]} numberOfLines={1}>
                {user?.email || ""}
              </Text>
              {user?.role && (
                <View
                  style={[
                    styles.roleBadge,
                    {
                      backgroundColor: isAdmin
                        ? `${colors.primary}20`
                        : `${colors.success}18`,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.roleText,
                      { color: isAdmin ? colors.primary : colors.success },
                    ]}
                  >
                    {user.role.replace("_", " ")}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Stats inline */}
          <View
            style={[
              styles.statsStrip,
              { borderTopColor: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)" },
            ]}
          >
            {[
              {
                label: "Questions",
                value: statsLoading ? null : stats?.questionsAttempted ?? 0,
                icon: "checkmark-circle" as const,
                color: colors.primary,
              },
              {
                label: "Topics",
                value: statsLoading ? null : stats?.topicsCovered ?? 0,
                icon: "book" as const,
                color: colors.primary2,
              },
              {
                label: "Subscriptions",
                value: activeSubs.length,
                icon: "card" as const,
                color: colors.success,
              },
            ].map((s) => (
              <View key={s.label} style={styles.statItem}>
                <View
                  style={[
                    styles.statIcon,
                    { backgroundColor: `${s.color}18` },
                  ]}
                >
                  <Ionicons name={s.icon} size={14} color={s.color} />
                </View>
                {s.value === null ? (
                  <ActivityIndicator
                    size="small"
                    color={colors.primary}
                    style={{ height: 24 }}
                  />
                ) : (
                  <Text style={[styles.statValue, { color: colors.text }]}>
                    {String(s.value)}
                  </Text>
                )}
                <Text style={[styles.statLabel, { color: colors.muted }]}>
                  {s.label}
                </Text>
              </View>
            ))}
          </View>
        </MotiView>

        {/* ── Admin dashboard ── */}
        {isAdmin && (
          <Pressable
            onPress={() => router.push("/(admin)")}
            style={({ pressed }) => [
              styles.adminCard,
              {
                backgroundColor: isDark
                  ? "rgba(247,201,72,0.09)"
                  : "rgba(245,158,11,0.07)",
                borderColor: `${colors.primary}44`,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <LinearGradient
              colors={
                isDark
                  ? ["rgba(247,201,72,0.12)", "rgba(247,201,72,0.04)"]
                  : ["rgba(245,158,11,0.08)", "rgba(245,158,11,0.02)"]
              }
              style={StyleSheet.absoluteFill}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            />
            <View
              style={[
                styles.adminIcon,
                { backgroundColor: `${colors.primary}22` },
              ]}
            >
              <Ionicons
                name="shield-checkmark"
                size={22}
                color={colors.primary}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.adminTitle, { color: colors.text }]}>
                Admin Dashboard
              </Text>
              <Text style={[styles.adminSub, { color: colors.muted }]}>
                Manage users, subjects, courses & more
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.primary}
            />
          </Pressable>
        )}

        {/* ── Active Subscriptions ── */}
        {activeSubs.length > 0 && (
          <View style={{ gap: 10 }}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Subscriptions
            </Text>
            {activeSubs.map((sub, i) => {
              const time = calcDaysLeft(sub.endDate);
              return (
                <MotiView
                  key={sub.id}
                  from={{ opacity: 0, translateY: 6 }}
                  animate={{ opacity: 1, translateY: 0 }}
                  transition={{ type: "spring", stiffness: 200, damping: 24, delay: i * 50 }}
                  style={[
                    styles.subCard,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                    shallowShadow(colors.shadow, isDark),
                  ]}
                >
                  <View
                    style={[
                      styles.subIcon,
                      { backgroundColor: `${colors.success}18` },
                    ]}
                  >
                    <Ionicons
                      name="checkmark-circle"
                      size={18}
                      color={colors.success}
                    />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text
                      style={[styles.subName, { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {sub.subject?.name ?? "Subject"}
                    </Text>
                    {sub.subject?.category ? (
                      <Text style={[styles.subMeta, { color: colors.muted }]}>
                        {getCategoryLabel(sub.subject.category)}
                      </Text>
                    ) : null}
                  </View>
                  <View
                    style={[
                      styles.daysChip,
                      {
                        backgroundColor: time.isExpired
                          ? `${colors.danger}18`
                          : `${colors.success}18`,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.daysText,
                        {
                          color: time.isExpired
                            ? colors.danger
                            : colors.success,
                        },
                      ]}
                    >
                      {time.isExpired ? "Expired" : `${time.days}d left`}
                    </Text>
                  </View>
                </MotiView>
              );
            })}
          </View>
        )}

        {/* ── Enrolled Courses ── */}
        {activePurchases.length > 0 && (
          <View style={{ gap: 10 }}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Enrolled Courses
            </Text>
            {activePurchases.map((p, i) => (
              <MotiView
                key={p.id}
                from={{ opacity: 0, translateY: 6 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{ type: "spring", stiffness: 200, damping: 24, delay: i * 50 }}
                style={[
                  styles.subCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                  shallowShadow(colors.shadow, isDark),
                ]}
              >
                <View
                  style={[
                    styles.subIcon,
                    { backgroundColor: "rgba(99,102,241,0.14)" },
                  ]}
                >
                  <Ionicons name="albums" size={18} color="#6366f1" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.subName, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {p.course?.title ?? "Course"}
                  </Text>
                  <Text style={[styles.subMeta, { color: colors.muted }]}>
                    Expires {new Date(p.expiryDate).toLocaleDateString()}
                  </Text>
                </View>
                <View
                  style={[
                    styles.daysChip,
                    { backgroundColor: "rgba(99,102,241,0.12)" },
                  ]}
                >
                  <Text style={[styles.daysText, { color: "#6366f1" }]}>
                    {p.timeLeft || "Active"}
                  </Text>
                </View>
              </MotiView>
            ))}
          </View>
        )}

        {/* ── Quick Actions ── */}
        <View style={{ gap: 10 }}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Quick Actions
          </Text>
          <View
            style={[
              styles.actionsCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
              cardShadow(colors.shadow, isDark),
            ]}
          >
            {QUICK_ACTIONS.map((action, i) => (
              <View key={action.label}>
                <Pressable
                  onPress={() => router.push(action.route as any)}
                  style={({ pressed }) => [
                    styles.actionRow,
                    { opacity: pressed ? 0.75 : 1 },
                  ]}
                >
                  <View
                    style={[
                      styles.actionIcon,
                      { backgroundColor: `${action.color}18` },
                    ]}
                  >
                    <Ionicons
                      name={action.icon}
                      size={18}
                      color={action.color}
                    />
                  </View>
                  <Text
                    style={[styles.actionLabel, { color: colors.text }]}
                  >
                    {action.label}
                  </Text>
                  <Ionicons
                    name="chevron-forward"
                    size={15}
                    color={colors.muted}
                  />
                </Pressable>
                {i < QUICK_ACTIONS.length - 1 && (
                  <View
                    style={[
                      styles.divider,
                      { backgroundColor: colors.border },
                    ]}
                  />
                )}
              </View>
            ))}
          </View>
        </View>

        {/* ── Sign out ── */}
        <Pressable
          onPress={handleSignOut}
          accessibilityRole="button"
          accessibilityLabel="Sign out"
          hitSlop={12}
          style={({ pressed }) => [
            styles.signOutBtn,
            {
              backgroundColor: isDark
                ? "rgba(244,63,94,0.12)"
                : "rgba(225,29,72,0.07)",
              borderColor: `${colors.danger}44`,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Ionicons name="log-out-outline" size={18} color={colors.danger} />
          <Text style={[styles.signOutText, { color: colors.danger }]}>
            Sign out
          </Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingHorizontal: 18,
    gap: 20,
  },
  heroCard: {
    borderRadius: 28,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 20,
    gap: 16,
    overflow: "hidden",
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  avatarInitials: {
    fontSize: 22,
    fontWeight: "900",
    color: "#fff",
    letterSpacing: -0.5,
  },
  userName: { fontSize: 18, fontWeight: "900", letterSpacing: -0.3 },
  userEmail: { fontSize: 12.5, fontWeight: "500" },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  roleText: { fontSize: 11, fontWeight: "800", textTransform: "capitalize" },
  statsStrip: {
    flexDirection: "row",
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 14,
    gap: 4,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: { fontSize: 18, fontWeight: "900", letterSpacing: -0.4 },
  statLabel: { fontSize: 11, fontWeight: "600" },
  adminCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  adminIcon: {
    width: 46,
    height: 46,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  adminTitle: { fontSize: 15, fontWeight: "900" },
  adminSub: { fontSize: 12, fontWeight: "500", marginTop: 2 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: -0.3,
  },
  subCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
  },
  subIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  subName: { fontSize: 14, fontWeight: "800" },
  subMeta: { fontSize: 12, marginTop: 2, fontWeight: "500" },
  daysChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  daysText: { fontSize: 12, fontWeight: "800" },
  actionsCard: {
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: { flex: 1, fontSize: 14.5, fontWeight: "700" },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: 70 },
  signOutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 15,
    paddingHorizontal: 16,
  },
  signOutText: { fontSize: 15, fontWeight: "800" },
});
