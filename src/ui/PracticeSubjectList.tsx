import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { MotiView } from "moti";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";

import { useTheme } from "../theme/theme";
import { listSubjects } from "../services/subjectService";

export function PracticeSubjectList() {
  const { colors, isDark } = useTheme();
  const { data, isLoading } = useQuery({
    queryKey: ["subjects"],
    queryFn: listSubjects,
  });

  const subjects =
    data?.map((s) => ({
      id: s.id ?? s._id ?? s.name,
      title: s.name,
      category: s.category ?? "Exam prep",
      icon: "school" as const,
    })) ?? [];

  return (
    <View style={{ gap: 10 }}>
      {(isLoading ? Array.from({ length: 4 }).map((_, i) => ({ id: `skeleton-${i}`, title: "Loading…", category: "Fetching subjects", icon: "school" as const })) : subjects).map((s, idx) => (
        <MotiView
          key={s.id}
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
          <View style={[styles.icon, { backgroundColor: `${colors.primary2}${isDark ? "1E" : "14"}` }]}>
            <Ionicons name={s.icon} size={18} color={colors.primary2} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={[styles.title, { color: colors.text }]}>{s.title}</Text>
            <Text style={[styles.meta, { color: colors.muted }]}>{s.category}</Text>
          </View>
          <Ionicons name="play" size={18} color={colors.primary} />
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

