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
import { getRecentUploads, RecentUpload } from "../../src/services/adminService";

export default function AdminUploadsScreen() {
  const { colors, isDark } = useTheme();

  const { data = [], isLoading } = useQuery({
    queryKey: ["admin-uploads"],
    queryFn: getRecentUploads,
  });

  const cardBg = isDark ? "rgba(255,255,255,0.06)" : "#fff";

  return (
    <View style={[styles.wrap, { backgroundColor: colors.bg }]}>
      <Stack.Screen options={{ title: "Recent Uploads" }} />

      <View style={[styles.infoBanner, { backgroundColor: `${colors.primary}14`, borderColor: `${colors.primary}33` }]}>
        <Ionicons name="information-circle" size={18} color={colors.primary} />
        <Text style={[styles.infoText, { color: colors.text }]}>
          To upload questions, use the web admin portal. This screen shows recent upload history.
        </Text>
      </View>

      {isLoading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} size="large" />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(u, i) => `${u.fileName}-${i}`}
          contentContainerStyle={styles.list}
          renderItem={({ item, index }: { item: RecentUpload; index: number }) => (
            <MotiView
              from={{ opacity: 0, translateY: 6 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: "timing", duration: 260, delay: index * 25 }}
              style={[styles.card, { backgroundColor: cardBg, borderColor: colors.border }]}
            >
              <View
                style={[styles.iconBox, { backgroundColor: `${colors.primary}18` }]}
              >
                <Ionicons name="document-text" size={20} color={colors.primary} />
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={[styles.fileName, { color: colors.text }]} numberOfLines={1}>
                  {item.fileName}
                </Text>
                <Text style={[styles.subject, { color: colors.muted }]} numberOfLines={1}>
                  {item.subject}
                </Text>
                <Text style={[styles.date, { color: colors.muted }]}>
                  {new Date(item.date).toLocaleDateString()}
                </Text>
              </View>
              <View style={[styles.countBox, { backgroundColor: `${colors.success}18` }]}>
                <Text style={[styles.countText, { color: colors.success }]}>
                  +{item.questionCount}
                </Text>
              </View>
            </MotiView>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="cloud-upload-outline" size={44} color={colors.muted} />
              <Text style={[styles.emptyText, { color: colors.muted }]}>
                No uploads yet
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
  infoBanner: {
    flexDirection: "row",
    gap: 8,
    alignItems: "flex-start",
    margin: 14,
    padding: 12,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  infoText: { flex: 1, fontSize: 12.5, fontWeight: "600", lineHeight: 18 },
  list: { paddingHorizontal: 14, gap: 8, paddingBottom: 40 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  fileName: { fontSize: 14, fontWeight: "800" },
  subject: { fontSize: 12.5, fontWeight: "600" },
  date: { fontSize: 11.5, fontWeight: "600" },
  countBox: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  countText: { fontSize: 13, fontWeight: "900" },
  empty: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 14, fontWeight: "700" },
});
