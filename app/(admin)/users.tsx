import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { MotiView } from "moti";

import { useTheme } from "../../src/theme/theme";
import {
  getAdminUsers,
  deleteAdminUser,
  AdminUser,
} from "../../src/services/adminService";

const ROLE_COLORS: Record<string, string> = {
  admin: "#f59e0b",
  school_admin: "#8b5cf6",
  lecturer: "#6366f1",
  student: "#10b981",
};

export default function AdminUsersScreen() {
  const { colors, isDark } = useTheme();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);

  const { data = [], isLoading, refetch } = useQuery({
    queryKey: ["admin-users"],
    queryFn: getAdminUsers,
  });

  const filtered = data.filter(
    (u) =>
      !search.trim() ||
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  const onDelete = (user: AdminUser) => {
    Alert.alert(
      "Delete user",
      `Delete "${user.name}" (${user.email})? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setDeleting(user.id);
            try {
              await deleteAdminUser(user.id);
              qc.invalidateQueries({ queryKey: ["admin-users"] });
            } catch {
              Alert.alert("Error", "Could not delete user.");
            } finally {
              setDeleting(null);
            }
          },
        },
      ]
    );
  };

  const cardBg = isDark ? "rgba(255,255,255,0.06)" : "#fff";

  return (
    <View style={[styles.wrap, { backgroundColor: colors.bg }]}>
      <Stack.Screen options={{ title: `Users (${filtered.length})` }} />

      <View
        style={[
          styles.searchRow,
          {
            backgroundColor: isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)",
            borderColor: colors.border,
          },
        ]}
      >
        <Ionicons name="search" size={16} color={colors.muted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search by name or email…"
          placeholderTextColor={colors.muted}
          style={[styles.searchInput, { color: colors.text }]}
          autoCapitalize="none"
        />
      </View>

      {isLoading ? (
        <ActivityIndicator
          style={{ marginTop: 40 }}
          color={colors.primary}
          size="large"
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(u) => u.id}
          contentContainerStyle={styles.list}
          renderItem={({ item, index }) => {
            const roleColor = ROLE_COLORS[item.role] ?? colors.muted;
            return (
              <MotiView
                from={{ opacity: 0, translateY: 6 }}
                animate={{ opacity: 1, translateY: 0 }}
                transition={{ type: "timing", duration: 280, delay: index * 20 }}
                style={[
                  styles.card,
                  { backgroundColor: cardBg, borderColor: colors.border },
                ]}
              >
                <View
                  style={[
                    styles.avatar,
                    { backgroundColor: `${roleColor}22` },
                  ]}
                >
                  <Text style={[styles.avatarText, { color: roleColor }]}>
                    {item.name?.charAt(0)?.toUpperCase() ?? "?"}
                  </Text>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text
                    style={[styles.name, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {item.name}
                  </Text>
                  <Text
                    style={[styles.email, { color: colors.muted }]}
                    numberOfLines={1}
                  >
                    {item.email}
                  </Text>
                  <View
                    style={[
                      styles.roleBadge,
                      { backgroundColor: `${roleColor}18` },
                    ]}
                  >
                    <Text style={[styles.roleText, { color: roleColor }]}>
                      {item.role.replace("_", " ")}
                    </Text>
                  </View>
                </View>
                <Pressable
                  onPress={() => onDelete(item)}
                  disabled={deleting === item.id}
                  style={[
                    styles.deleteBtn,
                    { backgroundColor: `${colors.danger}18` },
                  ]}
                >
                  {deleting === item.id ? (
                    <ActivityIndicator size="small" color={colors.danger} />
                  ) : (
                    <Ionicons
                      name="trash-outline"
                      size={18}
                      color={colors.danger}
                    />
                  )}
                </Pressable>
              </MotiView>
            );
          }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="people-outline" size={40} color={colors.muted} />
              <Text style={[styles.emptyText, { color: colors.muted }]}>
                No users found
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
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    margin: 14,
    paddingHorizontal: 12,
    height: 46,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, fontWeight: "600" },
  list: { paddingHorizontal: 14, paddingBottom: 40, gap: 8 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 16, fontWeight: "900" },
  name: { fontSize: 14, fontWeight: "800" },
  email: { fontSize: 12, fontWeight: "600" },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginTop: 2,
  },
  roleText: { fontSize: 10.5, fontWeight: "800", textTransform: "capitalize" },
  deleteBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  empty: { alignItems: "center", paddingTop: 60, gap: 10 },
  emptyText: { fontSize: 14, fontWeight: "700" },
});
