import React from "react";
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
import { getTransactions, Transaction } from "../../src/services/adminService";

const STATUS_COLORS: Record<string, string> = {
  success: "#10b981",
  failed: "#ef4444",
  pending: "#f59e0b",
};

export default function AdminTransactionsScreen() {
  const { colors, isDark } = useTheme();

  const { data = [], isLoading } = useQuery({
    queryKey: ["admin-transactions"],
    queryFn: getTransactions,
  });

  const cardBg = isDark ? "rgba(255,255,255,0.06)" : "#fff";

  return (
    <View style={[styles.wrap, { backgroundColor: colors.bg }]}>
      <Stack.Screen options={{ title: `Transactions (${data.length})` }} />

      {isLoading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} size="large" />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(t) => t.id}
          contentContainerStyle={styles.list}
          renderItem={({ item, index }: { item: Transaction; index: number }) => {
            const statusColor = STATUS_COLORS[item.status] ?? colors.muted;
            return (
              <MotiView
                from={{ opacity: 0, translateY: 6 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{ type: "timing", duration: 260, delay: index * 15 }}
                style={[styles.card, { backgroundColor: cardBg, borderColor: colors.border }]}
              >
                <View style={styles.row}>
                  <View
                    style={[
                      styles.typeIcon,
                      {
                        backgroundColor:
                          item.type === "course"
                            ? "rgba(99,102,241,0.14)"
                            : "rgba(16,185,129,0.14)",
                      },
                    ]}
                  >
                    <Ionicons
                      name={item.type === "course" ? "albums" : "card"}
                      size={16}
                      color={item.type === "course" ? "#6366f1" : "#10b981"}
                    />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text
                      style={[styles.txTitle, { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {item.courseTitle ?? `${item.type} payment`}
                    </Text>
                    <Text style={[styles.txUser, { color: colors.muted }]} numberOfLines={1}>
                      {item.userName} · {item.userEmail}
                    </Text>
                    <Text style={[styles.txDate, { color: colors.muted }]}>
                      {new Date(item.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                  <View style={{ alignItems: "flex-end", gap: 4 }}>
                    <Text style={[styles.amount, { color: colors.text }]}>
                      ₦{item.amount?.toLocaleString()}
                    </Text>
                    <View style={[styles.statusBadge, { backgroundColor: `${statusColor}18` }]}>
                      <Text style={[styles.statusText, { color: statusColor }]}>
                        {item.status}
                      </Text>
                    </View>
                  </View>
                </View>
                {item.reference ? (
                  <Text
                    style={[styles.ref, { color: colors.muted }]}
                    numberOfLines={1}
                  >
                    Ref: {item.reference}
                  </Text>
                ) : null}
              </MotiView>
            );
          }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="swap-horizontal-outline" size={40} color={colors.muted} />
              <Text style={[styles.emptyText, { color: colors.muted }]}>
                No transactions found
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
    padding: 12,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 6,
  },
  row: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  typeIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  txTitle: { fontSize: 13.5, fontWeight: "800" },
  txUser: { fontSize: 12, fontWeight: "600" },
  txDate: { fontSize: 11.5, fontWeight: "600" },
  amount: { fontSize: 14, fontWeight: "900" },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  statusText: { fontSize: 10.5, fontWeight: "800", textTransform: "capitalize" },
  ref: { fontSize: 11, fontWeight: "600" },
  empty: { alignItems: "center", paddingTop: 60, gap: 10 },
  emptyText: { fontSize: 14, fontWeight: "700" },
});
