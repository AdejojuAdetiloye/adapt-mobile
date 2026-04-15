import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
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
  getAdminCourses,
  createAdminCourse,
  deleteAdminCourse,
  AdminCourse,
} from "../../src/services/adminService";

const UNITS = ["days", "weeks", "months", "years"] as const;

export default function AdminCoursesScreen() {
  const { colors, isDark } = useTheme();
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [durValue, setDurValue] = useState("30");
  const [durUnit, setDurUnit] = useState<(typeof UNITS)[number]>("days");
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const { data = [], isLoading } = useQuery({
    queryKey: ["admin-courses"],
    queryFn: getAdminCourses,
  });

  const onDelete = (course: AdminCourse) => {
    Alert.alert("Delete course", `Delete "${course.title}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setDeleting(course.id);
          try {
            await deleteAdminCourse(course.id);
            qc.invalidateQueries({ queryKey: ["admin-courses"] });
          } catch {
            Alert.alert("Error", "Could not delete course.");
          } finally {
            setDeleting(null);
          }
        },
      },
    ]);
  };

  const onCreate = async () => {
    if (!title.trim() || !description.trim()) return;
    setCreating(true);
    try {
      await createAdminCourse({
        title: title.trim(),
        description: description.trim(),
        price: Number(price) || 0,
        imageUrl: imageUrl.trim(),
        duration: { value: Number(durValue) || 30, unit: durUnit },
      });
      qc.invalidateQueries({ queryKey: ["admin-courses"] });
      setShowAdd(false);
      setTitle("");
      setDescription("");
      setPrice("");
      setImageUrl("");
    } catch (e: any) {
      Alert.alert(
        "Error",
        e?.response?.data?.error?.message || "Could not create course."
      );
    } finally {
      setCreating(false);
    }
  };

  const cardBg = isDark ? "rgba(255,255,255,0.06)" : "#fff";
  const modalBg = isDark ? "#1a1b22" : "#f8f9fc";

  return (
    <View style={[styles.wrap, { backgroundColor: colors.bg }]}>
      <Stack.Screen
        options={{
          title: `Courses (${data.length})`,
          headerRight: () => (
            <Pressable
              onPress={() => setShowAdd(true)}
              style={[styles.addBtn, { backgroundColor: colors.primary }]}
            >
              <Ionicons name="add" size={18} color="#151515" />
            </Pressable>
          ),
        }}
      />

      {isLoading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} size="large" />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(c) => c.id}
          contentContainerStyle={styles.list}
          renderItem={({ item, index }: { item: AdminCourse; index: number }) => (
            <MotiView
              from={{ opacity: 0, translateY: 6 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: "timing", duration: 260, delay: index * 30 }}
              style={[styles.card, { backgroundColor: cardBg, borderColor: colors.border }]}
            >
              <View
                style={[styles.courseIcon, { backgroundColor: `${colors.primary}18` }]}
              >
                <Ionicons name="albums" size={22} color={colors.primary} />
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={[styles.courseTitle, { color: colors.text }]} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={[styles.courseDesc, { color: colors.muted }]} numberOfLines={1}>
                  {item.description}
                </Text>
                <View style={styles.metaRow}>
                  {item.price != null && (
                    <Text style={[styles.price, { color: colors.primary }]}>
                      ₦{item.price.toLocaleString()}
                    </Text>
                  )}
                  {item.duration && (
                    <Text style={[styles.dur, { color: colors.muted }]}>
                      {item.duration.value} {item.duration.unit}
                    </Text>
                  )}
                </View>
              </View>
              <Pressable
                onPress={() => onDelete(item)}
                disabled={deleting === item.id}
                style={[styles.deleteBtn, { backgroundColor: `${colors.danger}18` }]}
              >
                {deleting === item.id ? (
                  <ActivityIndicator size="small" color={colors.danger} />
                ) : (
                  <Ionicons name="trash-outline" size={17} color={colors.danger} />
                )}
              </Pressable>
            </MotiView>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="albums-outline" size={40} color={colors.muted} />
              <Text style={[styles.emptyText, { color: colors.muted }]}>No courses yet</Text>
            </View>
          }
        />
      )}

      {/* Add Course modal */}
      <Modal visible={showAdd} transparent animationType="fade">
        <View style={styles.overlay}>
          <MotiView
            from={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            style={[styles.modal, { backgroundColor: modalBg, borderColor: colors.border }]}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>New Course</Text>

            {[
              { label: "Title", value: title, setter: setTitle },
              { label: "Description", value: description, setter: setDescription },
              { label: "Price (₦)", value: price, setter: setPrice, keyboardType: "numeric" },
              { label: "Image URL (optional)", value: imageUrl, setter: setImageUrl },
            ].map((f) => (
              <TextInput
                key={f.label}
                value={f.value}
                onChangeText={f.setter as any}
                placeholder={f.label}
                placeholderTextColor={colors.muted}
                keyboardType={(f.keyboardType as any) ?? "default"}
                style={[
                  styles.modalInput,
                  {
                    color: colors.text,
                    backgroundColor: isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.05)",
                    borderColor: colors.border,
                  },
                ]}
              />
            ))}

            <Text style={[styles.fieldLabel, { color: colors.muted }]}>Duration</Text>
            <View style={styles.durRow}>
              <TextInput
                value={durValue}
                onChangeText={setDurValue}
                keyboardType="numeric"
                style={[
                  styles.durInput,
                  {
                    color: colors.text,
                    backgroundColor: isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.05)",
                    borderColor: colors.border,
                  },
                ]}
              />
              <View style={styles.unitRow}>
                {UNITS.map((u) => (
                  <Pressable
                    key={u}
                    onPress={() => setDurUnit(u)}
                    style={[
                      styles.unitChip,
                      {
                        backgroundColor: durUnit === u ? `${colors.primary}22` : "transparent",
                        borderColor: durUnit === u ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.unitText,
                        { color: durUnit === u ? colors.primary : colors.muted },
                      ]}
                    >
                      {u}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.modalBtns}>
              <Pressable
                onPress={() => setShowAdd(false)}
                style={[styles.modalBtn, { backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)" }]}
              >
                <Text style={[styles.modalBtnText, { color: colors.text }]}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={onCreate}
                disabled={creating || !title.trim() || !description.trim()}
                style={[styles.modalBtn, { backgroundColor: colors.primary, flex: 2 }]}
              >
                {creating ? (
                  <ActivityIndicator size="small" color="#151515" />
                ) : (
                  <Text style={[styles.modalBtnText, { color: "#151515" }]}>Create</Text>
                )}
              </Pressable>
            </View>
          </MotiView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  addBtn: { width: 32, height: 32, borderRadius: 10, alignItems: "center", justifyContent: "center", marginRight: 4 },
  list: { padding: 14, gap: 8, paddingBottom: 40 },
  card: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, gap: 10 },
  courseIcon: { width: 44, height: 44, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  courseTitle: { fontSize: 14.5, fontWeight: "800" },
  courseDesc: { fontSize: 12, fontWeight: "600" },
  metaRow: { flexDirection: "row", gap: 10, alignItems: "center" },
  price: { fontSize: 13, fontWeight: "900" },
  dur: { fontSize: 12, fontWeight: "600" },
  deleteBtn: { width: 36, height: 36, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  empty: { alignItems: "center", paddingTop: 60, gap: 10 },
  emptyText: { fontSize: 14, fontWeight: "700" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center", padding: 20 },
  modal: { width: "100%", borderRadius: 24, borderWidth: StyleSheet.hairlineWidth, padding: 20, gap: 12, maxHeight: "90%" },
  modalTitle: { fontSize: 18, fontWeight: "900", marginBottom: 4 },
  modalInput: { height: 48, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 14, fontSize: 14.5, fontWeight: "700" },
  fieldLabel: { fontSize: 12, fontWeight: "700" },
  durRow: { flexDirection: "row", gap: 10, alignItems: "center" },
  durInput: { width: 70, height: 44, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 12, fontSize: 14, fontWeight: "700", textAlign: "center" },
  unitRow: { flex: 1, flexDirection: "row", gap: 6, flexWrap: "wrap" },
  unitChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth },
  unitText: { fontSize: 11.5, fontWeight: "700" },
  modalBtns: { flexDirection: "row", gap: 10, marginTop: 4 },
  modalBtn: { flex: 1, height: 46, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  modalBtnText: { fontSize: 14.5, fontWeight: "900" },
});
