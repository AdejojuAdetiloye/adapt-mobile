import { useLocalSearchParams, router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { useTheme } from "../../../../src/theme/theme";
import {
  getModulesForSubject,
  startLesson,
  Module,
} from "../../../../src/services/learnService";
import { listSubjects } from "../../../../src/services/subjectService";

export default function LearnTopicsScreen() {
  const { subjectId } = useLocalSearchParams<{ subjectId: string }>();
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const [subjectName, setSubjectName] = useState("");
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState<string | null>(null);

  useEffect(() => {
    if (!subjectId) return;
    setLoading(true);
    Promise.all([
      listSubjects().catch(() => []),
      getModulesForSubject(subjectId).catch(() => []),
    ])
      .then(([subjects, mods]) => {
        const sub = subjects.find((s: any) => s.id === subjectId);
        if (sub) setSubjectName(sub.name);
        setModules(mods);
      })
      .catch((e) => setError(e?.message || "Failed to load topics"))
      .finally(() => setLoading(false));
  }, [subjectId]);

  const handleStartLesson = async (topicId: string) => {
    if (starting) return;
    setStarting(topicId);
    try {
      const res = await startLesson(topicId);
      router.push(
        `/(tabs)/resources/lesson/${res.sessionId}?topicTitle=${encodeURIComponent(
          res.topicTitle
        )}`
      );
    } catch (e: any) {
      setError(e?.response?.data?.error?.message || "Could not start lesson.");
    } finally {
      setStarting(null);
    }
  };

  const surface = isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)";
  const cardBg = isDark ? "rgba(255,255,255,0.06)" : "#fff";

  return (
    <View style={[styles.wrap, { backgroundColor: colors.bg }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 12,
            backgroundColor: colors.bg,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Learn</Text>
          {subjectName ? (
            <Text
              style={[styles.headerSub, { color: colors.muted }]}
              numberOfLines={1}
            >
              {subjectName}
            </Text>
          ) : null}
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
        </View>
      ) : modules.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="book-outline" size={44} color={colors.muted} />
          <Text style={[styles.emptyText, { color: colors.muted }]}>
            No topics available yet.
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{
            padding: 16,
            paddingBottom: insets.bottom + 100,
            gap: 18,
          }}
        >
          {modules.map((mod, mi) => (
            <View key={mod.id}>
              <View style={styles.moduleRow}>
                <View
                  style={[
                    styles.moduleNum,
                    { backgroundColor: `${colors.primary}22` },
                  ]}
                >
                  <Text style={[styles.moduleNumText, { color: colors.primary }]}>
                    {mi + 1}
                  </Text>
                </View>
                <Text style={[styles.moduleTitle, { color: colors.text }]}>
                  {mod.title}
                </Text>
              </View>

              <View style={{ gap: 8, marginTop: 8 }}>
                {(mod.topics ?? []).map((topic, ti) => (
                  <Pressable
                    key={topic.id}
                    onPress={() => handleStartLesson(topic.id)}
                    style={({ pressed }) => [
                      styles.topicCard,
                      {
                        backgroundColor: cardBg,
                        borderColor: colors.border,
                        opacity: pressed ? 0.85 : 1,
                      },
                    ]}
                  >
                    <View style={styles.topicLeft}>
                      <View
                        style={[
                          styles.topicIndex,
                          { backgroundColor: surface },
                        ]}
                      >
                        <Text
                          style={[
                            styles.topicIndexText,
                            { color: colors.muted },
                          ]}
                        >
                          {mi + 1}.{ti + 1}
                        </Text>
                      </View>
                      <View style={{ flex: 1, gap: 2 }}>
                        <Text
                          style={[styles.topicTitle, { color: colors.text }]}
                          numberOfLines={2}
                        >
                          {topic.title}
                        </Text>
                        {(topic.outline ?? []).length > 0 && (
                          <Text
                            style={[
                              styles.topicOutline,
                              { color: colors.muted },
                            ]}
                            numberOfLines={1}
                          >
                            {topic.outline!.join(" · ")}
                          </Text>
                        )}
                      </View>
                    </View>
                    {starting === topic.id ? (
                      <ActivityIndicator size="small" color={colors.primary} />
                    ) : (
                      <View
                        style={[
                          styles.startBtn,
                          { backgroundColor: `${colors.primary}18` },
                        ]}
                      >
                        <Ionicons
                          name="play-circle"
                          size={20}
                          color={colors.primary}
                        />
                      </View>
                    )}
                  </Pressable>
                ))}
                {(mod.topics ?? []).length === 0 && (
                  <Text style={[styles.noTopics, { color: colors.muted }]}>
                    No topics in this module.
                  </Text>
                )}
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 19,
  },
  headerTitle: { fontSize: 18, fontWeight: "900", letterSpacing: -0.2 },
  headerSub: { fontSize: 12, fontWeight: "600" },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  errorText: { fontSize: 14, fontWeight: "700", textAlign: "center" },
  emptyText: { fontSize: 14, fontWeight: "600", textAlign: "center" },
  moduleRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  moduleNum: {
    width: 28,
    height: 28,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  moduleNumText: { fontSize: 12, fontWeight: "900" },
  moduleTitle: { fontSize: 15, fontWeight: "900", flex: 1 },
  topicCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 12,
    gap: 10,
  },
  topicLeft: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10 },
  topicIndex: {
    minWidth: 36,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  topicIndexText: { fontSize: 11, fontWeight: "900" },
  topicTitle: { fontSize: 13.5, fontWeight: "700", lineHeight: 18 },
  topicOutline: { fontSize: 11, fontWeight: "600" },
  startBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  noTopics: { fontSize: 12, fontWeight: "600", paddingLeft: 4 },
});
