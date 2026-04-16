import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Linking,
  Pressable,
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
import { GradientBackdrop } from "../../src/ui/GradientBackdrop";
import { useTheme, cardShadow } from "../../src/theme/theme";
import {
  getCourses,
  getMyPurchases,
  purchaseCourse,
  Course,
} from "../../src/services/courseService";

const COURSE_GRADIENTS: Array<[string, string]> = [
  ["#1A2535", "#0F1620"],
  ["#1E1530", "#120E20"],
  ["#0F2118", "#0A1510"],
  ["#201510", "#160E08"],
];

const COURSE_COLORS = ["#3B82F6", "#8B5CF6", "#22C55E", "#F59E0B"];

function durationLabel(d: Course["duration"]): string {
  if (!d) return "";
  return `${d.value} ${d.unit}`;
}

function formatPrice(price?: number): string {
  if (price == null || price <= 0) return "";
  return `₦${price.toLocaleString()}`;
}

export default function CoursesScreen() {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [buying, setBuying] = useState<string | null>(null);

  const { data: courses = [], isLoading } = useQuery({
    queryKey: ["courses"],
    queryFn: getCourses,
  });

  const { data: purchases = [] } = useQuery({
    queryKey: ["my-purchases"],
    queryFn: getMyPurchases,
  });

  const purchasedIds = new Set(purchases.map((p) => p.course?.id));

  const handleBuy = async (courseId: string) => {
    if (buying) return;
    setBuying(courseId);
    try {
      const res = await purchaseCourse(courseId);
      Alert.alert(
        "Complete Payment",
        "You'll be redirected to the payment gateway to complete your purchase.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Open Payment",
            onPress: () => Linking.openURL(res.authorizationUrl),
          },
        ]
      );
    } catch (e: any) {
      Alert.alert(
        "Error",
        e?.response?.data?.error?.message || "Could not initiate purchase."
      );
    } finally {
      setBuying(null);
    }
  };

  const skeletons = Array.from({ length: 4 }, (_, i) => ({ id: `sk-${i}` } as any));
  const items = isLoading ? skeletons : courses;

  return (
    <Screen>
      <GradientBackdrop />
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.headerBlock}>
            <Text style={[styles.pageTitle, { color: colors.text }]}>
              Courses
            </Text>
            <Text style={[styles.pageSubtitle, { color: colors.muted }]}>
              Enrol in structured courses to boost your learning.
            </Text>
          </View>
        }
        renderItem={({ item, index }) => {
          const isSkeleton = isLoading;
          const isPurchased = purchasedIds.has(item.id);
          const colorIndex = index % COURSE_COLORS.length;
          const accent = COURSE_COLORS[colorIndex];

          return (
            <MotiView
              from={{ opacity: 0, translateY: 14 }}
              animate={{ opacity: isSkeleton ? 0.35 : 1, translateY: 0 }}
              transition={{
                type: "spring",
                stiffness: 180,
                damping: 22,
                delay: index * 50,
              }}
              style={[
                styles.card,
                { backgroundColor: colors.surface },
                cardShadow(colors.shadow, isDark),
              ]}
            >
              {/* Cover area */}
              <View style={styles.coverArea}>
                {item.imageUrl ? (
                  <Image
                    source={{ uri: item.imageUrl }}
                    style={styles.coverImg}
                    resizeMode="cover"
                  />
                ) : (
                  <LinearGradient
                    colors={
                      isDark
                        ? COURSE_GRADIENTS[colorIndex]
                        : ["#F8F8FF", "#F0F0FF"]
                    }
                    style={StyleSheet.absoluteFill}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  />
                )}

                {/* Enrolled badge overlay */}
                {isPurchased && (
                  <View
                    style={[
                      styles.enrolledOverlay,
                      { backgroundColor: `${colors.success}E8` },
                    ]}
                  >
                    <Ionicons name="checkmark-circle" size={14} color="#fff" />
                    <Text style={styles.enrolledOverlayText}>Enrolled</Text>
                  </View>
                )}

                {/* Course icon */}
                {!item.imageUrl && (
                  <View
                    style={[
                      styles.coverIcon,
                      { backgroundColor: `${accent}22` },
                    ]}
                  >
                    <Ionicons name="albums" size={36} color={accent} />
                  </View>
                )}
              </View>

              {/* Info */}
              <View style={styles.info}>
                <Text
                  style={[styles.courseTitle, { color: colors.text }]}
                  numberOfLines={2}
                >
                  {item.title ?? "—"}
                </Text>

                {item.description ? (
                  <Text
                    style={[styles.courseDesc, { color: colors.muted }]}
                    numberOfLines={2}
                  >
                    {item.description}
                  </Text>
                ) : null}

                {/* Meta row */}
                <View style={styles.metaRow}>
                  {item.duration ? (
                    <View
                      style={[
                        styles.metaChip,
                        {
                          backgroundColor: isDark
                            ? "rgba(255,255,255,0.06)"
                            : "rgba(0,0,0,0.05)",
                        },
                      ]}
                    >
                      <Ionicons
                        name="time-outline"
                        size={11}
                        color={colors.muted}
                      />
                      <Text
                        style={[styles.metaChipText, { color: colors.muted }]}
                      >
                        {durationLabel(item.duration)}
                      </Text>
                    </View>
                  ) : null}

                  {typeof item.price === "number" && item.price > 0 ? (
                    <Text style={[styles.priceLabel, { color: accent }]}>
                      {formatPrice(item.price)}
                    </Text>
                  ) : null}
                </View>

                {/* CTA */}
                {!isSkeleton &&
                  (isPurchased ? (
                    <View
                      style={[
                        styles.enrolledBtn,
                        {
                          backgroundColor: `${colors.success}14`,
                          borderColor: `${colors.success}40`,
                        },
                      ]}
                    >
                      <Ionicons
                        name="checkmark-circle"
                        size={16}
                        color={colors.success}
                      />
                      <Text
                        style={[styles.enrolledBtnText, { color: colors.success }]}
                      >
                        Enrolled
                      </Text>
                    </View>
                  ) : (
                    <Pressable
                      onPress={() => handleBuy(item.id)}
                      disabled={!!buying}
                      style={({ pressed }) => [
                        styles.enrollBtn,
                        { opacity: pressed || buying === item.id ? 0.8 : 1 },
                      ]}
                    >
                      <LinearGradient
                        colors={[accent, accent + "CC"]}
                        style={styles.enrollGrad}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                      >
                        {buying === item.id ? (
                          <ActivityIndicator size="small" color="#fff" />
                        ) : (
                          <>
                            <Text style={styles.enrollBtnText}>Enrol now</Text>
                            <Ionicons
                              name="arrow-forward"
                              size={15}
                              color="#fff"
                            />
                          </>
                        )}
                      </LinearGradient>
                    </Pressable>
                  ))}
              </View>
            </MotiView>
          );
        }}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.empty}>
              <View
                style={[
                  styles.emptyIcon,
                  { backgroundColor: `${colors.primary}18` },
                ]}
              >
                <Ionicons name="albums" size={30} color={colors.primary} />
              </View>
              <Text style={[styles.emptyText, { color: colors.muted }]}>
                No courses available yet.
              </Text>
            </View>
          ) : null
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 18,
    gap: 16,
  },
  headerBlock: {
    gap: 6,
    marginBottom: 8,
  },
  pageTitle: {
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: -0.7,
  },
  pageSubtitle: { fontSize: 14, fontWeight: "500" },
  card: {
    borderRadius: 24,
    overflow: "hidden",
  },
  coverArea: {
    height: 150,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  coverImg: {
    width: "100%",
    height: "100%",
  },
  coverIcon: {
    width: 70,
    height: 70,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  enrolledOverlay: {
    position: "absolute",
    top: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  enrolledOverlayText: {
    fontSize: 11.5,
    fontWeight: "800",
    color: "#fff",
  },
  info: { padding: 16, gap: 8 },
  courseTitle: {
    fontSize: 16,
    fontWeight: "900",
    lineHeight: 22,
    letterSpacing: -0.2,
  },
  courseDesc: {
    fontSize: 13,
    fontWeight: "500",
    lineHeight: 18,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  metaChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  metaChipText: { fontSize: 11.5, fontWeight: "600" },
  priceLabel: {
    fontSize: 16,
    fontWeight: "900",
    marginLeft: "auto",
    letterSpacing: -0.2,
  },
  enrolledBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 14,
    paddingVertical: 11,
    marginTop: 4,
  },
  enrolledBtnText: { fontSize: 14, fontWeight: "800" },
  enrollBtn: { marginTop: 4 },
  enrollGrad: {
    height: 46,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  enrollBtnText: { fontSize: 14, fontWeight: "900", color: "#fff" },
  empty: { alignItems: "center", paddingTop: 80, gap: 14 },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: { fontSize: 14.5, fontWeight: "700" },
});
