import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { MotiView } from "moti";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";

import { useTheme } from "../theme/theme";
import { listSubjects } from "../services/subjectService";

export function ResourcePreviewList() {
  const { colors, isDark } = useTheme();
  const { data, isLoading } = useQuery({
    queryKey: ["subjects"],
    queryFn: listSubjects,
  });
  const items =
    data?.slice(0, 8).map((s) => ({
      id: s.id ?? s._id ?? s.name,
      title: s.name,
      meta: s.category ?? "Past questions & practice",
      icon: "library" as const,
    })) ?? [];
  return (
    <View style={{ gap: 10 }}>
      {(isLoading
        ? Array.from({ length: 3 }).map((_, i) => ({
            id: `skeleton-${i}`,
            title: "Loading…",
            meta: "Fetching resources",
            icon: "library" as const,
          }))
        : items
      ).map((it, idx) => (
        <MotiView
          key={it.id}
          from={{ opacity: 0, translateY: 10 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 420, delay: 60 + idx * 55 }}
          style={[
            styles.row,
            {
              backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.88)",
              borderColor: colors.border,
            },
          ]}
        >
          <View style={[styles.icon, { backgroundColor: `${colors.primary}${isDark ? "22" : "1A"}` }]}>
            <Ionicons name={it.icon} size={18} color={colors.primary} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
              {it.title}
            </Text>
            <Text style={[styles.meta, { color: colors.muted }]} numberOfLines={1}>
              {it.meta}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.muted} />
        </MotiView>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  icon: { width: 38, height: 38, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 14.5, fontWeight: "900", letterSpacing: -0.1 },
  meta: { fontSize: 12.5, lineHeight: 16 },
});

