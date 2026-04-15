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
  getAdminSubjects,
  createAdminSubject,
  deleteAdminSubject,
  AdminSubject,
} from "../../src/services/adminService";

const CATEGORIES = ["science", "arts", "commercial", "general", "technology"];

export default function AdminSubjectsScreen() {
  const { colors, isDark } = useTheme();
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [category, setCategory] = useState("science");
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const { data = [], isLoading } = useQuery({
    queryKey: ["admin-subjects"],
    queryFn: getAdminSubjects,
  });

  const filtered = data.filter(
    (s) =>
      !search.trim() ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.code?.toLowerCase().includes(search.toLowerCase())
  );

  const onDelete = (sub: AdminSubject) => {
    Alert.alert(
      "Delete subject",
      `Delete "${sub.name}"? All questions will be lost.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setDeleting(sub.id);
            try {
              await deleteAdminSubject(sub.id);
              qc.invalidateQueries({ queryKey: ["admin-subjects"] });
            } catch {
              Alert.alert("Error", "Could not delete subject.");
            } finally {
              setDeleting(null);
            }
          },
        },
      ]
    );
  };

  const onCreate = async () => {
    if (!name.trim() || !code.trim()) return;
    setCreating(true);
    try {
      await createAdminSubject({ name: name.trim(), code: code.trim().toUpperCase(), category });
      qc.invalidateQueries({ queryKey: ["admin-subjects"] });
      setShowAdd(false);
      setName("");
      setCode("");
    } catch (e: any) {
      Alert.alert("Error", e?.response?.data?.error?.message || "Could not create subject.");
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
          title: `Subjects (${filtered.length})`,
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
          placeholder="Search subjects…"
          placeholderTextColor={colors.muted}
          style={[styles.searchInput, { color: colors.text }]}
        />
      </View>

      {isLoading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={colors.primary} size="large" />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(s) => s.id}
          contentContainerStyle={styles.list}
          renderItem={({ item, index }) => (
            <MotiView
              from={{ opacity: 0, translateY: 6 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: "timing", duration: 260, delay: index * 18 }}
              style={[styles.card, { backgroundColor: cardBg, borderColor: colors.border }]}
            >
              <View style={[styles.codeBox, { backgroundColor: `${colors.primary}18` }]}>
                <Text style={[styles.codeText, { color: colors.primary }]}>
                  {item.code ?? "—"}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.subjectName, { color: colors.text }]} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={[styles.catText, { color: colors.muted }]}>
                  {item.category}
                </Text>
              </View>
              {item.questionCount != null && (
                <Text style={[styles.qCount, { color: colors.muted }]}>
                  {item.questionCount} Qs
                </Text>
              )}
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
              <Ionicons name="library-outline" size={40} color={colors.muted} />
              <Text style={[styles.emptyText, { color: colors.muted }]}>No subjects</Text>
            </View>
          }
        />
      )}

      {/* Add Subject modal */}
      <Modal visible={showAdd} transparent animationType="fade">
        <View style={styles.overlay}>
          <MotiView
            from={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            style={[styles.modal, { backgroundColor: modalBg, borderColor: colors.border }]}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>New Subject</Text>

            {[
              { label: "Subject name", value: name, setter: setName, caps: "words" },
              { label: "Code (e.g. BIO101)", value: code, setter: setCode, caps: "characters" },
            ].map((f) => (
              <TextInput
                key={f.label}
                value={f.value}
                onChangeText={f.setter as any}
                placeholder={f.label}
                placeholderTextColor={colors.muted}
                autoCapitalize={f.caps as any}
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

            <Text style={[styles.fieldLabel, { color: colors.muted }]}>Category</Text>
            <View style={styles.catRow}>
              {CATEGORIES.map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setCategory(c)}
                  style={[
                    styles.catChip,
                    {
                      backgroundColor:
                        category === c ? `${colors.primary}22` : "transparent",
                      borderColor:
                        category === c ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.catChipText,
                      { color: category === c ? colors.primary : colors.muted },
                    ]}
                  >
                    {c}
                  </Text>
                </Pressable>
              ))}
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
                disabled={creating || !name.trim() || !code.trim()}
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
  searchRow: {
    flexDirection: "row", alignItems: "center", margin: 14,
    paddingHorizontal: 12, height: 46, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, gap: 8,
  },
  searchInput: { flex: 1, fontSize: 14, fontWeight: "600" },
  list: { paddingHorizontal: 14, paddingBottom: 40, gap: 8 },
  card: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, gap: 10 },
  codeBox: { minWidth: 52, height: 32, paddingHorizontal: 8, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  codeText: { fontSize: 11, fontWeight: "900" },
  subjectName: { fontSize: 14, fontWeight: "800" },
  catText: { fontSize: 12, fontWeight: "600", textTransform: "capitalize" },
  qCount: { fontSize: 12, fontWeight: "700" },
  deleteBtn: { width: 36, height: 36, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  empty: { alignItems: "center", paddingTop: 60, gap: 10 },
  emptyText: { fontSize: 14, fontWeight: "700" },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", alignItems: "center", justifyContent: "center", padding: 20 },
  modal: { width: "100%", borderRadius: 24, borderWidth: StyleSheet.hairlineWidth, padding: 20, gap: 12 },
  modalTitle: { fontSize: 18, fontWeight: "900", marginBottom: 4 },
  modalInput: { height: 48, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 14, fontSize: 14.5, fontWeight: "700" },
  fieldLabel: { fontSize: 12, fontWeight: "700" },
  catRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  catChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: StyleSheet.hairlineWidth },
  catChipText: { fontSize: 12, fontWeight: "700", textTransform: "capitalize" },
  modalBtns: { flexDirection: "row", gap: 10, marginTop: 4 },
  modalBtn: { flex: 1, height: 46, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  modalBtnText: { fontSize: 14.5, fontWeight: "900" },
});
