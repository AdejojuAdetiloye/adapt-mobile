import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { MotiView } from "moti";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GradientBackdrop } from "../../../src/ui/GradientBackdrop";
import { Screen } from "../../../src/ui/Screen";
import { SearchBar } from "../../../src/ui/SearchBar";
import { useTheme, cardShadow } from "../../../src/theme/theme";
import { listSubjects } from "../../../src/services/subjectService";
import {
  getCategoryAccentColor,
  getCategoryLabel,
} from "../../../src/config/practiceSections";
import { CategoryFilterChips } from "../../../src/ui/CategoryFilterChips";

export default function ResourcesScreen() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");

  const { data = [], isLoading } = useQuery({
    queryKey: ["subjects"],
    queryFn: listSubjects,
  });

  const filtered = useMemo(() => {
    let list = data;
    if (category !== "all") list = list.filter((s) => s.category === category);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((s) => s.name.toLowerCase().includes(q));
    }
    return list;
  }, [data, category, search]);

  const skeletons = Array.from({ length: 6 }, (_, i) => ({
    _id: `sk-${i}`,
    id: `sk-${i}`,
    name: "Loading…",
    category: "",
  }));

  const renderItems = isLoading ? skeletons : filtered;

  return (
    <Screen>
      <GradientBackdrop />
      <View style={{ flex: 1 }}>
        {/* Header */}
        <View
          style={[
            styles.headerBlock,
            { paddingTop: insets.top + 16 },
          ]}
        >
          <Text style={[styles.pageTitle, { color: colors.text }]}>
            Resources
          </Text>
          <Text style={[styles.pageSubtitle, { color: colors.muted }]}>
            Browse subjects, learn with AI or practice.
          </Text>
          <SearchBar
            placeholder="Search subjects…"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        <CategoryFilterChips
          value={category}
          onChange={setCategory}
          allAccentColor={colors.primary}
        />

        {/* Subject list */}
        <FlatList
          data={renderItems}
          keyExtractor={(item) => item.id ?? item._id ?? item.name}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + 100 },
          ]}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => {
            const isSkeleton = isLoading;
            const id = item.id ?? item._id;
            const color = getCategoryAccentColor(item.category);

            return (
              <MotiView
                from={{ opacity: 0, translateY: 10 }}
                animate={{ opacity: isSkeleton ? 0.35 : 1, translateY: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 200,
                  damping: 24,
                  delay: index * 30,
                }}
                style={[
                  styles.card,
                  {
                    backgroundColor: colors.surface,
                    borderLeftColor: isSkeleton ? colors.border : color,
                  },
                  cardShadow(colors.shadow, isDark),
                ]}
              >
                {/* Colored left accent */}
                <View
                  style={[
                    styles.accentBar,
                    { backgroundColor: isSkeleton ? colors.border : color },
                  ]}
                />

                <View
                  style={[
                    styles.iconBox,
                    {
                      backgroundColor: isSkeleton
                        ? colors.border
                        : `${color}18`,
                    },
                  ]}
                >
                  <Ionicons
                    name="library"
                    size={18}
                    color={isSkeleton ? colors.muted : color}
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.subjectName, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {item.name}
                  </Text>
                  {item.category ? (
                    <Text
                      style={[styles.subjectMeta, { color: colors.muted }]}
                    >
                      {getCategoryLabel(item.category)}
                    </Text>
                  ) : null}
                </View>

                {!isSkeleton && (
                  <View style={styles.btnGroup}>
                    <Pressable
                      onPress={() =>
                        router.push(`/(tabs)/resources/learn/${id}`)
                      }
                      style={({ pressed }) => [
                        styles.learnBtn,
                        {
                          backgroundColor: isDark
                            ? "rgba(255,255,255,0.07)"
                            : "rgba(0,0,0,0.05)",
                          borderColor: colors.border,
                          opacity: pressed ? 0.75 : 1,
                        },
                      ]}
                    >
                      <Ionicons name="book" size={12} color={colors.muted} />
                      <Text
                        style={[styles.learnBtnText, { color: colors.muted }]}
                      >
                        Learn
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() =>
                        router.push({
                          pathname: "/(tabs)/practice/[subjectId]",
                          params: { subjectId: id, subjectName: item.name },
                        })
                      }
                      style={({ pressed }) => [
                        styles.practiceBtn,
                        { backgroundColor: color, opacity: pressed ? 0.85 : 1 },
                      ]}
                    >
                      <Text style={styles.practiceBtnText}>Practice</Text>
                    </Pressable>
                  </View>
                )}
              </MotiView>
            );
          }}
          ListEmptyComponent={
            !isLoading ? (
              <View style={styles.emptyState}>
                <View
                  style={[
                    styles.emptyIcon,
                    { backgroundColor: `${colors.primary}18` },
                  ]}
                >
                  <Ionicons name="search" size={28} color={colors.primary} />
                </View>
                <Text style={[styles.emptyText, { color: colors.muted }]}>
                  No subjects found
                </Text>
              </View>
            ) : null
          }
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerBlock: {
    paddingHorizontal: 20,
    gap: 10,
    paddingBottom: 4,
  },
  pageTitle: {
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: -0.7,
  },
  pageSubtitle: {
    fontSize: 14,
    fontWeight: "500",
    marginTop: -4,
  },
  listContent: {
    paddingHorizontal: 20,
    gap: 10,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    overflow: "hidden",
    paddingRight: 12,
    paddingVertical: 12,
    paddingLeft: 0,
    gap: 10,
  },
  accentBar: {
    width: 4,
    alignSelf: "stretch",
    borderRadius: 2,
    marginLeft: 0,
    minHeight: 40,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  subjectName: {
    fontSize: 14.5,
    fontWeight: "800",
    letterSpacing: -0.1,
  },
  subjectMeta: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: "500",
  },
  btnGroup: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
  },
  learnBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  learnBtnText: {
    fontSize: 11.5,
    fontWeight: "700",
  },
  practiceBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  practiceBtnText: {
    fontSize: 12,
    fontWeight: "900",
    color: "#fff",
  },
  emptyState: {
    alignItems: "center",
    paddingTop: 64,
    gap: 14,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontSize: 15,
    fontWeight: "700",
  },
});
