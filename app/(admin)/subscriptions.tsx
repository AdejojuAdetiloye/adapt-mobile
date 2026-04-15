import React, { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { MotiView } from "moti";

import { useTheme } from "../../src/theme/theme";
import { getAdminSubscriptions, AdminSubscription } from "../../src/services/adminService";

const STATUS_COLORS: Record<string, string> = {
  active: "#10b981",
  expired: "#ef4444",
  pending: "#f59e0b",
  cancelled: "#6b7280",
};

export default function AdminSubscriptionsScreen() {
  const { colors, isDark } = useTheme();

  const { data = [], isLoading } = useQuery({
    queryKey: ["admin-subscriptions"],
    queryFn: () => getAdminSubscriptions(),
  });

  const cardBg = isDark ? "rgba(255,255,255,0.06)" : "#fff";

  return (
    <View style={[styles.wrap, { backgroundColor: colors.bg }]}>
      <Stack.Screen options={{ title: `Subscriptions (${data.length})` }} />

      {isLoading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} size="large" />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(s) => s.id}
          contentContainerStyle={styles.list}
          renderItem={({ item, index }: { item: AdminSubscription; index: number }) => {
            const statusColor = STATUS_COLORS[item.status] ?? colors.muted;
            return (
              <MotiView
                from={{ opacity: 0, translateY: 6 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{ type: "timing", duration: 260, delay: index * 18 }}
                style={[styles.card, { backgroundColor: cardBg, borderColor: colors.border }]}
              >
                <View style={styles.cardHeader}>
                  <Text style={[styles.subjectName, { color: colors.text }]} numberOfLines={1}>
                    {item.subjectName}
                  </Text>
                  <View style={[styles.statusBadge, { backgroundColor: `${statusColor}18` }]}>
                    <Text style={[styles.statusText, { color: statusColor }]}>
                      {item.status}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.userName, { color: colors.muted }]}>
                  {item.userName} · {item.userEmail}
                </Text>
                <View style={styles.metaRow}>
                  <View style={styles.metaItem}>
                    <Ionicons name="calendar-outline" size={12} color={colors.muted} />
                    <Text style={[styles.metaText, { color: colors.muted }]}>
                      {new Date(item.startDate).toLocaleDateString()} →{" "}
                      {new Date(item.endDate).toLocaleDateString()}
                    </Text>
                  </View>
                  <Text style={[styles.amount, { color: colors.primary }]}>
                    ₦{item.amountPaid?.toLocaleString() ?? 0}
                  </Text>
                </View>
                {item.status === "active" && (
                  <Text style={[styles.daysLeft, { color: colors.success }]}>
                    {item.daysLeft} days remaining
                  </Text>
                )}
              </MotiView>
            );
          }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="card-outline" size={40} color={colors.muted} />
              <Text style={[styles.emptyText, { color: colors.muted }]}>
                No subscriptions found
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  list: { padding: 14, gap: 8, paddingBottom: 40 },
  card: {
    padding: 14,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 6,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    justifyContent: "space-between",
  },
  subjectName: { flex: 1, fontSize: 14.5, fontWeight: "800" },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  statusText: { fontSize: 11, fontWeight: "800", textTransform: "capitalize" },
  userName: { fontSize: 12.5, fontWeight: "600" },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 4 },
  metaText: { fontSize: 11.5, fontWeight: "600" },
  amount: { fontSize: 13, fontWeight: "900" },
  daysLeft: { fontSize: 12, fontWeight: "700" },
  empty: { alignItems: "center", paddingTop: 60, gap: 10 },
  emptyText: { fontSize: 14, fontWeight: "700" },
});
